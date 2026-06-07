/**
 * 阶段五·全栈实现 —— 论坛案例（挂到 CASES.forum.stage5）
 * 必须在 data.js 之后、engine/stages 之前加载。
 * 数据契约见 stages.js 顶部 renderStage5 注释。
 * 内容铁律：取材自第 10 章论坛三讲字幕，不凭空发挥。
 */
(function () {
    if (typeof window === 'undefined' || !window.CASES || !window.CASES.forum) return;

    window.CASES.forum.stage5 = {
        intro: '现在到了最激动人心的一步：把前四阶段为论坛设计的架构——需求、REST API、功能微服务划分、可扩展/性能/高可用优化——亲手实现成一个可运行的全栈应用。你会先为每一层选定技术栈，再自数据层向上逐层把帖子、评论、投票、排名搭起来，然后让一次真实请求端到端穿过全栈，最后把它部署上线。',

        // ① 技术选型：每槽恰好 1 个 correct，全部依据字幕
        stackChoices: [
            {
                slot: 'data-store', label: '帖子 & 评论的存储', options: [
                    { id: 'nosql', label: 'NoSQL 文档库', correct: true, feedback: '✅ 帖子结构开放、要为规模水平扩展，字幕选 NoSQL，并把话题标签作为数组随帖存储。' },
                    { id: 'sql', label: '严格关系型 SQL', correct: false, feedback: '❌ 帖子结构开放，字幕用 NoSQL；只有用户账号才用 SQL。' },
                    { id: 'objstore', label: '对象存储', correct: false, feedback: '❌ 对象存储是放图片的，帖子与评论是文档，用 NoSQL。' }
                ]
            },
            {
                slot: 'user-store', label: '用户账号的存储', options: [
                    { id: 'sql', label: '关系型 SQL 数据库', correct: true, feedback: '✅ 字幕用一张 SQL 表存用户账号与密码的安全表示。' },
                    { id: 'nosql', label: 'NoSQL 文档库', correct: false, feedback: '❌ 账号结构固定、字段明确，字幕用 SQL；NoSQL 留给结构开放的帖子。' }
                ]
            },
            {
                slot: 'image-store', label: '帖子里图片的存储', options: [
                    { id: 'objstore', label: '对象/Blob 存储', correct: true, feedback: '✅ 字幕用对象存储放图片：它本身暴露 REST API，图片公开可读，浏览器可直接取图。' },
                    { id: 'innosql', label: '把图片二进制塞进 NoSQL 文档', correct: false, feedback: '❌ 图片远比文本大，字幕把图片放对象存储，正文只引用图片 URL。' }
                ]
            },
            {
                slot: 'ranking', label: '24 小时热门排名的计算方式', options: [
                    { id: 'batch', label: '批处理，每 10~60 分钟算一次', correct: true, feedback: '✅ 24h 是滑动窗口、持续重算太贵，又无需实时精确，字幕选批处理，结果存读优化库。' },
                    { id: 'realtime-scan', label: '每次首页请求实时遍历全部帖子重算', correct: false, feedback: '❌ 活跃帖可达数十万，每次请求全量重算极贵；字幕用批处理预先算好。' }
                ]
            },
            {
                slot: 'vote-aggregation', label: '投票汇总到帖子总顶/总踩的方式', options: [
                    { id: 'broker', label: '经消息代理异步汇总', correct: true, feedback: '✅ 字幕在投票服务与帖子服务间加消息代理，缓冲突发投票、削峰后慢慢更新（可用性优先）。' },
                    { id: 'sync-write', label: '投票服务同步直写帖子库计数', correct: false, feedback: '❌ 突发投票高峰会把帖子库打垮；字幕用消息代理缓冲事件异步更新。' }
                ]
            }
        ],

        // ② 逐层实现：自顶向下 4 层，渲染时自底向上堆成全栈塔
        layers: [
            {
                id: 'frontend', name: '前端 Web App', icon: '🖥️', desc: '浏览器端 UI',
                tasks: [
                    { id: 'f1', label: '无限滚动加载帖子(调分页 API)', good: true, why: '字幕：前端工程师把后端的 API 分页包装成无限滚动，滚到底自动取下一批。' },
                    { id: 'f2', label: '先上传图片拿 URL，再放进帖子 markdown', good: true, why: '字幕：先把图片传到对象存储，UI 再在正文 markdown 里引用该图片 URL。' },
                    { id: 'f3', label: '图片直接向对象存储/CDN 请求加载', good: true, why: '字幕：图片公开可读且对象存储暴露 REST API，浏览器可直接取图（热门图走 CDN 边缘）。' },
                    { id: 'f4', label: '把投票计数与防重复校验写在前端', good: false, why: '投票去重与计数是后端投票服务的职责，前端不可信，不能放在浏览器。' }
                ],
                snippet: {
                    lang: 'JavaScript (前端)', code:
`// 前端：把后端的「分页 API」包装成无限滚动
let page = 0;
async function loadFeed() {
  // 首页请求 → API 网关 → 排名服务，返回当前页 Top20 热门帖
  const res = await fetch('/api/feed?page=' + page + '&size=20');
  const posts = await res.json();
  for (const p of posts) {
    renderCard(p);                 // 渲染帖子卡片
    // 图片公开可读，浏览器直接向对象存储/CDN 取图
    p.images.forEach(loadImageFromCDN);
  }
  page++;                          // 准备下一批
}
// 滚动到接近底部时自动加载下一页（无限滚动）
window.addEventListener('scroll', function () {
  if (nearBottom()) loadFeed();
});`
                }
            },
            {
                id: 'gateway', name: 'API 网关', icon: '🚪', desc: '统一入口 / 缓存',
                tasks: [
                    { id: 'g1', label: '统一入口，路由到各微服务', good: true, why: '字幕：API 网关解耦前端与系统内部结构，内部改动不影响前端，提升组织可扩展性。' },
                    { id: 'g2', label: '高峰期缓存热门帖 Top20，每几分钟刷新', good: true, why: '字幕：高峰时少量帖子被大量用户同时看，网关缓存这些帖并每几分钟更新（契合可用性优先）。' },
                    { id: 'g3', label: '在入口统一做鉴权与限流', good: true, why: '把鉴权/限流收在网关，后端微服务专注业务逻辑。' },
                    { id: 'g4', label: '在网关里直接写业务逻辑与 SQL 查询', good: false, why: '网关只做路由/缓存/鉴权解耦，业务逻辑属于各微服务，混进来会破坏分层。' }
                ],
                snippet: {
                    lang: 'nginx / 网关配置', code:
`# API 网关：解耦前端与内部微服务结构，统一入口
upstream user_svc { server user-1; server user-2; }   # 各服务多副本
upstream post_svc { server post-1; server post-2; }
upstream rank_svc { server rank-1; server rank-2; }

server {
  # 鉴权 + 限流在网关统一处理
  location /api/users/ { auth_request /verify; proxy_pass http://user_svc; }
  location /api/posts/ { auth_request /verify; proxy_pass http://post_svc; }

  # 首页热门：高峰期缓存 Top20，每几分钟刷新（可用性优先）
  location /api/feed {
    proxy_cache       hot_cache;
    proxy_cache_valid 200 3m;        # 缓存 3 分钟
    proxy_pass        http://rank_svc;
  }
}`
                }
            },
            {
                id: 'backend', name: '后端微服务', icon: '⚙️', desc: 'User / Post&Comment / Vote / Ranking',
                tasks: [
                    { id: 'b1', label: 'Post&Comment 服务：帖子+评论合并存 NoSQL', good: true, why: '字幕：评论结构与帖子相近但更简单，合并为一个服务、同库存储，便于一次加载帖子与评论。' },
                    { id: 'b2', label: 'Vote 服务独立库：每票记 用户ID+帖ID+(±1)+时间戳', good: true, why: '字幕：独立投票服务才能防止同一用户重复投票，时间戳用于圈定 24h 内的相关投票。' },
                    { id: 'b3', label: 'Ranking 服务批处理算 24h 热度，存读优化库', good: true, why: '字幕：物化视图模式，排名服务定时向投票服务取 24h 投票、按帖汇总排序、拉内容存读优化库。' },
                    { id: 'b4', label: '每次首页请求都实时遍历全部帖子排序', good: false, why: '活跃帖可能数十万，逐次全量重算极贵；应由排名服务批处理预先算好。' }
                ],
                snippet: {
                    lang: '伪代码 (后端微服务)', code:
`# Post & Comment 服务：帖子与评论结构相近，合并为一个微服务
def create_post(user, title, tags, body_markdown):
    post = {
        "id": new_id(), "user": user.id,
        "title": title, "tags": tags,    # 标签作为数组随帖存入 NoSQL
        "body": body_markdown,           # 正文含图片 URL
        "up": 0, "down": 0               # 总顶/总踩字段(由消息代理更新)
    }
    nosql.posts.insert(post)
    return post

# Ranking 服务：批处理，每 10~60 分钟跑一次（无需实时精确）
def ranking_job():
    votes = vote_svc.get_votes(last_hours=24)  # 取过去 24h 投票
    score = sum_by_post(votes)                 # 按帖汇总 顶-踩
    top   = sort_desc(score)                   # 按热度排序
    read_db.save(join_content(top))            # 存读优化库(物化视图)`
                }
            },
            {
                id: 'data', name: '数据层', icon: '🗄️', desc: 'NoSQL + SQL + 对象存储 + 消息代理',
                tasks: [
                    { id: 'da1', label: '帖子按 postID 哈希分片', good: true, why: '字幕：对 postID 做哈希可把帖子均匀分布到各分片，随实例增加而扩展。' },
                    { id: 'da2', label: '评论按 (postID, commentID) 复合索引 + 范围分片', good: true, why: '字幕：复合索引先按 postID 再按 commentID 排序，范围分片让同帖评论大概率同片，过大还能再切。' },
                    { id: 'da3', label: '在 postID 上加索引加速查单帖', good: true, why: '字幕：加索引后查某帖从扫描整个集合降为常数级。' },
                    { id: 'da4', label: '评论按 commentID 哈希分片', good: false, why: '字幕指出：这样同一帖的评论会散落到不同机器，取评论变成对所有分片的广播，效率很低。' }
                ],
                snippet: {
                    lang: '数据建模 / 分片', code:
`# 数据层：NoSQL(帖子+评论) + SQL(账号) + 对象存储(图片) + 消息代理(投票)
# 帖子：按 postID 哈希分片，均匀分布
shard.posts:    key = hash(postID)

# 评论：按 (postID, commentID) 复合索引 + 范围分片
#   同一帖的评论大概率落在同一分片；某帖过大可再切分到多片
shard.comments: key = range(postID, commentID)

# 索引：postID 上加索引，查单帖从全表扫描降为常数级
index.posts:    on(postID)

# 投票经消息代理异步汇总到帖子的 总顶/总踩（削峰、可用性优先）
on vote_event(e):
    post = nosql.posts.find(e.postID)
    if e.vote == +1: post.up   += 1     # 累加总顶
    else:            post.down += 1     # 累加总踩`
                }
            }
        ],

        // ③ 端到端联调：用户发帖 → 浏览首页热门
        trace: {
            intro: '跟随一次「用户发帖 → 浏览首页热门」的真实请求，看它穿过你亲手搭的每一层。',
            steps: [
                { layer: '前端', label: '用户提交新帖(标题 + 标签 + 正文)', detail: '先上传图片到对象存储拿到 URL，正文 markdown 引用该 URL' },
                { layer: 'API网关', label: '鉴权/限流后路由到 Post 服务', detail: '统一入口，解耦前端与系统内部结构' },
                { layer: 'Post服务', label: '写入 NoSQL 文档库', detail: '标签作为数组随帖存储，按 postID 哈希分片' },
                { layer: '投票/排名', label: '批处理每 10~60 分钟算 24h 热度', detail: '取过去 24h 投票，按帖汇总 顶-踩 并排序，存读优化库' },
                { layer: 'API网关', label: '首页请求命中缓存的 Top20', detail: '高峰期缓存每几分钟刷新一次（可用性优先）' },
                { layer: '排名服务', label: '返回 Top20 热门帖(分页 offset)', detail: '想要下一批就带 offset 再发一次 get 请求' },
                { layer: '前端', label: '渲染热门帖列表，图片走 CDN', detail: '热门图由边缘服务器就近分发，端到端打通' }
            ]
        },

        // ④ 上线部署清单：至少 4 个 good + 1 个 bad
        deploy: [
            { id: 'p1', label: '数据库/消息代理/服务全部多副本复制', good: true, why: '字幕：复制保证某实例或分片崩溃也不丢数据，同时提升读性能与容错。' },
            { id: 'p2', label: '多数据中心部署 + 全局负载均衡', good: true, why: '字幕：跨地理区域部署可在某区域灾难时切换，并让系统就近服务全球用户。' },
            { id: 'p3', label: '数据库选 AP 配置 + 滚动备份', good: true, why: '字幕：可用性优先于一致性，选 AP（可用+分区容忍）配置，配合复制与滚动备份保证持久性。' },
            { id: 'p4', label: '热门图用 CDN(拉取模型 + 长 TTL)分发到边缘', good: true, why: '字幕：用全球边缘服务器分发热门帖图片，降低系统负载与页面加载时延；静态页也下放 CDN。' },
            { id: 'p5', label: '只部署到单台机器图省事', good: false, why: '单点故障，违背高可用，与字幕的复制/多数据中心/全局负载均衡完全相悖。' }
        ]
    };
})();
