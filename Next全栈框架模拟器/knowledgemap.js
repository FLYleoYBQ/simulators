/**
 * 知识图谱页面 - 6 个页签内容（覆盖全课程 23 章 / 100 知识点）
 *
 * tab：story 故事串讲 / overview 整体架构 / journey 学习路线 /
 *      layers 概念对照 / decision 选型决策 / practice 实战清单
 *
 * 维护铁律：story / overview / journey 中所有 tech、arch-node、seq-tag 三类标签
 * 的文本，都必须在 glossary 中有同名词条，否则点击显示「暂无说明」。
 * （集成检查 _integration.js 会校验词典零缺失）
 */

const KnowledgeMap = {};

// ==================== 0. 故事串讲 ====================
KnowledgeMap.story = function() {
    return `
        <div class="story-wrap">
            <div class="story-intro">
                <h2>🍽️ 比喻：把 Next.js 想象成「开一家现代餐厅」</h2>
                <p>顾客是访客，菜品是页面，后厨是服务器，前台是浏览器。怎么备菜（渲染）、怎么上菜（路由）、怎么提前做好（预渲染）、怎么保温复用（缓存）、谁能进 VIP 包厢（认证），就是这门课的全部。下面用一家餐厅把 23 章串起来。</p>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第1章</span>👨‍🍳 学徒功底：React 基础</h3>
                <p class="story-text">
                    开餐厅前先得会颠勺。<span class="tech">React</span> 是做菜的基本功，用 <span class="tech">组件</span> 把界面拆成可复用的小块，用 <span class="tech">JSX</span> 描述长相。
                    食材参数靠 <span class="tech">props</span> 从主厨传给帮厨，灶台的火候用 <span class="tech">useState</span> 记录，备料这种额外动作放进 <span class="tech">useEffect</span>。
                    一家只有一个前厅、靠 JS 换菜单的小店，就是 <span class="tech">SPA</span>。
                </p>
                <div class="story-quote">📚 涉及知识：组件与JSX、props、useState、useEffect、事件、列表/条件渲染、Context、React Router</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第2章</span>🏪 开店选址：Next.js 与 App Router</h3>
                <p class="story-text">
                    光会颠勺不够，得有一套成熟的开店体系，这就是 <span class="tech">Next.js</span>。它有两套店面布局：新的 <span class="tech">App Router</span> 和旧的 <span class="tech">Pages Router</span>。
                    新体系靠 <span class="tech">文件路由</span>——建个文件夹就是一道菜的位置，用 <span class="tech">布局layout</span> 共享门头和餐具，访客用 <span class="tech">导航</span> 在菜品间穿梭而不必离店。
                </p>
                <div class="story-quote">📚 涉及知识：Next.js特性、创建项目、两套Router、文件路由、导航、布局、保留文件名、动态路由</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第3章</span>🍳 后厨备菜：Server Components 与数据获取</h3>
                <p class="story-text">
                    新体系最大的特点：大部分菜在后厨就做好了——这就是 <span class="tech">Server Components</span>，直接在服务端连 <span class="tech">数据库</span> 取料、做成成品 HTML 端上桌，不把生食材（JS）丢给顾客。
                    只有需要顾客自己动手（交互）的部分才标成 <span class="tech">Client Components</span>。慢菜先上个 <span class="tech">loading</span> 占位，用 <span class="tech">Suspense</span> 做到 <span class="tech">流式渲染</span>，好一道端一道。
                </p>
                <div class="story-quote">📚 涉及知识：RSC、Server vs Client、服务端/客户端取数、数据库集成、loading、Suspense流式、error/not-found</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第4章</span>📝 顾客下单：Server Actions 与表单</h3>
                <p class="story-text">
                    顾客要点菜改单，新体系用 <span class="tech">Server Actions</span>：表单直接把订单送进后厨执行，不用单独写传菜窗口（API）。
                    上菜过程用 <span class="tech">useFormStatus</span> 显示"制作中"，用 <span class="tech">useFormState</span> 校验"这道菜缺货"并回执。改完单要让菜单刷新，就靠缓存 <span class="tech">按需失效</span>；想让顾客先看到效果就用 <span class="tech">乐观更新</span>。
                </p>
                <div class="story-quote">📚 涉及知识：Server Actions、独立文件、图片上传、slug与XSS、useFormStatus、useFormState、revalidate、乐观更新</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第5章</span>🚪 包厢与动线：高级路由</h3>
                <p class="story-text">
                    大餐厅的动线很讲究：同一块大厅并排摆几桌互不打扰，是 <span class="tech">并行路由</span>；顾客点开菜品弹个浮窗预览而不离开当前页，是 <span class="tech">拦截路由</span>；
                    一个万能入口接待任意路径的客人，是 <span class="tech">catch-all路由</span>；只为分区不影响门牌号，用 <span class="tech">路由组</span>。后厨的传菜窗口是 <span class="tech">Route Handlers</span>，门口的迎宾拦截是 <span class="tech">中间件</span>。
                </p>
                <div class="story-quote">📚 涉及知识：not-found、并行路由、拦截路由、catch-all路由、路由组、嵌套动态、error页、Route Handlers、中间件</div>
            </div>

            <div class="story-chapter danger">
                <h3><span class="ch-num">第6章</span>🧊 保温复用：缓存机制</h3>
                <p class="story-text">
                    同样的菜反复做太浪费，于是有四层"保温"：同一桌重复要同道菜只做一次，是 <span class="tech">请求记忆化</span>；
                    做好的料留着下次用，是 <span class="tech">数据缓存</span>；整道成品菜照片存档随时复用，是 <span class="tech">全路由缓存</span>；菜谱变了就精准作废旧档，是 <span class="tech">按需失效</span>。
                </p>
                <div class="story-quote">📚 涉及知识：四种缓存总览、请求记忆化、数据缓存、全路由缓存、按需失效</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第7章</span>📸 摆盘与招牌：图片与元数据</h3>
                <p class="story-text">
                    菜品照片要好看又加载快，用 <span class="tech">Next Image</span> 自动压缩、懒加载、防抖动。
                    餐厅的招牌和点评卡片（搜索结果、分享预览）靠 <span class="tech">metadata</span> 配置，有静态招牌也有按菜品动态生成的。
                </p>
                <div class="story-quote">📚 涉及知识：Next Image、尺寸/priority、fill、图片loader/Cloudinary、静态/动态/布局metadata</div>
            </div>

            <div class="story-chapter purple">
                <h3><span class="ch-num">第8章</span>🔑 VIP 门禁：认证</h3>
                <p class="story-text">
                    包厢只对会员开放。顾客注册时校验信息、把密码 <span class="tech">密码哈希</span> 后安全存库；登录后发一张会员卡 <span class="tech">session</span>，写进 <span class="tech">cookie</span> 随身带。
                    每次进包厢都验卡，没卡就 <span class="tech">路由保护</span> 挡在门外。可以自己造门禁，也可以用现成的 <span class="tech">Lucia</span> 或 <span class="tech">next-auth</span>。
                </p>
                <div class="story-quote">📚 涉及知识：认证原理、注册校验、密码哈希、Lucia/next-auth、session/cookie、验证会话、路由保护、登录登出、改密码</div>
            </div>

            <div class="story-chapter success">
                <h3><span class="ch-num">第9章</span>🏛️ 老店招式：Pages Router</h3>
                <p class="story-text">
                    很多老店还在用经典布局 <span class="tech">Pages Router</span>：<span class="tech">文件路由</span> 同样按文件名定位，动态菜品用 [id]，万能入口用 <span class="tech">catch-all路由</span>。
                    用 Link 串门、用 <span class="tech">编程式导航</span> 在结账后自动跳转，全局门头放在 _app、找不到的菜给一张自定义 404。
                </p>
                <div class="story-quote">📚 涉及知识：Pages文件路由、嵌套/动态/catch-all、Link、编程式导航、自定义404、_app布局、Events实战</div>
            </div>

            <div class="story-chapter warn">
                <h3><span class="ch-num">第10章</span>⏰ 提前备菜：预渲染与数据获取</h3>
                <p class="story-text">
                    老店的精髓是"提前做好"。开店前一次性把热门菜全做好摆出来，是 <span class="tech">getStaticProps</span> 实现的静态生成；
                    隔段时间偷偷重做保持新鲜，是 <span class="tech">ISR</span>；每来一位客人现点现做，是 <span class="tech">getServerSideProps</span>。动态菜品要先用 getStaticPaths 报菜名。私人定制的实时数据则交给 <span class="tech">useSWR</span> 在前台取。
                </p>
                <div class="story-quote">📚 涉及知识：预渲染原理、getStaticProps、服务端代码、ISR、getStaticPaths、fallback、getServerSideProps、useSWR、Events预渲染</div>
            </div>

            <div class="story-chapter">
                <h3><span class="ch-num">第11章</span>🪟 传菜窗口：API Routes 与数据库</h3>
                <p class="story-text">
                    老店的后端传菜窗口是 <span class="tech">API Routes</span>：pages/api 下每个文件就是一个接口，收 (req,res) 处理请求。
                    窗口背后接着仓库 <span class="tech">MongoDB</span>，连库、查料、写单，再做好错误处理。前台用 fetch 隔着窗口下单取菜。
                </p>
                <div class="story-quote">📚 涉及知识：API Routes概念、编写/解析请求、发送请求、预渲染结合、动态API、MongoDB连接、增删查与错误处理</div>
            </div>

            <div class="story-chapter danger">
                <h3><span class="ch-num">第12章</span>🚀 开业大吉：实战与部署</h3>
                <p class="story-text">
                    开业前的杂活：用 next/head 配 <span class="tech">head元数据</span>，用 _app/_document 定制全局外壳，用 <span class="tech">Context</span> 做全店广播（通知），用 <span class="tech">Portals</span> 把弹窗挂到大门口。
                    内容靠 <span class="tech">Markdown</span> 写博客，联系表单连库收消息。最后检查优化、配 <span class="tech">环境变量</span>、推上 <span class="tech">Vercel</span> 正式开业。
                </p>
                <div class="story-quote">📚 涉及知识：head元数据、_app/_document、Next Image、Context通知、Portals、Markdown博客、联系表单、构建优化、Vercel部署</div>
            </div>

            <div class="story-summary">
                <h3>🎯 三大核心法则</h3>
                <p>① <b>服务端优先</b>：能在后厨（服务端）做好的就别丢给顾客，首屏快、SEO 好、JS 少。<br>
                   ② <b>渲染时机决定一切</b>：构建期(SSG) / 定时(ISR) / 请求期(SSR) / 客户端(CSR)，按数据新鲜度选对时机。<br>
                   ③ <b>新旧两套体系</b>：App Router 是未来，Pages Router 仍大量存在，都要会、别混用。</p>
            </div>
        </div>
    `;
};

