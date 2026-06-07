/**
 * 模块二 · Next.js 入门与 App Router 基础 —— 主面板模拟器
 *
 * 对应课程章节：第 1 章（Next 介绍/创建项目）、第 3 章（App Router 基础）、第 22 章（路由复习）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染「框架机制」动画。
 *
 * 约定：
 *   - 定时器一律用 Utils.State.setTimeout（禁止裸 setTimeout），延时数值包 spd()
 *   - DOM 访问用 if ($('xxx')) 防御
 *   - 每步 explain + 改 DOM + codeHL 联动；结尾必须 State.setRunning(mod, false)
 *   - 动画画「机制」：文件夹→URL 映射、Link 客户端导航 vs <a> 整页刷新、layout 包裹、[slug] 匹配
 *
 * 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== 1. Next.js 是什么 / 为何用 / 核心特性 ====================
Simulators.nextjsWhat = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== Next.js 是什么 / 为何用 =====', 'info');
    explain('Next.js 是基于 React 的全栈框架：在 React 之上补齐「服务端渲染 + 文件路由 + 全栈能力 + 内置优化」。', 'info');
    setMetrics('0 / 5', '准备', '服务端');

    viz(`
        <div style="padding:10px">
            <div style="display:flex;gap:14px;height:230px">
                <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--green);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(34,197,94,.15);color:var(--green);text-align:center;padding:6px;font-size:12px">🖥️ 服务器 Server（Next.js 运行处）</div>
                    <div id="nw-server" style="flex:1;padding:10px;font-size:12px;color:var(--text-dim);display:flex;flex-direction:column;gap:8px">
                        <div id="nw-comp" style="border:1px dashed var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">app/page.js（服务端组件）</div>
                        <div id="nw-data" style="opacity:.25;border:1px solid var(--blue);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;color:var(--blue)">await fetch(...) → posts</div>
                        <div id="nw-html" style="opacity:.25;border:1px solid var(--green);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px;color:var(--green)">渲染成 HTML</div>
                    </div>
                </div>
                <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;width:70px">
                    <div id="nw-arrow" style="font-size:24px;color:var(--text-muted);transition:all .3s">⇢</div>
                    <div style="font-size:10px;color:var(--text-muted);margin-top:4px">HTML</div>
                </div>
                <div style="flex:1;display:flex;flex-direction:column;border:1px solid var(--blue);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:6px;font-size:12px">💻 浏览器 Browser</div>
                    <div id="nw-browser" style="flex:1;padding:10px;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text-muted)">等待页面...</div>
                </div>
            </div>
            <div id="nw-feats" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px">
                <div class="nw-feat" data-k="ssr" style="border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;font-size:11px;color:var(--text-dim)">⚡ 服务端渲染</div>
                <div class="nw-feat" data-k="route" style="border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;font-size:11px;color:var(--text-dim)">🗂️ 文件路由</div>
                <div class="nw-feat" data-k="full" style="border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;font-size:11px;color:var(--text-dim)">🔗 全栈能力</div>
                <div class="nw-feat" data-k="opt" style="border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;font-size:11px;color:var(--text-dim)">🚀 内置优化</div>
            </div>
            <div id="nw-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备演示 Next.js 的渲染流程...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① Next.js = React + 框架级能力。页面就是一个返回 JSX 的组件，但默认在「服务器」上运行。', 'info');
        codeHL([1, 2]);
        if ($('nw-comp')) $('nw-comp').style.borderColor = 'var(--purple)';
        if ($('nw-status')) $('nw-status').textContent = 'app/page.js 是服务端组件，运行在服务器';
        setMetrics('1 / 5', '组件定义', '服务端');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 服务端组件可直接 await 取数据（连库/调 API），这段代码不会下发到浏览器，更安全。', 'info');
        codeHL([5, 6, 7]);
        if ($('nw-data')) { $('nw-data').style.opacity = '1'; $('nw-data').classList.add('node-flash'); }
        if ($('nw-status')) $('nw-status').textContent = '在服务器取好数据（密钥/SQL 不暴露给前端）';
        setMetrics('2 / 5', '服务端取数', '服务端');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 服务器把组件 + 数据渲染成完整 HTML —— 这就是「服务端渲染 SSR」。', 'info');
        codeHL([11, 12, 13]);
        if ($('nw-html')) { $('nw-html').style.opacity = '1'; $('nw-html').classList.add('node-flash'); }
        if ($('nw-arrow')) { $('nw-arrow').style.color = 'var(--green)'; $('nw-arrow').textContent = '⇢⇢'; }
        if ($('nw-status')) $('nw-status').textContent = '组件 + 数据 → 渲染为 HTML';
        setMetrics('3 / 5', '渲染 HTML', '服务端');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ HTML 直达浏览器：首屏立刻可见、搜索引擎也能读到内容（对比纯 React 的白屏 + 弱 SEO）。', 'success');
        codeHL([19]);
        if ($('nw-browser')) {
            $('nw-browser').style.color = 'var(--text)';
            $('nw-browser').classList.add('bounce-in');
            $('nw-browser').innerHTML = '<div style="text-align:center"><div style="font-size:13px;color:var(--green)">最新文章</div><div style="font-size:11px;color:var(--text-dim);margin-top:4px">• 文章A&nbsp;&nbsp;• 文章B</div></div>';
        }
        if ($('nw-status')) $('nw-status').textContent = '✓ 首屏即内容：快 + 利于 SEO';
        setMetrics('4 / 5', '首屏可见', '浏览器');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 这些能力被框架「约定优于配置」地内置：文件路由、全栈、图片/字体优化等，开箱即用。', 'info');
        codeHL(null);
        document.querySelectorAll('.nw-feat').forEach((f, i) => State.setTimeout(() => {
            f.style.borderColor = 'var(--green)';
            f.style.color = 'var(--green)';
            f.classList.add('node-flash');
        }, i * spd(180)));
        if ($('nw-status')) $('nw-status').textContent = '四大核心特性：约定优于配置，开箱即用';
        setMetrics('5 / 5', '核心特性', '框架');
    }, spd(5000));

    State.setTimeout(() => {
        explain('✓ 一句话：Next.js 让 React 应用默认在服务端渲染、用文件夹定义路由、还能写后端 —— 一个项目搞定全栈。', 'success');
        if ($('nw-status')) $('nw-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6300));
};

// ==================== 2. 创建 Next 项目 & 结构剖析 ====================
Simulators.createNext = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 创建 Next 项目 & 结构剖析 =====', 'info');
    explain('用官方脚手架 create-next-app 一条命令生成项目骨架，目录遵循「约定优于配置」。', 'info');
    setMetrics('0 / 5', '准备', '命令行');

    viz(`
        <div style="padding:10px">
            <div id="cn-term" style="background:#0b0f14;border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;min-height:54px;color:var(--green)">
                <span style="color:var(--text-muted)">$</span> <span id="cn-cmd"></span><span id="cn-cur" style="color:var(--blue)">▋</span>
            </div>
            <div style="display:flex;gap:14px;margin-top:12px;align-items:flex-start">
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px">
                    <div style="font-size:12px;color:var(--blue);margin-bottom:8px">📁 生成的项目结构</div>
                    <div id="cn-tree" style="font-family:var(--mono);font-size:11px;line-height:1.9;color:var(--text-dim)">
                        <div class="cn-node" data-k="root" style="opacity:.2">my-app/</div>
                        <div class="cn-node" data-k="app" style="opacity:.2;padding-left:14px">├─ app/</div>
                        <div class="cn-node" data-k="layout" style="opacity:.2;padding-left:30px;color:var(--purple)">├─ layout.js</div>
                        <div class="cn-node" data-k="page" style="opacity:.2;padding-left:30px;color:var(--green)">├─ page.js</div>
                        <div class="cn-node" data-k="css" style="opacity:.2;padding-left:30px">└─ globals.css</div>
                        <div class="cn-node" data-k="public" style="opacity:.2;padding-left:14px">├─ public/</div>
                        <div class="cn-node" data-k="config" style="opacity:.2;padding-left:14px">├─ next.config.js</div>
                        <div class="cn-node" data-k="pkg" style="opacity:.2;padding-left:14px">└─ package.json</div>
                    </div>
                </div>
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px">
                    <div style="font-size:12px;color:var(--purple);margin-bottom:8px">🧩 角色说明</div>
                    <div id="cn-role" style="font-size:12px;color:var(--text-muted);line-height:1.8">点亮左侧文件查看其职责...</div>
                </div>
            </div>
            <div id="cn-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">准备执行脚手架命令...</div>
        </div>
    `);

    const setRole = (html) => { if ($('cn-role')) $('cn-role').innerHTML = html; };
    const lightNode = (k, color) => {
        const el = document.querySelector('.cn-node[data-k="' + k + '"]');
        if (el) { el.style.opacity = '1'; if (color) el.style.color = color; el.classList.add('data-in'); }
    };

    State.setTimeout(() => {
        explain('① 运行官方命令 npx create-next-app@latest，交互式选项后自动安装依赖。', 'info');
        codeHL([1, 2]);
        if ($('cn-cmd')) $('cn-cmd').textContent = 'npx create-next-app@latest my-app';
        if ($('cn-status')) $('cn-status').textContent = '脚手架正在生成项目...';
        setMetrics('1 / 5', '执行命令', '命令行');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 生成项目根目录与 app/ 文件夹 —— App Router 体系里，路由和页面都住在 app/ 下。', 'info');
        codeHL([6, 7]);
        lightNode('root'); lightNode('app', 'var(--blue)');
        setRole('<span style="color:var(--blue)">app/</span><br>App Router 的家：文件夹即路由段。');
        if ($('cn-status')) $('cn-status').textContent = '生成 app/ 目录';
        setMetrics('2 / 5', '生成目录', 'app/');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ app/ 内的两个核心文件：layout.js（根布局，必需）与 page.js（首页 "/"）。', 'info');
        codeHL([8, 9]);
        lightNode('layout', 'var(--purple)'); lightNode('page', 'var(--green)'); lightNode('css');
        setRole('<span style="color:var(--purple)">layout.js</span> 根布局，包裹所有页面<br><span style="color:var(--green)">page.js</span> 首页，对应 URL "/"<br>globals.css 全局样式');
        if ($('cn-status')) $('cn-status').textContent = '生成 layout.js / page.js / globals.css';
        setMetrics('3 / 5', '核心文件', 'app/');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 其余约定文件：public/ 放静态资源、next.config.js 配置、package.json 管依赖与脚本。', 'info');
        codeHL([16, 17, 18, 19]);
        lightNode('public'); lightNode('config'); lightNode('pkg');
        setRole('public/ 静态资源<br>next.config.js Next 配置<br>package.json 依赖与脚本<br><br>根布局必须返回 &lt;html&gt;&lt;body&gt; 外壳。');
        if ($('cn-status')) $('cn-status').textContent = '约定文件就位，根布局定义 html/body 外壳';
        setMetrics('4 / 5', '约定文件', '项目根');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ npm run dev 启动开发服务器，访问 http://localhost:3000 即可看到首页。', 'success');
        codeHL([3]);
        if ($('cn-cmd')) $('cn-cmd').textContent = 'cd my-app && npm run dev';
        if ($('cn-status')) $('cn-status').textContent = '✓ 开发服务器已启动 → localhost:3000';
        setMetrics('5 / 5', '启动开发服', 'localhost');
    }, spd(5000));

    State.setTimeout(() => {
        explain('✓ 记住骨架：app/（路由）+ layout.js/page.js（布局与页面）+ public/next.config/package.json。', 'success');
        if ($('cn-cur')) $('cn-cur').style.display = 'none';
        State.setRunning(mod, false);
    }, spd(6200));
};

// ==================== 3. Pages Router vs App Router 两套体系 ====================
Simulators.routerVsRouter = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== Pages Router vs App Router =====', 'info');
    explain('Next 同时存在两套路由体系：旧的 Pages Router（pages/）与新的 App Router（app/）。', 'info');
    setMetrics('0 / 5', '准备', '两套对照');

    viz(`
        <div style="padding:10px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
                <div id="rv-pages" style="border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">
                    <div style="color:var(--yellow);font-size:13px;margin-bottom:8px">📁 pages/ —— Pages Router（旧）</div>
                    <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.9">
                        <div>pages/about.js</div>
                        <div style="color:var(--blue)">→ URL /about</div>
                    </div>
                    <div id="rv-pages-feat" style="margin-top:10px;display:flex;flex-direction:column;gap:6px"></div>
                </div>
                <div id="rv-app" style="border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">
                    <div style="color:var(--green);font-size:13px;margin-bottom:8px">📁 app/ —— App Router（新）</div>
                    <div style="font-family:var(--mono);font-size:11px;color:var(--text-dim);line-height:1.9">
                        <div>app/about/page.js</div>
                        <div style="color:var(--blue)">→ URL /about</div>
                    </div>
                    <div id="rv-app-feat" style="margin-top:10px;display:flex;flex-direction:column;gap:6px"></div>
                </div>
            </div>
            <div id="rv-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">两套体系并列对照...</div>
        </div>
    `);

    const addFeat = (side, text, color) => {
        const box = $(side === 'pages' ? 'rv-pages-feat' : 'rv-app-feat');
        if (!box) return;
        const e = document.createElement('div');
        e.className = 'data-in';
        e.style.cssText = 'font-size:11px;padding:5px 8px;border-left:3px solid ' + color + ';background:rgba(0,0,0,.25);border-radius:0 4px 4px 0;color:var(--text-dim)';
        e.innerHTML = text;
        box.appendChild(e);
    };

    State.setTimeout(() => {
        explain('① 同一个 URL /about，两套体系用不同文件定义：pages/about.js vs app/about/page.js。', 'info');
        codeHL([1, 4, 16]);
        if ($('rv-pages')) $('rv-pages').style.borderColor = 'var(--yellow)';
        if ($('rv-app')) $('rv-app').style.borderColor = 'var(--green)';
        if ($('rv-status')) $('rv-status').textContent = 'Pages：文件名即路由；App：文件夹 + page.js';
        setMetrics('1 / 5', 'URL 映射', '两套对照');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 组件默认类型不同：Pages Router 的页面默认是「客户端组件」。', 'info');
        codeHL([5, 6]);
        addFeat('pages', '默认 <b>客户端组件</b>', 'var(--yellow)');
        if ($('rv-status')) $('rv-status').textContent = 'Pages：页面默认在客户端运行';
        setMetrics('2 / 5', '组件类型', 'Pages');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ App Router 的页面默认是「服务端组件（RSC）」，可直接 async/await 取数。', 'info');
        codeHL([14, 15]);
        addFeat('app', '默认 <b>服务端组件 RSC</b>', 'var(--green)');
        if ($('rv-status')) $('rv-status').textContent = 'App：页面默认在服务端运行，可直接取数';
        setMetrics('3 / 5', '组件类型', 'App');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 数据获取方式不同：Pages 用 getStaticProps / getServerSideProps 等特殊导出函数。', 'info');
        codeHL([8, 9, 10, 11]);
        addFeat('pages', 'getStaticProps / getServerSideProps', 'var(--yellow)');
        if ($('rv-status')) $('rv-status').textContent = 'Pages：靠特殊导出函数取数';
        setMetrics('4 / 5', '取数方式', 'Pages');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ App Router 直接在组件里 await，还独有 layout、loading、Server Actions 等新能力。', 'success');
        codeHL([16, 17]);
        addFeat('app', '组件内直接 await + layout / Server Actions', 'var(--green)');
        if ($('rv-status')) $('rv-status').textContent = '✓ 新项目首选 App Router；旧项目仍可维护 Pages Router';
        setMetrics('5 / 5', '能力对照', 'App');
    }, spd(5000));

    State.setTimeout(() => {
        explain('✓ 选择：新项目用 App Router（本课程主线）；两者可在同一项目共存，但单个路由只归一套。', 'success');
        if ($('rv-status')) $('rv-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6300));
};

// ==================== 4. 文件路由 & 新增路由 ====================
Simulators.fileRouting = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 文件路由 & 新增路由 =====', 'info');
    explain('App Router 用「文件系统」定义路由：文件夹 = URL 路径段，page.js = 该路径的页面。', 'info');
    setMetrics('0 / 5', '准备', '文件→URL');

    viz(`
        <div style="padding:10px">
            <div style="display:flex;gap:14px;align-items:stretch">
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px">
                    <div style="font-size:12px;color:var(--blue);margin-bottom:8px">📁 app/ 文件结构</div>
                    <div id="fr-tree" style="font-family:var(--mono);font-size:12px;line-height:2;color:var(--text-dim)">
                        <div class="fr-row" data-u="/">📂 app/ · <span style="color:var(--green)">page.js</span></div>
                        <div class="fr-row" data-u="/about" style="padding-left:16px">📂 about/ · <span style="color:var(--green)">page.js</span></div>
                        <div class="fr-row" data-u="/blog" style="padding-left:16px">📂 blog/ · <span style="color:var(--green)">page.js</span></div>
                        <div class="fr-row" data-u="/blog/settings" style="padding-left:32px">📂 settings/ · <span style="color:var(--green)">page.js</span></div>
                    </div>
                </div>
                <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;width:60px">
                    <div id="fr-map" style="font-size:22px;color:var(--text-muted);transition:all .3s">⇒</div>
                    <div style="font-size:10px;color:var(--text-muted);margin-top:4px">映射</div>
                </div>
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px">
                    <div style="font-size:12px;color:var(--purple);margin-bottom:8px">🌐 浏览器地址栏</div>
                    <div id="fr-urls" style="font-family:var(--mono);font-size:12px;line-height:2;color:var(--text-dim)"></div>
                </div>
            </div>
            <div id="fr-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">文件夹结构如何映射到 URL...</div>
        </div>
    `);

    const mapURL = (url, color) => {
        const row = document.querySelector('.fr-row[data-u="' + url + '"]');
        if (row) { row.style.color = color; row.style.background = 'rgba(0,229,255,.08)'; row.classList.add('node-flash'); }
        if ($('fr-urls')) {
            const e = document.createElement('div');
            e.className = 'data-in';
            e.style.color = color;
            e.textContent = 'localhost:3000' + url;
            $('fr-urls').appendChild(e);
        }
    };

    State.setTimeout(() => {
        explain('① app/page.js 是特殊的：它直接对应根 URL "/"（首页）。', 'info');
        codeHL([4, 5]);
        mapURL('/', 'var(--green)');
        if ($('fr-status')) $('fr-status').textContent = 'app/page.js → /';
        setMetrics('1 / 5', '根路由', '/');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 新建 about/ 文件夹并放入 page.js → 自动得到 URL "/about"，无需任何配置。', 'info');
        codeHL([6, 7]);
        mapURL('/about', 'var(--blue)');
        if ($('fr-map')) { $('fr-map').textContent = '⇒⇒'; $('fr-map').style.color = 'var(--blue)'; }
        if ($('fr-status')) $('fr-status').textContent = 'app/about/page.js → /about';
        setMetrics('2 / 5', '一级路由', '/about');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ blog/ 文件夹同理 → "/blog"。文件夹名就是 URL 里的那一段。', 'info');
        codeHL([8, 9]);
        mapURL('/blog', 'var(--blue)');
        if ($('fr-status')) $('fr-status').textContent = 'app/blog/page.js → /blog';
        setMetrics('3 / 5', '一级路由', '/blog');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 文件夹可嵌套：blog/settings/page.js → "/blog/settings"，路径段逐层拼接。', 'info');
        codeHL([10, 11]);
        mapURL('/blog/settings', 'var(--purple)');
        if ($('fr-status')) $('fr-status').textContent = 'app/blog/settings/page.js → /blog/settings（嵌套）';
        setMetrics('4 / 5', '嵌套路由', '/blog/settings');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 关键：只有含 page.js 的文件夹才是可访问页面；新增路由 = 新建文件夹 + page.js。', 'success');
        codeHL([15, 16, 17]);
        if ($('fr-tree')) {
            const e = document.createElement('div');
            e.className = 'bounce-in';
            e.style.cssText = 'padding-left:16px;color:var(--pink);margin-top:4px';
            e.innerHTML = '📂 contact/ · <span style="color:var(--green)">page.js</span> ← 新增';
            $('fr-tree').appendChild(e);
        }
        mapURL('/contact', 'var(--pink)');
        if ($('fr-status')) $('fr-status').textContent = '✓ 加一个文件夹 + page.js，/contact 立即可用';
        setMetrics('5 / 5', '新增路由', '/contact');
    }, spd(5000));

    State.setTimeout(() => {
        explain('✓ 文件路由 = 用目录树「画」出 URL 树，省去手写路由表，结构一目了然。', 'success');
        if ($('fr-status')) $('fr-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6300));
};

// ==================== 5. 页面间导航（Link 错与对） ====================
Simulators.navigationApp = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 页面间导航：<Link> 错与对 =====', 'info');
    explain('对比两条跳转路径：原生 <a> 整页刷新（丢状态）vs <Link> 客户端导航（保状态）。', 'info');
    setMetrics('0 / 6', '准备', '导航对比');

    viz(`
        <div style="padding:10px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
                <div id="nv-a" style="border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">
                    <div style="color:var(--pink);font-size:13px;margin-bottom:8px">❌ &lt;a href="/blog"&gt;（原生标签）</div>
                    <div id="nv-a-screen" style="height:90px;border:1px solid var(--border);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text-dim);transition:all .25s">首页（计数器 count = 3）</div>
                    <div id="nv-a-net" style="margin-top:8px;font-size:11px;color:var(--text-muted);min-height:18px"></div>
                </div>
                <div id="nv-link" style="border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">
                    <div style="color:var(--green);font-size:13px;margin-bottom:8px">✅ &lt;Link href="/blog"&gt;（next/link）</div>
                    <div id="nv-link-screen" style="height:90px;border:1px solid var(--border);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--text-dim);transition:all .25s">首页（计数器 count = 3）</div>
                    <div id="nv-link-net" style="margin-top:8px;font-size:11px;color:var(--text-muted);min-height:18px"></div>
                </div>
            </div>
            <div id="nv-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">两种点击的差别...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 起点相同：两边都在首页，且已有客户端状态 count = 3（比如用户操作积累的）。', 'info');
        codeHL([1, 2]);
        if ($('nv-status')) $('nv-status').textContent = '初始：两边都在首页，count = 3';
        setMetrics('1 / 6', '初始状态', 'count=3');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 点击原生 <a>：浏览器向服务器请求一份全新的 HTML 文档。', 'warn');
        codeHL([13]);
        if ($('nv-a-net')) $('nv-a-net').innerHTML = '<span style="color:var(--pink)">GET /blog → 请求新文档...</span>';
        if ($('nv-a-screen')) { $('nv-a-screen').style.opacity = '.25'; $('nv-a-screen').textContent = '⟳ 整页白屏刷新中...'; }
        if ($('nv-a')) $('nv-a').style.borderColor = 'var(--pink)';
        if ($('nv-status')) $('nv-status').textContent = '<a>：整页刷新，浏览器重载所有 JS';
        setMetrics('2 / 6', '<a> 请求', '整页刷新');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 刷新后状态被清空：count 归零，已加载的 JS 全部重来 —— SPA 体验丢失。', 'error');
        codeHL([14]);
        if ($('nv-a-screen')) { $('nv-a-screen').style.opacity = '1'; $('nv-a-screen').style.color = 'var(--pink)'; $('nv-a-screen').textContent = '博客页（count 重置为 0 ❌）'; }
        if ($('nv-a-net')) $('nv-a-net').innerHTML = '<span style="color:var(--pink)">收到新 HTML，整个应用重新启动</span>';
        if ($('nv-status')) $('nv-status').textContent = '<a> 代价：状态丢失 + 整页重载，慢';
        setMetrics('3 / 6', '<a> 结果', '状态丢失');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 点击 <Link>：它拦截点击，用 History API 改地址栏，不向服务器要新文档。', 'info');
        codeHL([8, 9]);
        if ($('nv-link-net')) $('nv-link-net').innerHTML = '<span style="color:var(--green)">拦截点击 → history.pushState(/blog)</span>';
        if ($('nv-link')) $('nv-link').style.borderColor = 'var(--green)';
        if ($('nv-status')) $('nv-status').textContent = '<Link>：客户端路由，不整页刷新';
        setMetrics('4 / 6', '<Link> 拦截', '客户端导航');
    }, spd(4100));

    State.setTimeout(() => {
        explain('⑤ 只替换变化的页面内容，保留已加载的 JS 与状态：count 依旧是 3。', 'success');
        codeHL([10]);
        if ($('nv-link-screen')) { $('nv-link-screen').style.color = 'var(--green)'; $('nv-link-screen').textContent = '博客页（count 仍为 3 ✓）'; }
        if ($('nv-link-net')) $('nv-link-net').innerHTML = '<span style="color:var(--green)">局部替换内容，状态保留</span>';
        if ($('nv-status')) $('nv-status').textContent = '<Link> 收益：保状态 + 局部更新，快';
        setMetrics('5 / 6', '<Link> 结果', '状态保留');
    }, spd(5300));

    State.setTimeout(() => {
        explain('⑥ 加成：<Link> 还会自动预取(prefetch)视口内目标页，点下去近乎瞬时。', 'success');
        codeHL([17, 18]);
        if ($('nv-link-net')) $('nv-link-net').innerHTML = '<span style="color:var(--green)">已预取 /blog，跳转瞬时</span>';
        if ($('nv-status')) $('nv-status').textContent = '✓ 站内导航一律用 <Link>，外链才用 <a>';
        setMetrics('6 / 6', '预取', '瞬时跳转');
    }, spd(6500));

    State.setTimeout(() => {
        explain('✓ 结论：Next 应用内部页面跳转必须用 <Link>，原生 <a> 仅用于跳出站点的外部链接。', 'success');
        if ($('nv-status')) $('nv-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(7700));
};

// ==================== 6. 页面与布局 layout ====================
Simulators.pagesLayouts = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 页面与布局 layout =====', 'info');
    explain('layout.js 包裹其文件夹下所有页面；导航切换页面时，布局不重新渲染。', 'info');
    setMetrics('0 / 5', '准备', '布局包裹');

    viz(`
        <div style="padding:10px">
            <div style="display:flex;gap:14px;align-items:stretch">
                <div id="pl-layout" style="flex:1;border:2px solid var(--border);border-radius:8px;padding:10px;transition:all .3s">
                    <div style="font-size:12px;color:var(--purple);margin-bottom:8px">🧱 DashboardLayout（layout.js）</div>
                    <div style="display:flex;gap:8px;height:150px">
                        <div id="pl-aside" style="width:90px;border:1px solid var(--border);border-radius:6px;padding:8px;font-size:11px;color:var(--text-dim);transition:all .3s">
                            <div style="color:var(--purple)">📌 侧边栏</div>
                            <div id="pl-aside-tag" style="margin-top:8px;font-size:10px;color:var(--text-muted)">renders: 1 次</div>
                        </div>
                        <div style="flex:1;border:1px dashed var(--blue);border-radius:6px;padding:8px;display:flex;flex-direction:column">
                            <div style="font-size:10px;color:var(--blue)">{children} ← 当前页面</div>
                            <div id="pl-child" style="flex:1;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--text);transition:all .25s">仪表盘首页</div>
                        </div>
                    </div>
                </div>
                <div style="width:120px;display:flex;flex-direction:column;gap:8px;justify-content:center">
                    <div style="font-size:11px;color:var(--text-muted);text-align:center">切换子页面 →</div>
                    <div id="pl-nav1" style="border:1px solid var(--border);border-radius:6px;padding:6px;text-align:center;font-size:11px;color:var(--text-dim)">/dashboard</div>
                    <div id="pl-nav2" style="border:1px solid var(--border);border-radius:6px;padding:6px;text-align:center;font-size:11px;color:var(--text-dim)">/dashboard/stats</div>
                </div>
            </div>
            <div id="pl-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">布局如何包裹页面...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① layout.js 接收 children 参数，把它放进自己的结构里 —— 这就是「包裹」。', 'info');
        codeHL([3, 4, 5]);
        if ($('pl-layout')) $('pl-layout').style.borderColor = 'var(--purple)';
        if ($('pl-status')) $('pl-status').textContent = 'layout 是外壳，children 是被包裹的页面';
        setMetrics('1 / 5', '布局结构', '包裹');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 布局里的侧边栏等是「共享 UI」，对该段下每个页面都可见。', 'info');
        codeHL([7, 8, 9]);
        if ($('pl-aside')) { $('pl-aside').style.borderColor = 'var(--purple)'; $('pl-aside').classList.add('node-flash'); }
        if ($('pl-status')) $('pl-status').textContent = '侧边栏属于布局，被所有子页面共享';
        setMetrics('2 / 5', '共享 UI', '侧边栏');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ children 是当前匹配的子页面，会随路由变化被替换。初始是 /dashboard 的页面。', 'info');
        codeHL([12, 18, 19]);
        if ($('pl-nav1')) { $('pl-nav1').style.borderColor = 'var(--blue)'; $('pl-nav1').style.color = 'var(--blue)'; }
        if ($('pl-status')) $('pl-status').textContent = '当前 children = 仪表盘首页（/dashboard）';
        setMetrics('3 / 5', '当前页面', '/dashboard');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 导航到 /dashboard/stats：只有 children 区域换成新页面，侧边栏保持不动、不重渲染。', 'success');
        codeHL([12, 13]);
        if ($('pl-nav2')) { $('pl-nav2').style.borderColor = 'var(--green)'; $('pl-nav2').style.color = 'var(--green)'; }
        if ($('pl-nav1')) { $('pl-nav1').style.borderColor = 'var(--border)'; $('pl-nav1').style.color = 'var(--text-dim)'; }
        if ($('pl-child')) { $('pl-child').style.color = 'var(--green)'; $('pl-child').textContent = '统计页 stats'; $('pl-child').classList.add('node-flash'); }
        if ($('pl-aside-tag')) $('pl-aside-tag').textContent = 'renders: 仍 1 次 ✓';
        if ($('pl-status')) $('pl-status').textContent = '切页面：children 变，layout 不重渲（侧边栏 renders 仍是 1）';
        setMetrics('4 / 5', '切换子页', 'layout 不重渲');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 布局可层层嵌套：根 layout → 区段 layout → 页面，由外到内一层层包裹。', 'info');
        codeHL([21]);
        if ($('pl-status')) $('pl-status').textContent = '根布局 → 区段布局 → 页面，嵌套包裹';
        setMetrics('5 / 5', '嵌套布局', '由外到内');
    }, spd(5000));

    State.setTimeout(() => {
        explain('✓ layout 用于放导航栏/侧边栏/页脚等共享外壳；切换页面时它保持挂载，性能更好、状态不丢。', 'success');
        if ($('pl-status')) $('pl-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6200));
};

// ==================== 7. 保留文件名约定 & 项目组织 ====================
Simulators.reservedFiles = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 保留文件名约定 & 项目组织 =====', 'info');
    explain('App Router 里 page/layout/loading/error/not-found/route 是「保留文件名」，各有固定职责。', 'info');
    setMetrics('0 / 6', '准备', '约定文件');

    viz(`
        <div style="padding:10px">
            <div style="display:flex;gap:14px;align-items:stretch">
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px">
                    <div style="font-size:12px;color:var(--blue);margin-bottom:8px">📁 app/blog/ 里的文件</div>
                    <div id="rf-files" style="display:flex;flex-direction:column;gap:6px">
                        <div class="rf-file" data-k="layout" style="border:1px solid var(--border);border-radius:6px;padding:7px 10px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">layout.js</div>
                        <div class="rf-file" data-k="page" style="border:1px solid var(--border);border-radius:6px;padding:7px 10px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">page.js</div>
                        <div class="rf-file" data-k="loading" style="border:1px solid var(--border);border-radius:6px;padding:7px 10px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">loading.js</div>
                        <div class="rf-file" data-k="error" style="border:1px solid var(--border);border-radius:6px;padding:7px 10px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">error.js</div>
                        <div class="rf-file" data-k="notfound" style="border:1px solid var(--border);border-radius:6px;padding:7px 10px;font-family:var(--mono);font-size:12px;color:var(--text-dim);transition:all .25s">not-found.js</div>
                        <div class="rf-file" data-k="custom" style="border:1px dashed var(--border);border-radius:6px;padding:7px 10px;font-family:var(--mono);font-size:12px;color:var(--text-muted);transition:all .25s">PostCard.js（自定义）</div>
                    </div>
                </div>
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px">
                    <div style="font-size:12px;color:var(--purple);margin-bottom:8px">🧩 职责</div>
                    <div id="rf-role" style="font-size:12px;color:var(--text-muted);line-height:1.9;min-height:120px">依次点亮，看每个保留名负责什么...</div>
                    <div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--border);font-size:11px;color:var(--text-dim)">
                        🌐 暴露 URL 的：<span id="rf-url" style="color:var(--green)">—</span>
                    </div>
                </div>
            </div>
            <div id="rf-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">每个保留文件名的角色...</div>
        </div>
    `);

    const light = (k, color, role) => {
        const el = document.querySelector('.rf-file[data-k="' + k + '"]');
        if (el) { el.style.borderColor = color; el.style.color = color; el.classList.add('node-flash'); }
        if ($('rf-role')) $('rf-role').innerHTML = role;
    };

    State.setTimeout(() => {
        explain('① page.js：该路径的页面 UI。只有它（或 route.js）存在，这个 URL 才能被访问。', 'info');
        codeHL([6]);
        light('page', 'var(--green)', '<span style="color:var(--green)">page.js</span><br>页面 UI，必需，对外暴露 URL。');
        if ($('rf-url')) $('rf-url').textContent = 'page.js / route.js';
        if ($('rf-status')) $('rf-status').textContent = 'page.js：可访问页面的入口';
        setMetrics('1 / 6', 'page.js', '页面UI');
    }, spd(600));

    State.setTimeout(() => {
        explain('② layout.js：该段的共享布局，包裹下面所有页面（上一知识点已演示）。', 'info');
        codeHL([5]);
        light('layout', 'var(--purple)', '<span style="color:var(--purple)">layout.js</span><br>共享布局，包裹该段下的页面。');
        if ($('rf-status')) $('rf-status').textContent = 'layout.js：包裹页面的外壳';
        setMetrics('2 / 6', 'layout.js', '布局');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ loading.js：数据未就绪时自动显示的加载态（基于 Suspense）。', 'info');
        codeHL([7]);
        light('loading', 'var(--yellow)', '<span style="color:var(--yellow)">loading.js</span><br>加载态后备 UI，数据 pending 时显示。');
        if ($('rf-status')) $('rf-status').textContent = 'loading.js：加载占位';
        setMetrics('3 / 6', 'loading.js', '加载态');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ error.js 与 not-found.js：分别兜底「渲染出错」和「资源不存在(404)」。', 'warn');
        codeHL([8, 9]);
        light('error', 'var(--pink)', '<span style="color:var(--pink)">error.js</span> 错误边界（需 use client）<br><span style="color:var(--pink)">not-found.js</span> 404 兜底 UI');
        State.setTimeout(() => light('notfound', 'var(--pink)', '<span style="color:var(--pink)">error.js</span> 错误边界（需 use client）<br><span style="color:var(--pink)">not-found.js</span> 404 兜底 UI'), spd(300));
        if ($('rf-status')) $('rf-status').textContent = 'error.js / not-found.js：异常与缺失兜底';
        setMetrics('4 / 6', 'error/404', '兜底');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ route.js 也是保留名：导出 GET/POST 等构建 API 端点，与 page.js 互斥。', 'info');
        codeHL([10]);
        if ($('rf-status')) $('rf-status').textContent = 'route.js：API 端点（不能与 page.js 同时存在）';
        setMetrics('5 / 6', 'route.js', 'API');
    }, spd(5000));

    State.setTimeout(() => {
        explain('⑥ 保留名之外的文件（如 PostCard.js）随便命名，作为普通组件共存，不会变成路由。', 'success');
        codeHL([14, 15, 16]);
        light('custom', 'var(--blue)', '<span style="color:var(--blue)">PostCard.js</span><br>自定义组件，任意命名，不暴露 URL。');
        if ($('rf-status')) $('rf-status').textContent = '✓ 只有 page/route 暴露 URL，其余各司其职或自由命名';
        setMetrics('6 / 6', '自定义组件', '不暴露URL');
    }, spd(6100));

    State.setTimeout(() => {
        explain('✓ 记住这套约定：保留名 = 框架识别的角色；自定义文件 = 你自己的组件，两者在同一文件夹和谐共存。', 'success');
        if ($('rf-status')) $('rf-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(7300));
};

// ==================== 8. 动态路由与路由参数 ====================
Simulators.dynamicRoutesApp = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 动态路由与路由参数 =====', 'info');
    explain('用方括号文件夹 [slug] 匹配 URL 中会变化的一段，页面通过 params 拿到实际值。', 'info');
    setMetrics('0 / 5', '准备', '[slug]匹配');

    viz(`
        <div style="padding:10px">
            <div style="border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:12px">
                <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">📁 动态段文件（一份文件服务无数 URL）</div>
                <div style="font-family:var(--mono);font-size:13px;color:var(--text-dim)">app/blog/<span id="dr-folder" style="color:var(--purple);padding:1px 4px;border:1px solid var(--purple);border-radius:4px">[slug]</span>/page.js</div>
            </div>
            <div style="display:flex;gap:14px;align-items:center">
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">🌐 访问的 URL</div>
                    <div id="dr-urls" style="display:flex;flex-direction:column;gap:6px"></div>
                </div>
                <div style="width:50px;text-align:center;font-size:20px;color:var(--text-muted)" id="dr-arrow">⇒</div>
                <div style="flex:1">
                    <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px">📦 提取出的 params</div>
                    <div id="dr-params" style="display:flex;flex-direction:column;gap:6px"></div>
                </div>
            </div>
            <div id="dr-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">动态段如何匹配 URL 并提取参数...</div>
        </div>
    `);

    const matchOne = (url, slug, color) => {
        if ($('dr-urls')) {
            const u = document.createElement('div');
            u.className = 'data-in';
            u.style.cssText = 'font-family:var(--mono);font-size:12px;padding:6px 8px;border-radius:6px;background:rgba(0,0,0,.25);color:' + color;
            u.innerHTML = '/blog/<b>' + slug + '</b>';
            $('dr-urls').appendChild(u);
        }
        if ($('dr-params')) {
            const p = document.createElement('div');
            p.className = 'data-in';
            p.style.cssText = 'font-family:var(--mono);font-size:12px;padding:6px 8px;border-radius:6px;background:rgba(0,0,0,.25);color:' + color;
            p.innerHTML = '{ slug: "<b>' + slug + '</b>" }';
            $('dr-params').appendChild(p);
        }
    };

    State.setTimeout(() => {
        explain('① 方括号文件夹 [slug] 表示「这一段是变量」，不是固定文字，能匹配任意值。', 'info');
        codeHL([1, 2]);
        if ($('dr-folder')) $('dr-folder').classList.add('node-flash');
        if ($('dr-status')) $('dr-status').textContent = '[slug] = 动态段，匹配 URL 中变化的那一段';
        setMetrics('1 / 5', '动态段', '[slug]');
    }, spd(600));

    State.setTimeout(() => {
        explain('② 访问 /blog/hello：URL 的 hello 段被 [slug] 捕获，提取出 params.slug = "hello"。', 'info');
        codeHL([3]);
        matchOne('/blog/hello', 'hello', 'var(--blue)');
        if ($('dr-arrow')) { $('dr-arrow').textContent = '⇒⇒'; $('dr-arrow').style.color = 'var(--blue)'; }
        if ($('dr-status')) $('dr-status').textContent = '/blog/hello → params.slug = "hello"';
        setMetrics('2 / 5', '匹配 #1', 'slug=hello');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 同一份 page.js 也匹配 /blog/nextjs：params.slug 变成 "nextjs"。一文件服务无数 URL。', 'info');
        codeHL([4]);
        matchOne('/blog/nextjs', 'nextjs', 'var(--green)');
        if ($('dr-status')) $('dr-status').textContent = '/blog/nextjs → params.slug = "nextjs"（同一文件）';
        setMetrics('3 / 5', '匹配 #2', 'slug=nextjs');
    }, spd(2800));

    State.setTimeout(() => {
        explain('④ 页面组件接收 props.params，params 的键名就是文件夹名（去掉方括号），这里是 slug。', 'info');
        codeHL([7, 8, 9]);
        if ($('dr-status')) $('dr-status').textContent = 'function PostPage({ params }) → const { slug } = params';
        setMetrics('4 / 5', '接收参数', 'props.params');
    }, spd(3900));

    State.setTimeout(() => {
        explain('⑤ 拿到 slug 后即可去取对应数据并渲染详情页（每个 slug 一篇文章）。', 'success');
        codeHL([11, 12, 16]);
        matchOne('/blog/react', 'react', 'var(--pink)');
        if ($('dr-status')) $('dr-status').textContent = '✓ 用 slug 查数据 → 渲染该文章详情';
        setMetrics('5 / 5', '取数渲染', 'getPostBySlug');
    }, spd(5000));

    State.setTimeout(() => {
        explain('✓ 动态路由让「详情页」这类参数化页面只写一份代码；还能用 generateStaticParams 预生成常用 slug。', 'success');
        codeHL([21]);
        if ($('dr-status')) $('dr-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(6200));
};