// ==================== 1. 整体架构 ====================
KnowledgeMap.overview = function() {
    return `
        <div class="arch-wrap" style="padding:10px">
            <h2 style="text-align:center;color:var(--blue);margin-bottom:8px">📐 Next.js 全栈架构总览</h2>
            <p style="text-align:center;color:var(--text-dim);font-size:13px;margin-bottom:20px">从访客浏览器到数据库的请求-渲染全链路（App Router 与 Pages Router 两套体系对照）</p>

            <div style="display:flex;flex-direction:column;gap:14px;max-width:760px;margin:0 auto">

                <div style="border:1px solid var(--blue);border-radius:10px;padding:14px;background:rgba(0,229,255,.05)">
                    <div style="color:var(--blue);font-size:13px;margin-bottom:10px;text-align:center">🌐 客户端层（浏览器）</div>
                    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                        <span class="arch-node">浏览器</span>
                        <span class="arch-node">Client Components</span>
                        <span class="arch-node">useSWR</span>
                        <span class="arch-node">导航</span>
                    </div>
                </div>

                <div style="text-align:center;color:var(--text-muted);font-size:20px">⇅ 请求 / 流式 HTML</div>

                <div style="border:1px solid var(--purple);border-radius:10px;padding:14px;background:rgba(168,85,247,.05)">
                    <div style="color:var(--purple);font-size:13px;margin-bottom:10px;text-align:center">🧭 路由层（两套体系并存）</div>
                    <div style="display:flex;gap:18px;justify-content:center;flex-wrap:wrap">
                        <div style="text-align:center">
                            <div style="font-size:11px;color:var(--green);margin-bottom:6px">App Router（新 · app/）</div>
                            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:340px">
                                <span class="arch-node">文件路由</span>
                                <span class="arch-node">布局layout</span>
                                <span class="arch-node">并行路由</span>
                                <span class="arch-node">拦截路由</span>
                                <span class="arch-node">路由组</span>
                                <span class="arch-node">中间件</span>
                            </div>
                        </div>
                        <div style="text-align:center">
                            <div style="font-size:11px;color:var(--yellow);margin-bottom:6px">Pages Router（旧 · pages/）</div>
                            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:340px">
                                <span class="arch-node">Pages文件路由</span>
                                <span class="arch-node">getStaticProps</span>
                                <span class="arch-node">getServerSideProps</span>
                                <span class="arch-node">自定义404</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div style="text-align:center;color:var(--text-muted);font-size:20px">⇅ 服务端执行</div>

                <div style="border:1px solid var(--green);border-radius:10px;padding:14px;background:rgba(34,197,94,.05)">
                    <div style="color:var(--green);font-size:13px;margin-bottom:10px;text-align:center">🖥️ 服务端层（渲染 + 逻辑）</div>
                    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                        <span class="arch-node">Server Components</span>
                        <span class="arch-node">Server Actions</span>
                        <span class="arch-node">Route Handlers</span>
                        <span class="arch-node">API Routes</span>
                        <span class="arch-node">认证</span>
                    </div>
                </div>

                <div style="text-align:center;color:var(--text-muted);font-size:20px">⇅ 缓存夹层</div>

                <div style="border:1px solid var(--yellow);border-radius:10px;padding:14px;background:rgba(234,179,8,.05)">
                    <div style="color:var(--yellow);font-size:13px;margin-bottom:10px;text-align:center">🧊 缓存层（四层）</div>
                    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                        <span class="arch-node">请求记忆化</span>
                        <span class="arch-node">数据缓存</span>
                        <span class="arch-node">全路由缓存</span>
                        <span class="arch-node">按需失效</span>
                    </div>
                </div>

                <div style="text-align:center;color:var(--text-muted);font-size:20px">⇅ 数据读写</div>

                <div style="border:1px solid var(--pink);border-radius:10px;padding:14px;background:rgba(236,72,153,.05)">
                    <div style="color:var(--pink);font-size:13px;margin-bottom:10px;text-align:center">🗄️ 数据与资源层</div>
                    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                        <span class="arch-node">数据库</span>
                        <span class="arch-node">MongoDB</span>
                        <span class="arch-node">Markdown</span>
                        <span class="arch-node">Next Image</span>
                    </div>
                </div>

                <div style="text-align:center;color:var(--text-muted);font-size:20px">⇣ 上线</div>

                <div style="border:1px solid var(--border);border-radius:10px;padding:14px">
                    <div style="color:var(--text);font-size:13px;margin-bottom:10px;text-align:center">🚀 部署层</div>
                    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
                        <span class="arch-node">环境变量</span>
                        <span class="arch-node">Vercel</span>
                    </div>
                </div>

            </div>
        </div>
    `;
};

// ==================== 2. 学习路线 ====================
KnowledgeMap.journey = function() {
    return `
        <div class="journey-wrap" style="padding:10px">
            <h2 style="text-align:center;color:var(--blue);margin-bottom:8px">⏱️ 推荐学习路线</h2>
            <p style="text-align:center;color:var(--text-dim);font-size:13px;margin-bottom:20px">由浅入深、先新后旧、先概念后实战，难度逐级递增</p>

            <div style="display:flex;flex-direction:column;gap:14px;max-width:720px;margin:0 auto">

                <div style="display:flex;align-items:center;gap:12px">
                    <span class="seq-tag">React基础</span>
                    <span style="color:var(--text-dim);font-size:12px">先补齐组件、props、useState、useEffect、Context —— Next 一切的地基</span>
                </div>
                <div style="text-align:center;color:var(--text-muted)">↓</div>

                <div style="display:flex;align-items:center;gap:12px">
                    <span class="seq-tag">App Router入门</span>
                    <span style="color:var(--text-dim);font-size:12px">建项目、文件路由、布局、动态路由，建立新体系直觉</span>
                </div>
                <div style="text-align:center;color:var(--text-muted)">↓</div>

                <div style="display:flex;align-items:center;gap:12px">
                    <span class="seq-tag">服务端渲染</span>
                    <span style="color:var(--text-dim);font-size:12px">Server vs Client Components、服务端取数、Suspense 流式 —— 最核心心智模型</span>
                </div>
                <div style="text-align:center;color:var(--text-muted)">↓</div>

                <div style="display:flex;align-items:center;gap:12px">
                    <span class="seq-tag">数据变更</span>
                    <span style="color:var(--text-dim);font-size:12px">Server Actions、表单校验、缓存重新验证，掌握写数据闭环</span>
                </div>
                <div style="text-align:center;color:var(--text-muted)">↓</div>

                <div style="display:flex;align-items:center;gap:12px">
                    <span class="seq-tag">高级特性</span>
                    <span style="color:var(--text-dim);font-size:12px">高级路由、四种缓存、图片元数据、认证 —— 进阶能力</span>
                </div>
                <div style="text-align:center;color:var(--text-muted)">↓</div>

                <div style="display:flex;align-items:center;gap:12px">
                    <span class="seq-tag">Pages Router</span>
                    <span style="color:var(--text-dim);font-size:12px">旧体系：文件路由、getStaticProps/ISR/getServerSideProps、API Routes、MongoDB</span>
                </div>
                <div style="text-align:center;color:var(--text-muted)">↓</div>

                <div style="display:flex;align-items:center;gap:12px">
                    <span class="seq-tag">部署上线</span>
                    <span style="color:var(--text-dim);font-size:12px">构建优化、环境变量、推 Vercel，把作品真正发布出去</span>
                </div>

            </div>

            <div style="margin-top:24px;padding:14px;border:1px dashed var(--border);border-radius:8px;max-width:720px;margin-left:auto;margin-right:auto">
                <div style="color:var(--blue);font-size:13px;margin-bottom:6px">💡 路线说明</div>
                <p style="color:var(--text-dim);font-size:12px;line-height:1.7;margin:0">
                    新手建议沿 <span class="seq-tag">React基础</span> → <span class="seq-tag">App Router入门</span> → <span class="seq-tag">服务端渲染</span> 打牢现代体系；
                    有项目压力可先学 <span class="seq-tag">Pages Router</span> 应对现有代码库。两套体系的概念会在「概念对照」页逐一对比。
                </p>
            </div>
        </div>
    `;
};

// ==================== 3. 概念对照 ====================
KnowledgeMap.layers = function() {
    const rows = [
        ['Server Components', 'Client Components', '默认；服务端渲染、能直连数据库、不带 JS', "标 use client；需交互/状态/浏览器 API 时用"],
        ['App Router', 'Pages Router', '新；app/、RSC、layout、Server Actions', '旧；pages/、getStaticProps 系列、_app/_document'],
        ['SSG（getStaticProps）', 'SSR（getServerSideProps）', '构建期生成一次，访问极快，数据偏静态', '每次请求现生成，数据实时但更慢'],
        ['ISR', 'SSG', '在 SSG 基础上加 revalidate 定时后台重建', '纯静态，重建需重新部署'],
        ['Server Actions', 'API Routes', 'App Router；表单直连服务端函数，无需端点', 'Pages Router；显式 (req,res) 接口端点'],
        ['Server Actions', 'Route Handlers', '处理表单变更（mutation）', 'App Router 下构建通用 REST API'],
        ['请求记忆化', '数据缓存', '同一次渲染内对相同请求去重', '跨请求持久缓存 fetch 结果'],
        ['全路由缓存', '数据缓存', '缓存整条路由的渲染产物(HTML/RSC)', '只缓存数据层结果'],
        ['Lucia', 'next-auth', 'App Router 课程示范，轻量可控', 'Pages Router 课程示范，Provider 体系']
    ];
    const trs = rows.map(r => `
        <tr>
            <td style="padding:9px;border:1px solid var(--border);color:var(--blue);font-weight:bold;white-space:nowrap">${r[0]}</td>
            <td style="padding:9px;border:1px solid var(--border);color:var(--pink);font-weight:bold;white-space:nowrap">${r[1]}</td>
            <td style="padding:9px;border:1px solid var(--border);color:var(--text-dim);font-size:12px">${r[2]}</td>
            <td style="padding:9px;border:1px solid var(--border);color:var(--text-dim);font-size:12px">${r[3]}</td>
        </tr>`).join('');
    return `
        <div style="padding:10px">
            <h2 style="text-align:center;color:var(--blue);margin-bottom:8px">📚 关键概念两两对照</h2>
            <p style="text-align:center;color:var(--text-dim);font-size:13px;margin-bottom:18px">把最容易混淆的成对概念放在一起，看清各自定位</p>
            <table style="width:100%;border-collapse:collapse;font-size:13px;max-width:880px;margin:0 auto">
                <thead>
                    <tr style="background:rgba(0,229,255,.1)">
                        <th style="padding:10px;border:1px solid var(--border);color:var(--blue)">概念 A</th>
                        <th style="padding:10px;border:1px solid var(--border);color:var(--pink)">概念 B</th>
                        <th style="padding:10px;border:1px solid var(--border);color:var(--text)">A 的定位</th>
                        <th style="padding:10px;border:1px solid var(--border);color:var(--text)">B 的定位</th>
                    </tr>
                </thead>
                <tbody>${trs}</tbody>
            </table>
        </div>
    `;
};

// ==================== 4. 选型决策 ====================
KnowledgeMap.decision = function() {
    const cards = [
        ['🖥️ Server 还是 Client Component？', '默认全用 Server Component。<b>仅当</b>需要 useState/useEffect、事件交互、浏览器 API、或第三方仅客户端库时，才在文件顶部加 use client 指令，并尽量把这个边界下推到最叶子的小组件。'],
        ['⏰ SSG / ISR / SSR 怎么选？', '数据几乎不变 → <b>SSG</b>（构建期生成）。数据周期性更新、可容忍短暂陈旧 → <b>ISR</b>（加 revalidate）。数据每次都要最新或依赖请求信息 → <b>SSR</b>。纯用户私有/高频 → 客户端 + <b>useSWR</b>。'],
        ['🧭 App Router 还是 Pages Router？', '新项目首选 <b>App Router</b>（RSC、Server Actions、流式）。维护既有项目或团队尚未迁移 → 继续 <b>Pages Router</b>。不要在同一路由混用两套渲染范式。'],
        ['📨 Server Action 还是 API Route？', '同源表单变更、想少写样板 → <b>Server Actions</b>（App Router）。需要给第三方/移动端提供通用接口、或在 Pages Router 下 → <b>API Routes / Route Handlers</b>。'],
        ['🔐 认证方案怎么挑？', '学习/可控优先、App Router → <b>Lucia</b> 手搓 session。想要开箱即用的多 Provider、Pages Router → <b>next-auth</b>。无论哪种，密码必须哈希、session 放 HttpOnly cookie。'],
        ['🖼️ 图片怎么处理？', '一律用 <b>Next Image</b>。本地图静态导入自带尺寸；远程图配 width/height 或 fill + 配置域名；首屏关键图加 priority；要 CDN 裁剪用自定义 loader（Cloudinary）。']
    ];
    const items = cards.map(c => `
        <div style="border:1px solid var(--border);border-left:3px solid var(--blue);border-radius:0 8px 8px 0;padding:12px 14px">
            <div style="color:var(--blue);font-size:13px;margin-bottom:6px;font-weight:bold">${c[0]}</div>
            <p style="color:var(--text-dim);font-size:12px;line-height:1.7;margin:0">${c[1]}</p>
        </div>`).join('');
    return `
        <div style="padding:10px">
            <h2 style="text-align:center;color:var(--blue);margin-bottom:8px">🧭 选型决策指引</h2>
            <p style="text-align:center;color:var(--text-dim);font-size:13px;margin-bottom:18px">遇到「这里该用哪个」时的快速判断</p>
            <div style="display:flex;flex-direction:column;gap:12px;max-width:820px;margin:0 auto">${items}</div>
        </div>
    `;
};

// ==================== 5. 实战清单 ====================
KnowledgeMap.practice = function() {
    const projects = [
        ['🍴 Foodies App（App Router 主项目）', 'var(--green)', ['文件路由 + 布局', 'Server Components 直连 SQLite', 'loading.js + Suspense 流式', 'Server Actions 分享表单', '图片上传 + slug + XSS 防护', 'useFormStatus / useFormState', '缓存 revalidatePath', '静态/动态 metadata']],
        ['🎫 Events（Pages Router 实战）', 'var(--yellow)', ['Pages 文件路由 + 动态路由', 'catch-all 筛选页', '编程式导航', 'getStaticProps / getStaticPaths', 'getServerSideProps', '客户端数据获取', '_app 布局包装', '自定义 404']],
        ['📰 News / 缓存演示项目', 'var(--blue)', ['请求记忆化', '数据缓存与 revalidate', '全路由缓存', '按需失效 revalidatePath/Tag']],
        ['🔐 Auth 项目', 'var(--purple)', ['注册校验 + 密码哈希', 'Lucia session + cookie', '路由保护（服务端/客户端守卫）', '登录登出', 'next-auth（Pages 版）', '保护 API 路由 + 改密码']],
        ['📝 Blog（Markdown 博客）', 'var(--pink)', ['Markdown 数据源', 'react-markdown 渲染 JSX', '代码块 + 图片渲染', '联系表单 + API + MongoDB', 'Context 通知 + Portals', 'head 元数据']],
        ['🤝 Meetup（全栈复习项目）', 'var(--green)', ['SSG + getStaticPaths', 'API Routes', 'MongoDB 连接与查询', 'head 元数据', 'Vercel 部署']]
    ];
    const items = projects.map(p => `
        <div style="border:1px solid var(--border);border-radius:8px;overflow:hidden">
            <div style="background:rgba(255,255,255,.04);padding:10px 12px;color:${p[1]};font-size:13px;font-weight:bold;border-left:3px solid ${p[1]}">${p[0]}</div>
            <div style="padding:10px 12px;display:flex;flex-wrap:wrap;gap:6px">
                ${p[2].map(t => `<span style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:12px;padding:3px 10px;font-size:11px;color:var(--text-dim)">${t}</span>`).join('')}
            </div>
        </div>`).join('');
    return `
        <div style="padding:10px">
            <h2 style="text-align:center;color:var(--blue);margin-bottom:8px">💼 课程实战项目清单</h2>
            <p style="text-align:center;color:var(--text-dim);font-size:13px;margin-bottom:18px">课程通过多个真实项目串联知识点，下面是各项目用到的技术要点</p>
            <div style="display:flex;flex-direction:column;gap:12px;max-width:820px;margin:0 auto">${items}</div>
        </div>
    `;
};

// ==================== 关键词词典（glossary）====================
// 铁律：story/overview/journey 中所有 tech/arch-node/seq-tag 文本都要在此有同名词条。
KnowledgeMap.glossary = {
    // —— React 基础 ——
    'React': { name: 'React', desc: '构建用户界面的声明式 JS 库，用组件和虚拟 DOM 高效更新界面。', detail: 'Next.js 建立在 React 之上。', usage: '所有 Next 应用的底层' },
    '组件': { name: '组件（Component）', desc: '返回 JSX 的函数，是可复用的 UI 构建单元。', usage: '拆分与复用界面' },
    'JSX': { name: 'JSX', desc: '在 JS 中书写类 HTML 的语法，编译为 createElement 调用。', detail: '用 {} 嵌入动态表达式。', usage: '描述组件长相' },
    'props': { name: 'props', desc: '父组件传给子组件的只读数据，方向单向（父→子）。', usage: '组件间传递数据' },
    'useState': { name: 'useState', desc: '让函数组件拥有可变状态的 Hook，setState 触发重渲染。', detail: '依赖先前状态时用函数式更新。', usage: '让 UI 随数据变化' },
    'useEffect': { name: 'useEffect', desc: '在渲染完成后执行副作用（数据获取、订阅等）的 Hook。', usage: '处理副作用' },
    'SPA': { name: '单页应用（SPA）', desc: '只加载一个 HTML，靠 JS 在客户端切换视图而不整页刷新。', usage: '理解纯客户端应用模型' },
    'Context': { name: 'React Context', desc: '跨层级共享状态，避免逐层透传 props；Provider 提供、useContext 消费。', usage: '全局状态（主题、通知、购物车）' },

    // —— Next 入门 / App Router ——
    'Next.js': { name: 'Next.js', desc: '基于 React 的全栈框架，提供服务端渲染、文件路由、全栈能力与优化。', usage: '生产级 React 应用' },
    'App Router': { name: 'App Router', desc: 'Next 新路由体系（app/ 目录），默认 Server Components、支持 layout 与 Server Actions。', usage: '新项目首选' },
    'Pages Router': { name: 'Pages Router', desc: 'Next 旧路由体系（pages/ 目录），用 getStaticProps/getServerSideProps 预渲染。', usage: '大量既有项目仍在用' },
    '文件路由': { name: '文件路由', desc: '用文件/文件夹结构定义路由：建文件夹即新增 URL，约定文件名暴露页面。', usage: 'Next 的路由核心' },
    '布局layout': { name: '布局 layout', desc: 'layout.js 包裹其路由段下所有页面，导航时保持不重渲，可嵌套。', usage: '共享导航栏/页脚' },
    '导航': { name: '导航（Link）', desc: '用 <Link> 做客户端导航保留 SPA 体验，用 <a> 会整页刷新丢状态。', usage: '页面间跳转' },

    // —— Server Components ——
    'Server Components': { name: 'React Server Components', desc: '在服务端渲染为 HTML 后下发、不带 JS 到客户端的组件，App Router 默认。', detail: '可直接 async/await 取数据。', usage: '首屏快、JS 少、SEO 好' },
    'Client Components': { name: 'Client Components', desc: "用 'use client' 标记、运行在浏览器的组件，可用状态/交互/浏览器 API。", usage: '需要交互的部分' },
    '数据库': { name: '数据库', desc: 'Server Component 或服务端代码可直接连接数据库取数渲染。', usage: '全栈数据持久化' },
    'loading': { name: 'loading.js', desc: '页面数据加载时自动显示的后备 UI，基于 Suspense 实现。', usage: '页面级加载占位' },
    'Suspense': { name: 'Suspense', desc: '包裹慢组件，先发外壳再补流对应片段，实现细粒度加载。', usage: '局部慢数据不阻塞整页' },
    '流式渲染': { name: '流式渲染（Streaming）', desc: '服务端把页面分块逐步流式发送给浏览器，好一块显示一块。', usage: '提升感知性能' },

    // —— Server Actions ——
    'Server Actions': { name: 'Server Actions', desc: "用 'use server' 标记的异步函数，可作为 form action 直接在服务端执行。", detail: '无需手写 API 端点。', usage: '服务端处理表单变更' },
    'useFormStatus': { name: 'useFormStatus', desc: '在表单子组件读取 pending 状态，提交期间禁用按钮/显示加载。', usage: '提交反馈' },
    'useFormState': { name: 'useFormState', desc: '把 Action 返回值回传组件（新名 useActionState），用于显示服务端校验错误。', usage: '表单校验与错误回显' },
    '乐观更新': { name: '乐观更新（useOptimistic）', desc: '在 Action 完成前先乐观更新 UI，失败再回滚，提升即时感。', usage: '点赞/投票等' },

    // —— 高级路由 ——
    '并行路由': { name: '并行路由（Parallel Routes）', desc: '用 @slot 命名插槽在同一布局并行渲染多个独立区域，各自有加载/错误态。', usage: '仪表盘多区并行' },
    '拦截路由': { name: '拦截路由（Intercepting Routes）', desc: '用 (.)/(..) 约定拦截导航，在当前上下文（如模态框）显示目标页。', detail: '直接访问 URL 仍是完整页。', usage: '图片/详情模态预览' },
    'catch-all路由': { name: 'catch-all 路由', desc: '[...slug] 捕获任意多段路径，[[...slug]] 可选捕获含空路径。', usage: '文档/筛选等多段 URL' },
    '路由组': { name: '路由组（Route Groups）', desc: '(group) 文件夹只用于组织与共享布局，不出现在 URL 中。', usage: '按区域分组而不影响路径' },
    'Route Handlers': { name: 'Route Handlers', desc: 'App Router 中 route.js 用 GET/POST 等导出构建 API 端点。', usage: 'App Router 下的 API' },
    '中间件': { name: '中间件（middleware）', desc: 'middleware.js 在请求到达路由前拦截、重定向或改写。', usage: '鉴权、重定向、A/B' },

    // —— 缓存 ——
    '请求记忆化': { name: '请求记忆化（Request Memoization）', desc: '同一次渲染中对相同 fetch 的重复调用自动去重，只真正请求一次。', usage: '同一渲染内复用请求' },
    '数据缓存': { name: '数据缓存（Data Cache）', desc: 'fetch 结果跨请求持久缓存，用 cache/next.revalidate 控制新鲜度。', usage: '控制数据新鲜度' },
    '全路由缓存': { name: '全路由缓存（Full Route Cache）', desc: '构建期静态渲染的路由其 HTML/RSC 负载被缓存，请求直接命中。', usage: '静态页极速响应' },
    '按需失效': { name: '按需失效', desc: '数据变更后用 revalidatePath/revalidateTag 精准清除相关缓存。', usage: '内容更新后及时生效' },

    // —— 图片与元数据 ——
    'Next Image': { name: 'Next Image 组件', desc: 'next/image 自动懒加载、响应式 srcset、格式转换与防布局抖动。', usage: '优化页面图片' },
    'metadata': { name: 'metadata 元数据', desc: '导出 metadata 对象或 generateMetadata 函数配置页面 SEO 与分享卡片。', usage: 'SEO 与社交分享' },
    'head元数据': { name: 'head 元数据（Pages）', desc: 'Pages Router 用 next/head 的 <Head> 设置 title/meta，可动态拼接合并。', usage: '旧体系 SEO' },

    // —— 认证 ——
    '密码哈希': { name: '密码哈希', desc: '绝不存明文密码，用 bcrypt 加盐哈希后存储。', usage: '安全存储凭证' },
    'session': { name: 'session 会话', desc: '登录成功后服务端创建的会话记录，标识用户已认证。', usage: '维持登录态' },
    'cookie': { name: 'cookie', desc: '把 sessionId 写入 HttpOnly cookie 下发浏览器，后续请求自动携带。', usage: '传递会话凭证' },
    '路由保护': { name: '路由保护', desc: '服务端守卫渲染前校验会话并重定向，客户端守卫在组件内检查 session。', usage: '保护需登录页面' },
    'Lucia': { name: 'Lucia', desc: '轻量、可控的认证库，课程在 App Router 中用它手搓 session。', usage: 'App Router 认证' },
    'next-auth': { name: 'next-auth', desc: '开箱即用的多 Provider 认证库，课程在 Pages Router 中用它配 Credentials。', usage: 'Pages Router 认证' },

    // —— Pages Router 预渲染 ——
    '编程式导航': { name: '编程式导航', desc: 'useRouter().push() 在事件回调里以代码方式跳转，可携带查询参数。', usage: '提交后跳转' },
    'getStaticProps': { name: 'getStaticProps（SSG）', desc: '构建期运行取数并把 props 注入页面，生成静态 HTML，访问极快。', usage: '数据不常变的页面' },
    'ISR': { name: 'ISR 增量静态生成', desc: 'getStaticProps 加 revalidate 秒数，使页面在后台按间隔重新生成。', usage: '数据周期更新的静态页' },
    'getServerSideProps': { name: 'getServerSideProps（SSR）', desc: '每次请求时运行取数，适合高频变化或依赖请求信息的数据。', usage: '请求级实时数据' },
    'useSWR': { name: 'useSWR', desc: '客户端数据获取 Hook，提供缓存、重验证与轮询。', usage: '用户私有/实时数据' },

    // —— API 与数据库 ——
    'API Routes': { name: 'API Routes', desc: 'pages/api 下的文件成为后端 API 端点，函数接收 (req,res)。', usage: '在 Next 内写后端接口' },
    'MongoDB': { name: 'MongoDB', desc: '用 MongoClient 在 API 路由内连接数据库执行查询，常配合错误处理。', usage: '文档型数据库' },

    // —— 实战要点 ——
    'Portals': { name: 'React Portals', desc: 'createPortal 把组件渲染到 DOM 树的其他节点，脱离父级层叠上下文。', usage: '模态框/通知浮层' },
    'Markdown': { name: 'Markdown 数据源', desc: '读取本地 .md 文件解析 front-matter 与正文，用 react-markdown 渲染为 JSX。', usage: '文件型内容博客' },
    '环境变量': { name: '环境变量', desc: '用 .env 与 next.config 分环境配置，密钥不提交仓库。', usage: '分环境配置与密钥管理' },
    'Vercel': { name: 'Vercel', desc: 'Next.js 官方部署平台，推 Git 自动构建部署。', usage: '一键上线' },

    // —— overview 架构层专有节点 ——
    '浏览器': { name: '浏览器（客户端）', desc: '运行 Client Components、接收服务端流式 HTML、发起导航的终端环境。', usage: '用户交互入口' },
    '认证': { name: '认证（Authentication）', desc: '登录后服务端发放凭证，后续请求携带凭证证明身份并校验。', usage: '保护用户专属资源' },
    'Pages文件路由': { name: 'Pages 文件路由', desc: 'pages 目录下文件名即路由，index.js 对应根，默认导出组件即页面。', usage: '旧体系路由' },
    '自定义404': { name: '自定义 404', desc: 'pages/404.js 自定义未找到页面的展示。', usage: '友好的错误页' },

    // —— journey 学习阶段标签 ——
    'React基础': { name: '阶段一 · React 基础', desc: '组件、props、useState、useEffect、Context —— Next 的地基。', usage: '入门第一步' },
    'App Router入门': { name: '阶段二 · App Router 入门', desc: '建项目、文件路由、布局、动态路由，建立新体系直觉。', usage: '上手 Next 新体系' },
    '服务端渲染': { name: '阶段三 · 服务端渲染', desc: 'Server vs Client Components、服务端取数、Suspense 流式。', usage: '核心心智模型' },
    '数据变更': { name: '阶段四 · 数据变更', desc: 'Server Actions、表单校验、缓存重新验证，写数据闭环。', usage: '掌握写操作' },
    '高级特性': { name: '阶段五 · 高级特性', desc: '高级路由、四种缓存、图片元数据、认证等进阶能力。', usage: '进阶提升' },
    '部署上线': { name: '阶段七 · 部署上线', desc: '构建优化、环境变量、推 Vercel，把作品发布出去。', usage: '完成闭环' }
};

// 渲染指定 tab
KnowledgeMap.render = function(tab) {
    const fn = KnowledgeMap[tab];
    if (!fn || typeof fn !== 'function') return '<div style="padding:40px;text-align:center;color:var(--text-dim)">未知页签</div>';
    return fn();
};

if (typeof window !== 'undefined') window.KnowledgeMap = KnowledgeMap;
