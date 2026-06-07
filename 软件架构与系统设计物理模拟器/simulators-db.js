/**
 * 模拟器集合 — 数据库 + 架构模式
 * db 模块 (4): relationalDb / nosqlDb / dbOptimization / capTheorem
 * patterns 模块 (4): multiTier / microservices / eventDriven / cqrsEventSourcing
 */
(function(S) {

/* ═══════════════════════ db 模块 ═══════════════════════ */

S.relationalDb = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🗄️ 关系型数据库与ACID =====', 'info');
    explain('关系型数据库通过Schema/SQL/JOIN提供强一致性保证', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">🗄️ 关系型数据库 — 表结构与ACID</div>
                <div style="display:grid;grid-template-columns:1fr 20px 1fr;gap:4px;align-items:start;margin-bottom:12px">
                    <div id="rdb-users" style="background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:8px;padding:8px;transition:all 0.4s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px">👤 Users 表</div>
                        <table style="width:100%;font-size:9px;color:var(--text-dim);border-collapse:collapse">
                            <tr style="border-bottom:1px solid rgba(255,255,255,0.1)"><th style="padding:3px;color:var(--blue);text-align:left">id</th><th style="padding:3px;color:var(--blue);text-align:left">name</th><th style="padding:3px;color:var(--blue);text-align:left">email</th></tr>
                            <tr><td style="padding:3px">1</td><td style="padding:3px">Alice</td><td style="padding:3px">a@x.com</td></tr>
                            <tr><td style="padding:3px">2</td><td style="padding:3px">Bob</td><td style="padding:3px">b@x.com</td></tr>
                        </table>
                    </div>
                    <div style="text-align:center;padding-top:30px;font-size:10px;color:var(--yellow)">⟷</div>
                    <div id="rdb-orders" style="background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:8px;padding:8px;transition:all 0.4s">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:6px">📋 Orders 表</div>
                        <table style="width:100%;font-size:9px;color:var(--text-dim);border-collapse:collapse">
                            <tr style="border-bottom:1px solid rgba(255,255,255,0.1)"><th style="padding:3px;color:var(--green);text-align:left">id</th><th style="padding:3px;color:var(--green);text-align:left">user_id</th><th style="padding:3px;color:var(--green);text-align:left">amount</th></tr>
                            <tr><td style="padding:3px">101</td><td style="padding:3px;color:var(--yellow)">1</td><td style="padding:3px">$99</td></tr>
                            <tr><td style="padding:3px">102</td><td style="padding:3px;color:var(--yellow)">2</td><td style="padding:3px">$50</td></tr>
                        </table>
                    </div>
                </div>
                <div id="rdb-acid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:10px">
                    <div id="acid-a" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.5s">
                        <div style="font-size:16px">⚛️</div><div style="font-size:10px;color:var(--text-muted)">原子性</div><div style="font-size:8px;color:var(--text-muted)">Atomicity</div>
                    </div>
                    <div id="acid-c" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.5s">
                        <div style="font-size:16px">✅</div><div style="font-size:10px;color:var(--text-muted)">一致性</div><div style="font-size:8px;color:var(--text-muted)">Consistency</div>
                    </div>
                    <div id="acid-i" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.5s">
                        <div style="font-size:16px">🔒</div><div style="font-size:10px;color:var(--text-muted)">隔离性</div><div style="font-size:8px;color:var(--text-muted)">Isolation</div>
                    </div>
                    <div id="acid-d" style="padding:8px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.5s">
                        <div style="font-size:16px">💾</div><div style="font-size:10px;color:var(--text-muted)">持久性</div><div style="font-size:8px;color:var(--text-muted)">Durability</div>
                    </div>
                </div>
                <div id="rdb-demo" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:8px;min-height:50px">
                    <div style="font-size:10px;color:var(--text-dim);text-align:center">等待ACID特性演示...</div>
                </div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① ⚛️ 原子性(Atomicity)：转账操作要么全成功，要么全回滚', 'info');
        codeHL([21, 28]);   // BEGIN TRANSACTION + ACID·A 原子性
        if ($('acid-a')) { $('acid-a').style.borderColor = 'var(--blue)'; $('acid-a').style.background = 'rgba(0,229,255,0.1)'; }
        if ($('rdb-demo')) {
            $('rdb-demo').innerHTML = `
                <div style="font-size:10px;color:var(--blue);font-weight:bold;margin-bottom:4px">⚛️ 原子性演示 — 转账 $100</div>
                <div style="display:flex;align-items:center;gap:6px;font-size:9px">
                    <div id="rdb-acct-a" style="padding:6px;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:4px;transition:all 0.4s">
                        <div style="color:var(--blue)">Alice: $500</div>
                    </div>
                    <div id="rdb-tx-pipe" style="flex:1;position:relative;height:20px;background:rgba(0,0,0,0.3);border-radius:3px;min-width:60px"></div>
                    <div id="rdb-acct-b" style="padding:6px;background:rgba(34,197,94,0.08);border:1px solid var(--green);border-radius:4px;transition:all 0.4s">
                        <div style="color:var(--green)">Bob: $300</div>
                    </div>
                </div>
                <div id="rdb-tx-log" style="margin-top:4px;font-family:var(--mono);font-size:9px;color:var(--text-muted)">BEGIN TRANSACTION;</div>`;
        }
    }, 600);

    State.setTimeout(function() {
        flyBall($('rdb-tx-pipe'), { dir: 'l2r', label: '$100', color: 'var(--yellow)', dur: '0.8s' });
        if ($('rdb-tx-log')) $('rdb-tx-log').innerHTML += '<br>UPDATE accounts SET balance = balance - 100 WHERE user = "Alice";';
        State.setTimeout(function() {
            if ($('rdb-acct-a')) $('rdb-acct-a').querySelector('div').textContent = 'Alice: $400';
            if ($('rdb-acct-b')) $('rdb-acct-b').querySelector('div').textContent = 'Bob: $400';
            if ($('rdb-tx-log')) $('rdb-tx-log').innerHTML += '<br>UPDATE accounts SET balance = balance + 100 WHERE user = "Bob";<br><span style="color:var(--green)">COMMIT; ✅ 全部成功</span>';
        }, 800);
    }, 1800);

    State.setTimeout(function() {
        explain('② ✅ 一致性(Consistency)：事务前后数据库必须满足所有约束（如余额≥0）', 'info');
        codeHL(29);   // ACID·C 一致性
        if ($('acid-c')) { $('acid-c').style.borderColor = 'var(--green)'; $('acid-c').style.background = 'rgba(34,197,94,0.1)'; }
        if ($('rdb-demo')) {
            $('rdb-demo').innerHTML = `
                <div style="font-size:10px;color:var(--green);font-weight:bold;margin-bottom:4px">✅ 一致性演示 — 约束检查</div>
                <div style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.6">
                    <div>CHECK: Alice.balance >= 0 → $400 >= 0 ✅</div>
                    <div>CHECK: Bob.balance >= 0 → $400 >= 0 ✅</div>
                    <div>CHECK: 总余额不变 → $400 + $400 = $800 = $500 + $300 ✅</div>
                    <div style="color:var(--green)">所有约束满足，数据一致 ✓</div>
                </div>`;
        }
    }, 3800);

    State.setTimeout(function() {
        explain('③ 🔒 隔离性(Isolation)：并发事务互不干扰，如同串行执行', 'warn');
        codeHL(30);   // ACID·I 隔离性
        if ($('acid-i')) { $('acid-i').style.borderColor = 'var(--yellow)'; $('acid-i').style.background = 'rgba(234,179,8,0.1)'; }
        if ($('rdb-demo')) {
            $('rdb-demo').innerHTML = `
                <div style="font-size:10px;color:var(--yellow);font-weight:bold;margin-bottom:4px">🔒 隔离性演示 — 并发事务</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:9px">
                    <div style="padding:6px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:4px">
                        <div style="color:var(--blue);font-weight:bold">事务T1</div>
                        <div style="color:var(--text-dim);font-family:var(--mono);line-height:1.6">读取 Alice.balance<br>→ 看到 $400<br>→ 扣除 $50</div>
                    </div>
                    <div style="padding:6px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:4px">
                        <div style="color:var(--green);font-weight:bold">事务T2</div>
                        <div style="color:var(--text-dim);font-family:var(--mono);line-height:1.6">读取 Alice.balance<br>→ 等待T1完成🔒<br>→ 看到 $350</div>
                    </div>
                </div>
                <div style="margin-top:4px;color:var(--yellow);font-size:9px">T2等待T1释放锁后才能读取最新值</div>`;
        }
    }, 5500);

    State.setTimeout(function() {
        explain('④ 💾 持久性(Durability)：事务提交后数据永久保存，即使断电也不丢失', 'info');
        codeHL(31);   // ACID·D 持久性
        if ($('acid-d')) { $('acid-d').style.borderColor = 'var(--purple)'; $('acid-d').style.background = 'rgba(168,85,247,0.1)'; }
        if ($('rdb-demo')) {
            $('rdb-demo').innerHTML = `
                <div style="font-size:10px;color:var(--purple);font-weight:bold;margin-bottom:4px">💾 持久性演示 — WAL写前日志</div>
                <div style="display:flex;align-items:center;gap:8px;font-size:9px">
                    <div style="padding:6px;background:rgba(0,229,255,0.05);border-radius:4px;text-align:center">
                        <div style="font-size:14px">📝</div><div style="color:var(--text-dim)">WAL日志</div>
                    </div>
                    <div style="color:var(--text-muted)">→ fsync →</div>
                    <div style="padding:6px;background:rgba(34,197,94,0.05);border-radius:4px;text-align:center">
                        <div style="font-size:14px">💽</div><div style="color:var(--text-dim)">磁盘</div>
                    </div>
                    <div style="color:var(--text-muted)">→</div>
                    <div style="padding:6px;background:rgba(168,85,247,0.05);border-radius:4px;text-align:center">
                        <div style="font-size:14px">⚡</div><div style="color:var(--text-dim)">断电恢复</div>
                    </div>
                </div>
                <div style="margin-top:4px;color:var(--green);font-size:9px;font-family:var(--mono)">COMMIT → WAL写入磁盘 → fsync确认 → 即使崩溃也可从WAL恢复 ✓</div>`;
        }
    }, 7500);

    State.setTimeout(function() {
        explain('🔗 JOIN查询：SELECT * FROM Users u JOIN Orders o ON u.id = o.user_id', 'info');
        codeHL([17, 18]);   // JOIN 关联两表
        if ($('rdb-users')) $('rdb-users').style.boxShadow = '0 0 12px rgba(0,229,255,0.4)';
        if ($('rdb-orders')) $('rdb-orders').style.boxShadow = '0 0 12px rgba(34,197,94,0.4)';
    }, 9200);

    State.setTimeout(function() {
        explain('✅ 关系型数据库：Schema保证结构 + SQL灵活查询 + JOIN关联数据 + ACID保证事务安全', 'success');
        codeHL([1, 2]);   // 总览：表结构 + ACID
        State.setRunning('db', false);
    }, 10800);
};

S.nosqlDb = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📊 非关系型数据库 (NoSQL) =====', 'info');
    explain('NoSQL提供灵活Schema和高性能，分为键值/文档/图三大类', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">📊 NoSQL 三种模型</div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
                    <div id="nosql-kv" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:6px;text-align:center">🔑 键值存储</div>
                        <div style="font-size:9px;color:var(--text-muted);text-align:center;margin-bottom:6px">Redis / DynamoDB</div>
                        <div id="nosql-kv-data" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.6;opacity:0.3;transition:opacity 0.5s">
                            <div style="display:flex;justify-content:space-between;padding:2px 4px;background:rgba(0,229,255,0.05);border-radius:2px;margin-bottom:2px"><span style="color:var(--blue)">user:1</span><span>→ "{name:Alice}"</span></div>
                            <div style="display:flex;justify-content:space-between;padding:2px 4px;background:rgba(0,229,255,0.05);border-radius:2px;margin-bottom:2px"><span style="color:var(--blue)">sess:abc</span><span>→ "{token:...}"</span></div>
                            <div style="display:flex;justify-content:space-between;padding:2px 4px;background:rgba(0,229,255,0.05);border-radius:2px"><span style="color:var(--blue)">cache:pg1</span><span>→ "{html:...}"</span></div>
                        </div>
                    </div>
                    <div id="nosql-doc" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:6px;text-align:center">📄 文档存储</div>
                        <div style="font-size:9px;color:var(--text-muted);text-align:center;margin-bottom:6px">MongoDB / CouchDB</div>
                        <div id="nosql-doc-data" style="font-family:var(--mono);font-size:8px;color:var(--text-dim);line-height:1.5;opacity:0.3;transition:opacity 0.5s">
                            <div style="padding:4px;background:rgba(34,197,94,0.05);border-radius:2px">{<br>&nbsp;&nbsp;"_id": "u1",<br>&nbsp;&nbsp;"name": "Alice",<br>&nbsp;&nbsp;"orders": [<br>&nbsp;&nbsp;&nbsp;&nbsp;{"item":"Book"}<br>&nbsp;&nbsp;]<br>}</div>
                        </div>
                    </div>
                    <div id="nosql-graph" style="background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px;text-align:center">🕸️ 图数据库</div>
                        <div style="font-size:9px;color:var(--text-muted);text-align:center;margin-bottom:6px">Neo4j / ArangoDB</div>
                        <div id="nosql-graph-data" style="text-align:center;padding:8px;opacity:0.3;transition:opacity 0.5s">
                            <div style="display:flex;justify-content:center;align-items:center;gap:4px;flex-wrap:wrap">
                                <span id="ng-a" style="display:inline-block;padding:3px 8px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:12px;font-size:9px;color:var(--purple)">Alice</span>
                                <span style="font-size:8px;color:var(--text-muted)">—关注→</span>
                                <span id="ng-b" style="display:inline-block;padding:3px 8px;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:12px;font-size:9px;color:var(--blue)">Bob</span>
                            </div>
                            <div style="margin-top:4px;display:flex;justify-content:center;align-items:center;gap:4px">
                                <span style="display:inline-block;padding:3px 8px;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:12px;font-size:9px;color:var(--blue)">Bob</span>
                                <span style="font-size:8px;color:var(--text-muted)">—购买→</span>
                                <span style="display:inline-block;padding:3px 8px;background:rgba(234,179,8,0.1);border:1px solid var(--yellow);border-radius:12px;font-size:9px;color:var(--yellow)">📚Book</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="nosql-status" style="margin-top:10px;padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">等待展示...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 🔑 键值存储：最简单的NoSQL，像一个超级HashMap，O(1)读写', 'info');
        codeHL([9, 11]);   // 键值存储模型 + HashMap O(1)
        if ($('nosql-kv')) { $('nosql-kv').style.borderColor = 'var(--blue)'; $('nosql-kv').style.boxShadow = '0 0 12px rgba(0,229,255,0.3)'; }
        if ($('nosql-kv-data')) $('nosql-kv-data').style.opacity = '1';
        if ($('nosql-status')) $('nosql-status').textContent = '🔑 键值存储：GET user:1 → O(1) 极速查找';
    }, 600);

    State.setTimeout(function() {
        explain('📍 键值存储场景：会话缓存(Redis)、购物车、排行榜等需要极速读写的场景', 'info');
        codeHL(12);   // 键值存储适用场景
        if ($('nosql-status')) $('nosql-status').textContent = '🔑 适用：缓存、Session、排行榜、实时计数器';
    }, 2000);

    State.setTimeout(function() {
        explain('② 📄 文档存储：存储灵活的JSON文档，支持嵌套和动态Schema', 'info');
        codeHL([14, 16]);   // 文档存储模型 + 易映射对象
        if ($('nosql-kv')) $('nosql-kv').style.boxShadow = 'none';
        if ($('nosql-doc')) { $('nosql-doc').style.borderColor = 'var(--green)'; $('nosql-doc').style.boxShadow = '0 0 12px rgba(34,197,94,0.3)'; }
        if ($('nosql-doc-data')) $('nosql-doc-data').style.opacity = '1';
        if ($('nosql-status')) $('nosql-status').textContent = '📄 文档存储：整个User对象含嵌套Orders存为一个文档';
    }, 3500);

    State.setTimeout(function() {
        explain('📍 文档存储优势：无需预定义Schema，不同文档可有不同字段，开发敏捷', 'warn');
        codeHL([5, 17]);   // 灵活Schema + 文档适用场景
        if ($('nosql-status')) $('nosql-status').textContent = '📄 适用：CMS、用户画像、产品目录 — Schema灵活演化';
    }, 5000);

    State.setTimeout(function() {
        explain('③ 🕸️ 图数据库：节点和边的网络，天然表达关系，多跳查询极快', 'info');
        codeHL([19, 21]);   // 图数据库模型 + 关系优化
        if ($('nosql-doc')) $('nosql-doc').style.boxShadow = 'none';
        if ($('nosql-graph')) { $('nosql-graph').style.borderColor = 'var(--purple)'; $('nosql-graph').style.boxShadow = '0 0 12px rgba(168,85,247,0.3)'; }
        if ($('nosql-graph-data')) $('nosql-graph-data').style.opacity = '1';
        if ($('nosql-status')) $('nosql-status').textContent = '🕸️ 图数据库：MATCH (a)-[:FOLLOWS]->(b)-[:BOUGHT]->(p) 多跳遍历';
    }, 6500);

    State.setTimeout(function() {
        explain('📍 图数据库场景：社交网络(好友推荐)、知识图谱、欺诈检测中的关系网络', 'info');
        codeHL(22);   // 图数据库适用场景
        if ($('ng-a')) $('ng-a').style.boxShadow = '0 0 8px rgba(168,85,247,0.5)';
        if ($('ng-b')) $('ng-b').style.boxShadow = '0 0 8px rgba(0,229,255,0.5)';
        if ($('nosql-status')) $('nosql-status').textContent = '🕸️ 适用：社交网络、推荐系统、知识图谱';
    }, 8000);

    State.setTimeout(function() {
        explain('✅ NoSQL选型：键值→极速简单查找 | 文档→灵活嵌套结构 | 图→复杂关系遍历', 'success');
        codeHL([24, 26]);   // 选型口诀
        State.setRunning('db', false);
    }, 9800);
};

S.dbOptimization = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⚡ 数据库优化技术 =====', 'info');
    explain('三大优化手段：索引加速读取、复制提升可用性、分片支持水平扩展', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">⚡ 数据库优化三板斧</div>
                <div id="dbo-tabs" style="display:flex;gap:4px;margin-bottom:10px">
                    <div id="dbo-tab0" style="flex:1;padding:6px;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:6px;text-align:center;font-size:10px;color:var(--blue);transition:all 0.3s">📇 索引</div>
                    <div id="dbo-tab1" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;font-size:10px;color:var(--text-muted);transition:all 0.3s">📋 复制</div>
                    <div id="dbo-tab2" style="flex:1;padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:6px;text-align:center;font-size:10px;color:var(--text-muted);transition:all 0.3s">🔪 分片</div>
                </div>
                <div id="dbo-stage" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;min-height:120px">
                    <div style="text-align:center;font-size:10px;color:var(--text-dim)">等待演示...</div>
                </div>
                <div id="dbo-status" style="margin-top:8px;padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">准备中...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 📇 索引优化：全表扫描 vs 索引查找 — 性能对比', 'info');
        codeHL([4, 5]);   // 技术① 索引 + 避免全表扫描
        if ($('dbo-stage')) {
            $('dbo-stage').innerHTML = `
                <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:8px">📇 索引 vs 全表扫描 — SELECT * FROM users WHERE name = 'Alice'</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                    <div style="padding:8px;background:rgba(239,68,68,0.05);border:1px solid var(--red);border-radius:6px">
                        <div style="color:var(--red);font-size:10px;font-weight:bold;margin-bottom:4px">❌ 全表扫描</div>
                        <div id="dbo-scan" style="display:flex;flex-wrap:wrap;gap:2px"></div>
                        <div id="dbo-scan-time" style="margin-top:4px;font-size:9px;font-family:var(--mono);color:var(--red)">扫描中...</div>
                    </div>
                    <div style="padding:8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:6px">
                        <div style="color:var(--green);font-size:10px;font-weight:bold;margin-bottom:4px">✅ 索引查找</div>
                        <div id="dbo-idx" style="font-family:var(--mono);font-size:9px;color:var(--text-dim);line-height:1.5"></div>
                        <div id="dbo-idx-time" style="margin-top:4px;font-size:9px;font-family:var(--mono);color:var(--green)">等待...</div>
                    </div>
                </div>`;
        }
        var scanEl = $('dbo-scan');
        if (scanEl) {
            for (var i = 0; i < 20; i++) {
                var d = document.createElement('span');
                d.id = 'dbo-row-' + i;
                d.style.cssText = 'display:inline-block;width:16px;height:16px;background:rgba(255,255,255,0.05);border-radius:2px;font-size:7px;text-align:center;line-height:16px;color:var(--text-muted);transition:all 0.15s';
                d.textContent = i + 1;
                scanEl.appendChild(d);
            }
        }
    }, 600);

    State.setTimeout(function() {
        var scanIdx = 0;
        var scanTimer = State.setInterval(function() {
            var row = $('dbo-row-' + scanIdx);
            if (row) {
                row.style.background = scanIdx === 7 ? 'var(--green)' : 'rgba(239,68,68,0.3)';
                row.style.color = scanIdx === 7 ? '#000' : 'var(--red)';
            }
            scanIdx++;
            if (scanIdx >= 20) {
                clearInterval(scanTimer);
                if ($('dbo-scan-time')) $('dbo-scan-time').textContent = '扫描20行 → O(N) → 耗时 50ms';
            }
        }, 100);
    }, 1400);

    State.setTimeout(function() {
        if ($('dbo-idx')) {
            $('dbo-idx').innerHTML = 'B+Tree索引:<br>Root → [A-F] → [Alice] → Row#8<br><span style="color:var(--green)">直接定位！只读3个节点</span>';
        }
        if ($('dbo-idx-time')) $('dbo-idx-time').textContent = '索引3次跳转 → O(log N) → 耗时 0.5ms';
        explain('📊 索引效果：全表扫描50ms vs 索引查找0.5ms — 性能提升100倍', 'success');
        codeHL([7, 8]);   // HashMap 等值 + B-Tree 有序
    }, 4000);

    State.setTimeout(function() {
        explain('② 📋 主从复制：主节点写入，从节点异步同步，读操作分摊到从节点', 'info');
        codeHL([12, 15]);   // 技术② 复制 + 主从模式
        if ($('dbo-tab0')) { $('dbo-tab0').style.background = 'rgba(0,0,0,0.3)'; $('dbo-tab0').style.borderColor = 'var(--border)'; $('dbo-tab0').style.color = 'var(--text-muted)'; }
        if ($('dbo-tab1')) { $('dbo-tab1').style.background = 'rgba(34,197,94,0.08)'; $('dbo-tab1').style.borderColor = 'var(--green)'; $('dbo-tab1').style.color = 'var(--green)'; }
        if ($('dbo-stage')) {
            $('dbo-stage').innerHTML = `
                <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:8px">📋 主从复制</div>
                <div style="display:flex;align-items:center;gap:6px;font-size:10px">
                    <div id="dbo-master" style="text-align:center;padding:8px;background:rgba(234,179,8,0.08);border:2px solid var(--yellow);border-radius:8px;min-width:60px">
                        <div style="font-size:16px">👑</div><div style="color:var(--yellow);font-size:10px">主节点</div><div style="font-size:8px;color:var(--text-muted)">读 + 写</div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:4px;flex:1">
                        <div id="dbo-rep-pipe0" style="position:relative;height:16px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                        <div id="dbo-rep-pipe1" style="position:relative;height:16px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                        <div id="dbo-rep-pipe2" style="position:relative;height:16px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:4px">
                        <div style="padding:4px 8px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:4px;text-align:center;font-size:9px"><span style="font-size:12px">📖</span> <span style="color:var(--blue)">从节点1</span></div>
                        <div style="padding:4px 8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:4px;text-align:center;font-size:9px"><span style="font-size:12px">📖</span> <span style="color:var(--green)">从节点2</span></div>
                        <div style="padding:4px 8px;background:rgba(168,85,247,0.05);border:1px solid var(--purple);border-radius:4px;text-align:center;font-size:9px"><span style="font-size:12px">📖</span> <span style="color:var(--purple)">从节点3</span></div>
                    </div>
                </div>`;
        }
    }, 5800);

    State.setTimeout(function() {
        flyBall($('dbo-rep-pipe0'), { dir: 'l2r', label: 'SYNC', color: 'var(--yellow)', dur: '0.6s' });
        flyBall($('dbo-rep-pipe1'), { dir: 'l2r', label: 'SYNC', color: 'var(--yellow)', dur: '0.7s' });
        flyBall($('dbo-rep-pipe2'), { dir: 'l2r', label: 'SYNC', color: 'var(--yellow)', dur: '0.8s' });
        explain('📋 数据同步：主节点写入后，异步复制到3个从节点，读请求分散到从节点', 'info');
        codeHL(14);   // 复制收益：高可用 + 读吞吐
    }, 7000);

    State.setTimeout(function() {
        explain('③ 🔪 分片(Sharding)：数据按规则分散到不同节点，支持水平扩展', 'info');
        codeHL([18, 20]);   // 技术③ 分片 + 收益
        if ($('dbo-tab1')) { $('dbo-tab1').style.background = 'rgba(0,0,0,0.3)'; $('dbo-tab1').style.borderColor = 'var(--border)'; $('dbo-tab1').style.color = 'var(--text-muted)'; }
        if ($('dbo-tab2')) { $('dbo-tab2').style.background = 'rgba(168,85,247,0.08)'; $('dbo-tab2').style.borderColor = 'var(--purple)'; $('dbo-tab2').style.color = 'var(--purple)'; }
        if ($('dbo-stage')) {
            $('dbo-stage').innerHTML = `
                <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:8px">🔪 数据分片 — 按user_id % 3分配</div>
                <div style="display:flex;gap:8px;justify-content:center;font-size:9px">
                    <div style="padding:8px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:6px;text-align:center;flex:1">
                        <div style="color:var(--blue);font-weight:bold;margin-bottom:4px">🗃️ Shard 0</div>
                        <div style="color:var(--text-dim);font-family:var(--mono)">user_id % 3 == 0<br>ID: 3, 6, 9...</div>
                    </div>
                    <div style="padding:8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:6px;text-align:center;flex:1">
                        <div style="color:var(--green);font-weight:bold;margin-bottom:4px">🗃️ Shard 1</div>
                        <div style="color:var(--text-dim);font-family:var(--mono)">user_id % 3 == 1<br>ID: 1, 4, 7...</div>
                    </div>
                    <div style="padding:8px;background:rgba(168,85,247,0.05);border:1px solid var(--purple);border-radius:6px;text-align:center;flex:1">
                        <div style="color:var(--purple);font-weight:bold;margin-bottom:4px">🗃️ Shard 2</div>
                        <div style="color:var(--text-dim);font-family:var(--mono)">user_id % 3 == 2<br>ID: 2, 5, 8...</div>
                    </div>
                </div>
                <div style="margin-top:6px;text-align:center;font-size:9px;color:var(--text-muted)">查询user_id=7 → 7%3=1 → 直接路由到Shard 1</div>`;
        }
    }, 8800);

    State.setTimeout(function() {
        explain('🔪 分片策略：Hash分片(均匀分布) vs Range分片(范围查询友好)', 'warn');
        codeHL(21);   // 分片策略 Hash vs Range
        explain('✅ 数据库优化：索引(读加速100x) + 复制(读扩展+高可用) + 分片(写扩展+容量无上限)', 'success');
        codeHL([1, 2]);   // 总览：三技术正交
        State.setRunning('db', false);
    }, 10800);
};

S.capTheorem = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🔺 CAP定理 =====', 'info');
    explain('分布式系统在网络分区时，只能在一致性(C)和可用性(A)之间二选一', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">🔺 CAP定理 — 不可能三角</div>
                <div style="display:flex;justify-content:center;margin-bottom:14px">
                    <div style="position:relative;width:220px;height:140px">
                        <div id="cap-c" style="position:absolute;top:0;left:50%;transform:translateX(-50%);padding:8px 12px;background:rgba(0,229,255,0.08);border:2px solid var(--blue);border-radius:8px;text-align:center;transition:all 0.5s;z-index:2">
                            <div style="font-size:16px">🔄</div><div style="font-size:10px;color:var(--blue);font-weight:bold">一致性 C</div>
                        </div>
                        <div id="cap-a" style="position:absolute;bottom:0;left:0;padding:8px 12px;background:rgba(34,197,94,0.08);border:2px solid var(--green);border-radius:8px;text-align:center;transition:all 0.5s;z-index:2">
                            <div style="font-size:16px">✅</div><div style="font-size:10px;color:var(--green);font-weight:bold">可用性 A</div>
                        </div>
                        <div id="cap-p" style="position:absolute;bottom:0;right:0;padding:8px 12px;background:rgba(234,179,8,0.08);border:2px solid var(--yellow);border-radius:8px;text-align:center;transition:all 0.5s;z-index:2">
                            <div style="font-size:16px">🌐</div><div style="font-size:10px;color:var(--yellow);font-weight:bold">分区容忍 P</div>
                        </div>
                        <svg style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 220 140">
                            <line x1="110" y1="35" x2="35" y2="110" stroke="rgba(255,255,255,0.15)" stroke-width="1" stroke-dasharray="4"/>
                            <line x1="110" y1="35" x2="185" y2="110" stroke="rgba(255,255,255,0.15)" stroke-width="1" stroke-dasharray="4"/>
                            <line x1="35" y1="110" x2="185" y2="110" stroke="rgba(255,255,255,0.15)" stroke-width="1" stroke-dasharray="4"/>
                        </svg>
                    </div>
                </div>
                <div id="cap-demo" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;min-height:80px">
                    <div style="text-align:center;font-size:10px;color:var(--text-dim)">等待分区场景演示...</div>
                </div>
                <div id="cap-cases" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;display:none"></div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 🌐 网络分区发生！Node A 和 Node B 之间的通信断裂', 'error');
        codeHL([7, 9]);   // P 分区容错 + 分区场景
        if ($('cap-p')) $('cap-p').style.boxShadow = '0 0 15px rgba(234,179,8,0.5)';
        if ($('cap-demo')) {
            $('cap-demo').innerHTML = `
                <div style="font-size:10px;color:var(--red);font-weight:bold;margin-bottom:6px">⚡ 网络分区！两个节点无法通信</div>
                <div style="display:flex;align-items:center;gap:6px;font-size:10px">
                    <div id="cap-node-a" style="padding:8px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:6px;text-align:center;min-width:70px">
                        <div style="font-size:14px">🖥️</div><div style="color:var(--blue)">Node A</div>
                        <div style="font-size:9px;color:var(--text-dim);font-family:var(--mono)">stock=10</div>
                    </div>
                    <div id="cap-net-pipe" style="flex:1;position:relative;height:24px;background:rgba(239,68,68,0.15);border:1px dashed var(--red);border-radius:4px;min-width:50px">
                        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:9px;color:var(--red)">✗ 断开</div>
                    </div>
                    <div id="cap-node-b" style="padding:8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:6px;text-align:center;min-width:70px">
                        <div style="font-size:14px">🖥️</div><div style="color:var(--green)">Node B</div>
                        <div style="font-size:9px;color:var(--text-dim);font-family:var(--mono)">stock=10</div>
                    </div>
                </div>`;
        }
    }, 600);

    State.setTimeout(function() {
        explain('② 🔄 CP选择（一致性优先）：拒绝在Node B上的请求，保证数据一致', 'info');
        codeHL([5, 17]);   // C 一致性定义 + 决策表 CP 行
        if ($('cap-c')) $('cap-c').style.boxShadow = '0 0 15px rgba(0,229,255,0.5)';
        if ($('cap-demo')) {
            $('cap-demo').innerHTML += `
                <div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:9px">
                    <div style="padding:6px;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:4px">
                        <div style="color:var(--blue);font-weight:bold">🔄 CP选择（如ZooKeeper）</div>
                        <div style="color:var(--text-dim);line-height:1.5;margin-top:2px">用户写入Node A: stock=9 ✅<br>用户读Node B: <span style="color:var(--red)">503 拒绝服务 ✗</span><br>→ 宁可不服务，也不返回旧数据</div>
                    </div>
                    <div id="cap-ap-box" style="padding:6px;background:rgba(0,0,0,0.2);border:1px solid var(--border);border-radius:4px;opacity:0.3;transition:all 0.5s">
                        <div style="color:var(--text-muted);font-weight:bold">✅ AP选择（如Cassandra）</div>
                        <div style="color:var(--text-muted);line-height:1.5;margin-top:2px">用户写入Node A: stock=9 ✅<br>用户读Node B: stock=10（旧值）✅<br>→ 返回旧数据，但服务可用</div>
                    </div>
                </div>`;
        }
    }, 2500);

    State.setTimeout(function() {
        explain('③ ✅ AP选择（可用性优先）：所有节点都响应请求，但可能返回旧数据', 'warn');
        codeHL([6, 18]);   // A 可用性定义 + 决策表 AP 行
        if ($('cap-c')) $('cap-c').style.boxShadow = 'none';
        if ($('cap-a')) $('cap-a').style.boxShadow = '0 0 15px rgba(34,197,94,0.5)';
        if ($('cap-ap-box')) { $('cap-ap-box').style.opacity = '1'; $('cap-ap-box').style.borderColor = 'var(--green)'; }
        flyBall($('cap-net-pipe'), { dir: 'l2r', label: '✗', color: 'var(--red)', dur: '0.6s' });
    }, 4500);

    State.setTimeout(function() {
        explain('④ 🏢 实际场景对比：不同业务选择不同策略', 'info');
        codeHL([22, 23]);   // 库存→CP, 社交→AP
        if ($('cap-cases')) {
            $('cap-cases').style.display = 'grid';
            $('cap-cases').innerHTML = `
                <div style="padding:8px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:6px">
                    <div style="color:var(--blue);font-weight:bold;font-size:10px;margin-bottom:4px">🏦 库存管理 → CP</div>
                    <div style="color:var(--text-dim);font-size:9px;line-height:1.5">超卖=真金白银损失<br>宁可暂时不可用<br>也不能卖出不存在的库存</div>
                </div>
                <div style="padding:8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:6px">
                    <div style="color:var(--green);font-weight:bold;font-size:10px;margin-bottom:4px">👍 社交点赞 → AP</div>
                    <div style="color:var(--text-dim);font-size:9px;line-height:1.5">短暂计数不一致可接受<br>不能因网络问题让用户点不了赞<br>最终一致性即可</div>
                </div>`;
        }
    }, 6500);

    State.setTimeout(function() {
        explain('🔑 CAP核心：P(分区)在分布式系统中不可避免，因此实际选择是CP还是AP', 'warn');
        codeHL(21);   // P 不可避免，故只能二选一
        explain('✅ CAP定理：分区不可避免 → CP牺牲可用保一致(金融) vs AP牺牲一致保可用(社交)', 'success');
        codeHL([1, 2]);   // 总览：CAP 定义
        State.setRunning('db', false);
    }, 8500);
};

/* ═══════════════════════ patterns 模块 ═══════════════════════ */

S.multiTier = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🏗️ 多层架构 =====', 'info');
    explain('将系统分为表示层/应用层/数据层，层间通过Client-Server模型通信', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">🏗️ 多层架构 — 请求穿越</div>
                <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:12px">
                    <div id="mt-pres" style="padding:10px;background:rgba(0,229,255,0.05);border:2px solid var(--blue);border-radius:8px;display:flex;align-items:center;gap:10px;transition:all 0.5s">
                        <div style="font-size:20px">🖥️</div>
                        <div><div style="font-size:11px;color:var(--blue);font-weight:bold">表示层 (Presentation)</div><div style="font-size:9px;color:var(--text-dim)">HTML/CSS/JS · React/Vue · 用户界面</div></div>
                    </div>
                    <div id="mt-pipe1" style="position:relative;height:22px;background:rgba(0,0,0,0.2);border-radius:3px;margin:0 30px">
                        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:8px;color:var(--text-muted)">HTTP API ↕</div>
                    </div>
                    <div id="mt-app" style="padding:10px;background:rgba(34,197,94,0.05);border:2px solid var(--green);border-radius:8px;display:flex;align-items:center;gap:10px;transition:all 0.5s">
                        <div style="font-size:20px">⚙️</div>
                        <div><div style="font-size:11px;color:var(--green);font-weight:bold">应用层 (Application/Business)</div><div style="font-size:9px;color:var(--text-dim)">业务逻辑 · 验证 · 计算 · 编排</div></div>
                    </div>
                    <div id="mt-pipe2" style="position:relative;height:22px;background:rgba(0,0,0,0.2);border-radius:3px;margin:0 30px">
                        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:8px;color:var(--text-muted)">SQL/ORM ↕</div>
                    </div>
                    <div id="mt-data" style="padding:10px;background:rgba(168,85,247,0.05);border:2px solid var(--purple);border-radius:8px;display:flex;align-items:center;gap:10px;transition:all 0.5s">
                        <div style="font-size:20px">🗄️</div>
                        <div><div style="font-size:11px;color:var(--purple);font-weight:bold">数据层 (Data/Persistence)</div><div style="font-size:9px;color:var(--text-dim)">数据库 · 缓存 · 文件存储</div></div>
                    </div>
                </div>
                <div id="mt-variant" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;display:none"></div>
                <div id="mt-status" style="padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">准备模拟请求流转...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 📥 用户请求到达表示层：点击"查看订单"按钮', 'info');
        codeHL([13, 14]);   // 表示层职责
        if ($('mt-pres')) $('mt-pres').style.boxShadow = '0 0 15px rgba(0,229,255,0.4)';
        if ($('mt-status')) $('mt-status').textContent = '📥 用户点击 → 表示层接收请求';
    }, 600);

    State.setTimeout(function() {
        explain('② ⬇️ 请求向下穿越：表示层 → 应用层（处理业务逻辑）', 'info');
        codeHL([17, 18]);   // 应用层职责：业务逻辑
        flyBall($('mt-pipe1'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '0.7s' });
        State.setTimeout(function() {
            if ($('mt-pres')) $('mt-pres').style.boxShadow = 'none';
            if ($('mt-app')) $('mt-app').style.boxShadow = '0 0 15px rgba(34,197,94,0.4)';
        }, 700);
        if ($('mt-status')) $('mt-status').textContent = '⬇️ 表示层 → 应用层: 验证权限、处理业务逻辑';
    }, 1800);

    State.setTimeout(function() {
        explain('③ ⬇️ 应用层 → 数据层（查询数据库）', 'info');
        codeHL([20, 21]);   // 数据层职责：存储持久化
        flyBall($('mt-pipe2'), { dir: 'l2r', label: 'SQL', color: 'var(--green)', dur: '0.7s' });
        State.setTimeout(function() {
            if ($('mt-app')) $('mt-app').style.boxShadow = 'none';
            if ($('mt-data')) $('mt-data').style.boxShadow = '0 0 15px rgba(168,85,247,0.4)';
        }, 700);
        if ($('mt-status')) $('mt-status').textContent = '⬇️ 应用层 → 数据层: SELECT * FROM orders WHERE user_id=1';
    }, 3200);

    State.setTimeout(function() {
        explain('④ ⬆️ 数据逐层返回：数据层 → 应用层 → 表示层 → 用户看到订单列表', 'info');
        codeHL([9, 10]);   // 两条约束：相邻层通信 + 不跳层
        flyBall($('mt-pipe2'), { dir: 'r2l', label: 'DATA', color: 'var(--purple)', dur: '0.6s' });
        State.setTimeout(function() {
            if ($('mt-data')) $('mt-data').style.boxShadow = 'none';
            if ($('mt-app')) $('mt-app').style.boxShadow = '0 0 15px rgba(34,197,94,0.4)';
            flyBall($('mt-pipe1'), { dir: 'r2l', label: 'JSON', color: 'var(--green)', dur: '0.6s' });
            State.setTimeout(function() {
                if ($('mt-app')) $('mt-app').style.boxShadow = 'none';
                if ($('mt-pres')) $('mt-pres').style.boxShadow = '0 0 15px rgba(0,229,255,0.4)';
            }, 600);
        }, 600);
        if ($('mt-status')) $('mt-status').textContent = '⬆️ 数据逐层返回: DB → 应用层(格式化) → 表示层(渲染UI)';
    }, 5000);

    State.setTimeout(function() {
        explain('⑤ 架构变体：二层/三层/四层各有应用场景', 'warn');
        codeHL([24, 26]);   // 变体：一/二/三/四层
        if ($('mt-variant')) {
            $('mt-variant').style.display = 'block';
            $('mt-variant').innerHTML = `
                <div style="font-size:11px;color:var(--yellow);font-weight:bold;margin-bottom:6px">📊 架构变体对比</div>
                <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:9px">
                    <div style="padding:6px;background:rgba(0,229,255,0.05);border:1px solid var(--blue);border-radius:4px;text-align:center">
                        <div style="color:var(--blue);font-weight:bold;margin-bottom:2px">二层架构</div>
                        <div style="color:var(--text-dim)">客户端 ↔ 数据库<br>简单桌面应用</div>
                    </div>
                    <div style="padding:6px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:4px;text-align:center">
                        <div style="color:var(--green);font-weight:bold;margin-bottom:2px">三层架构</div>
                        <div style="color:var(--text-dim)">UI ↔ 业务 ↔ DB<br>典型Web应用</div>
                    </div>
                    <div style="padding:6px;background:rgba(168,85,247,0.05);border:1px solid var(--purple);border-radius:4px;text-align:center">
                        <div style="color:var(--purple);font-weight:bold;margin-bottom:2px">四层架构</div>
                        <div style="color:var(--text-dim)">UI↔API↔业务↔DB<br>微服务前端</div>
                    </div>
                </div>`;
        }
    }, 7200);

    State.setTimeout(function() {
        explain('✅ 多层架构：关注点分离 + 独立部署 + 独立扩展 + 技术栈自由选择', 'success');
        codeHL([1, 2]);   // 总览：多层定义
        State.setRunning('patterns', false);
    }, 9200);
};

S.microservices = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 🧩 微服务架构 =====', 'info');
    explain('将单体应用拆分为松耦合、独立部署的小服务，每个服务拥有独立数据库', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">🧩 单体 → 微服务拆分</div>
                <div id="ms-mono" style="padding:12px;background:rgba(239,68,68,0.05);border:2px solid var(--red);border-radius:10px;text-align:center;margin-bottom:10px;transition:all 0.8s">
                    <div style="font-size:14px;color:var(--red);font-weight:bold;margin-bottom:6px">🧱 单体应用</div>
                    <div style="display:flex;justify-content:center;gap:8px;font-size:9px">
                        <span style="padding:4px 8px;background:rgba(255,255,255,0.05);border-radius:4px">👤 用户模块</span>
                        <span style="padding:4px 8px;background:rgba(255,255,255,0.05);border-radius:4px">📦 商品模块</span>
                        <span style="padding:4px 8px;background:rgba(255,255,255,0.05);border-radius:4px">🛒 订单模块</span>
                    </div>
                    <div style="font-size:9px;color:var(--text-muted);margin-top:4px">共享数据库 · 一起部署 · 一起扩缩</div>
                </div>
                <div id="ms-services" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;opacity:0;transition:all 0.8s">
                    <div id="ms-user" style="padding:10px;background:rgba(0,229,255,0.05);border:2px solid var(--blue);border-radius:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">👤</div><div style="font-size:10px;color:var(--blue);font-weight:bold">用户服务</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">独立DB: PostgreSQL</div>
                        <div id="ms-user-status" style="margin-top:4px;font-size:8px;color:var(--green)">● 运行中</div>
                    </div>
                    <div id="ms-product" style="padding:10px;background:rgba(34,197,94,0.05);border:2px solid var(--green);border-radius:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">📦</div><div style="font-size:10px;color:var(--green);font-weight:bold">商品服务</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">独立DB: MongoDB</div>
                        <div id="ms-prod-status" style="margin-top:4px;font-size:8px;color:var(--green)">● 运行中</div>
                    </div>
                    <div id="ms-order" style="padding:10px;background:rgba(168,85,247,0.05);border:2px solid var(--purple);border-radius:8px;text-align:center;transition:all 0.4s">
                        <div style="font-size:18px">🛒</div><div style="font-size:10px;color:var(--purple);font-weight:bold">订单服务</div>
                        <div style="font-size:8px;color:var(--text-muted);margin-top:2px">独立DB: MySQL</div>
                        <div id="ms-ord-status" style="margin-top:4px;font-size:8px;color:var(--green)">● 运行中</div>
                    </div>
                </div>
                <div id="ms-comm" style="display:none;margin-top:8px">
                    <div id="ms-api-pipe" style="position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:4px">
                        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:8px;color:var(--text-muted)">REST / gRPC API 通信</div>
                    </div>
                </div>
                <div id="ms-status" style="margin-top:8px;padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">准备拆分单体...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 🧱 当前状态：单体应用——所有模块在一个代码库、共享一个数据库', 'info');
        codeHL([4, 5]);   // 动机：单体痛点
        if ($('ms-mono')) $('ms-mono').style.boxShadow = '0 0 15px rgba(239,68,68,0.3)';
        if ($('ms-status')) $('ms-status').textContent = '🧱 单体应用: 紧耦合 · 一起部署 · 无法独立扩展';
    }, 600);

    State.setTimeout(function() {
        explain('② ✂️ 开始拆分！将单体拆为3个独立的微服务，各有独立数据库', 'warn');
        codeHL([14, 15]);   // 最佳实践①：单一职责拆分
        if ($('ms-mono')) { $('ms-mono').style.opacity = '0.2'; $('ms-mono').style.height = '0px'; $('ms-mono').style.padding = '0'; $('ms-mono').style.overflow = 'hidden'; $('ms-mono').style.borderWidth = '0'; }
        if ($('ms-services')) $('ms-services').style.opacity = '1';
        if ($('ms-status')) $('ms-status').textContent = '✂️ 拆分完成! 3个独立服务，各有独立数据库';
    }, 2500);

    State.setTimeout(function() {
        explain('③ 🔗 服务间通过 API 通信（REST/gRPC），不共享数据库', 'info');
        codeHL([25, 26]);   // 服务间通信：API
        if ($('ms-comm')) $('ms-comm').style.display = 'block';
        flyBall($('ms-api-pipe'), { dir: 'l2r', label: 'API', color: 'var(--blue)', dur: '0.8s' });
        State.setTimeout(function() {
            flyBall($('ms-api-pipe'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '0.8s' });
        }, 800);
        if ($('ms-status')) $('ms-status').textContent = '🔗 订单服务调用用户服务: GET /users/1 → 获取用户信息';
    }, 4500);

    State.setTimeout(function() {
        explain('④ 💥 故障隔离演示：商品服务崩溃，其他服务不受影响！', 'error');
        codeHL(12);   // 核心优势：故障隔离
        if ($('ms-product')) { $('ms-product').style.borderColor = 'var(--red)'; $('ms-product').style.background = 'rgba(239,68,68,0.1)'; $('ms-product').style.opacity = '0.5'; }
        if ($('ms-prod-status')) { $('ms-prod-status').textContent = '● 已宕机'; $('ms-prod-status').style.color = 'var(--red)'; }
        if ($('ms-user-status')) $('ms-user-status').textContent = '● 正常运行 ✓';
        if ($('ms-ord-status')) $('ms-ord-status').textContent = '● 正常运行 ✓';
        if ($('ms-status')) $('ms-status').innerHTML = '💥 商品服务宕机 → 用户服务和订单服务 <span style="color:var(--green)">不受影响</span>';
    }, 6500);

    State.setTimeout(function() {
        explain('⑤ 🔄 独立扩展：订单服务流量大→只扩展订单服务（3个实例），无需扩展全部', 'info');
        codeHL([10, 11]);   // 性能扩展 + 组织扩展
        if ($('ms-product')) { $('ms-product').style.borderColor = 'var(--green)'; $('ms-product').style.background = 'rgba(34,197,94,0.05)'; $('ms-product').style.opacity = '1'; }
        if ($('ms-prod-status')) { $('ms-prod-status').textContent = '● 已恢复'; $('ms-prod-status').style.color = 'var(--green)'; }
        if ($('ms-status')) $('ms-status').textContent = '🔄 独立扩展：订单服务 x1 → x3 实例，其他服务不变';
    }, 8500);

    State.setTimeout(function() {
        explain('✅ 微服务核心：独立部署 + 独立数据库 + 故障隔离 + 按需扩展 + 技术栈自由', 'success');
        codeHL([19, 21]);   // 最佳实践②：每服务独立数据库
        State.setRunning('patterns', false);
    }, 10500);
};

S.eventDriven = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== ⚡ 事件驱动架构 =====', 'info');
    explain('基于不可变事件的异步通信，消除服务间直接依赖', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">⚡ 事件驱动架构 — 银行交易场景</div>
                <div style="display:flex;align-items:center;gap:6px;font-size:10px;margin-bottom:10px">
                    <div id="ed-producer" style="text-align:center;min-width:60px;padding:8px;background:rgba(0,229,255,0.08);border:2px solid var(--blue);border-radius:8px;transition:all 0.4s">
                        <div style="font-size:18px">🏦</div><div style="color:var(--blue);font-size:10px">交易服务</div>
                        <div style="font-size:8px;color:var(--text-muted)">事件生产者</div>
                    </div>
                    <div id="ed-pipe-in" style="flex:1;position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:4px;min-width:35px"></div>
                    <div id="ed-broker" style="text-align:center;min-width:70px;padding:8px;background:rgba(234,179,8,0.08);border:2px solid var(--yellow);border-radius:10px;transition:all 0.4s">
                        <div style="font-size:18px">📬</div><div style="color:var(--yellow);font-weight:bold;font-size:10px">事件通道</div>
                        <div style="font-size:8px;color:var(--text-muted)">Message Broker</div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:4px;flex:1">
                        <div style="display:flex;align-items:center;gap:4px">
                            <div id="ed-pipe-c0" style="flex:1;position:relative;height:16px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                            <div id="ed-c0" style="padding:4px 8px;background:rgba(34,197,94,0.05);border:1px solid var(--green);border-radius:5px;font-size:9px;color:var(--green);transition:all 0.4s">📧 通知服务</div>
                        </div>
                        <div style="display:flex;align-items:center;gap:4px">
                            <div id="ed-pipe-c1" style="flex:1;position:relative;height:16px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                            <div id="ed-c1" style="padding:4px 8px;background:rgba(239,68,68,0.05);border:1px solid var(--red);border-radius:5px;font-size:9px;color:var(--red);transition:all 0.4s">🛡️ 欺诈检测</div>
                        </div>
                        <div style="display:flex;align-items:center;gap:4px">
                            <div id="ed-pipe-c2" style="flex:1;position:relative;height:16px;background:rgba(0,0,0,0.3);border-radius:3px"></div>
                            <div id="ed-c2" style="padding:4px 8px;background:rgba(168,85,247,0.05);border:1px solid var(--purple);border-radius:5px;font-size:9px;color:var(--purple);transition:all 0.4s">📊 分析服务</div>
                        </div>
                    </div>
                </div>
                <div id="ed-decouple" style="background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;display:none"></div>
                <div id="ed-status" style="margin-top:8px;padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">准备发布交易事件...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① 🏦 银行交易发生：用户转账$500 → 交易服务发布事件', 'info');
        codeHL([11, 12]);   // 生产者发布事件
        if ($('ed-producer')) $('ed-producer').style.boxShadow = '0 0 15px rgba(0,229,255,0.4)';
        flyBall($('ed-pipe-in'), { dir: 'l2r', label: 'EVT', color: 'var(--blue)', dur: '0.7s' });
        if ($('ed-status')) $('ed-status').textContent = '🏦 发布事件: TransferCompleted {from:Alice, to:Bob, amount:$500}';
    }, 600);

    State.setTimeout(function() {
        explain('② 📬 事件广播：Message Broker 将事件分发给所有订阅者', 'info');
        codeHL([8, 14]);   // 三大组件 + 多消费者订阅
        if ($('ed-broker')) $('ed-broker').style.boxShadow = '0 0 15px rgba(234,179,8,0.5)';
        flyBall($('ed-pipe-c0'), { dir: 'l2r', label: '📧', color: 'var(--green)', dur: '0.6s' });
        flyBall($('ed-pipe-c1'), { dir: 'l2r', label: '🛡️', color: 'var(--red)', dur: '0.7s' });
        flyBall($('ed-pipe-c2'), { dir: 'l2r', label: '📊', color: 'var(--purple)', dur: '0.8s' });
        if ($('ed-status')) $('ed-status').textContent = '📬 广播: 事件同时分发给3个消费者';
    }, 2000);

    State.setTimeout(function() {
        explain('③ 📧 通知服务：发送转账成功邮件给Alice和Bob', 'info');
        codeHL(15);   // 订阅者：通知服务
        if ($('ed-c0')) $('ed-c0').style.boxShadow = '0 0 10px rgba(34,197,94,0.4)';
        if ($('ed-status')) $('ed-status').textContent = '📧 通知服务 → 发送邮件: "您的$500转账已完成"';
    }, 3500);

    State.setTimeout(function() {
        explain('④ 🛡️ 欺诈检测：分析交易模式，判断是否异常', 'warn');
        codeHL([16, 26]);   // 订阅者：欺诈检测 + 实时分析事件流
        if ($('ed-c1')) $('ed-c1').style.boxShadow = '0 0 10px rgba(239,68,68,0.4)';
        if ($('ed-status')) $('ed-status').textContent = '🛡️ 欺诈检测 → 分析交易模式 → 正常交易 ✓';
    }, 4800);

    State.setTimeout(function() {
        explain('⑤ 📊 分析服务：更新用户行为画像和交易统计报表', 'info');
        codeHL(17);   // 订阅者：统计分析
        if ($('ed-c2')) $('ed-c2').style.boxShadow = '0 0 10px rgba(168,85,247,0.4)';
        if ($('ed-status')) $('ed-status').textContent = '📊 分析服务 → 更新: Alice月支出+$500, 活跃度+1';
    }, 6000);

    State.setTimeout(function() {
        explain('⑥ 🔌 解耦优势：新增"合规审计服务"，无需修改交易服务或其他消费者！', 'warn');
        codeHL([20, 21]);   // 解耦威力：新增服务零修改
        if ($('ed-decouple')) {
            $('ed-decouple').style.display = 'block';
            $('ed-decouple').innerHTML = `
                <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:6px">🔌 解耦 — 新增服务零影响</div>
                <div style="display:flex;align-items:center;gap:8px;font-size:9px">
                    <div style="padding:6px 10px;background:rgba(234,179,8,0.08);border:1px solid var(--yellow);border-radius:6px;text-align:center">
                        <div style="font-size:14px">📬</div><div style="color:var(--yellow)">事件通道</div>
                    </div>
                    <div style="color:var(--text-muted)">→ 订阅 →</div>
                    <div style="padding:6px 10px;background:rgba(0,229,255,0.08);border:2px dashed var(--blue);border-radius:6px;text-align:center">
                        <div style="font-size:14px">📋</div><div style="color:var(--blue)">🆕 合规审计服务</div>
                        <div style="font-size:8px;color:var(--text-muted)">只需订阅事件即可</div>
                    </div>
                </div>
                <div style="margin-top:4px;font-size:9px;color:var(--green)">✅ 无需修改任何现有服务的代码</div>`;
        }
    }, 7500);

    State.setTimeout(function() {
        explain('✅ 事件驱动核心：发布-订阅解耦 + 异步处理 + 易扩展(新增订阅者零修改)', 'success');
        codeHL([23, 25]);   // 收益总览
        State.setRunning('patterns', false);
    }, 9500);
};

S.cqrsEventSourcing = function() {
    const { $, explain, State, flyBall } = Utils;

    explain('===== 📖 CQRS与事件溯源 =====', 'info');
    explain('CQRS分离读写路径，Event Sourcing以不可变事件日志代替直接修改状态', 'info');

    if ($('dynamic-visual')) {
        $('dynamic-visual').innerHTML = `
            <div style="padding:12px;width:100%">
                <div style="text-align:center;font-size:13px;color:var(--blue);margin-bottom:12px;font-weight:bold">📖 CQRS + Event Sourcing</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
                    <div id="cqrs-write" style="background:rgba(239,68,68,0.05);border:2px solid var(--red);border-radius:8px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--red);font-weight:bold;margin-bottom:6px;text-align:center">✏️ 写路径 (Command Side)</div>
                        <div style="display:flex;flex-direction:column;gap:4px;font-size:9px">
                            <div id="cqrs-cmd" style="padding:4px 6px;background:rgba(0,0,0,0.3);border-radius:4px;color:var(--text-dim);transition:all 0.3s">📝 命令: PlaceOrder</div>
                            <div style="text-align:center;color:var(--text-muted)">↓ 验证 ↓</div>
                            <div id="cqrs-evt" style="padding:4px 6px;background:rgba(0,0,0,0.3);border-radius:4px;color:var(--text-dim);transition:all 0.3s">📋 事件: OrderPlaced</div>
                            <div style="text-align:center;color:var(--text-muted)">↓ 追加 ↓</div>
                            <div id="cqrs-store" style="padding:6px;background:rgba(234,179,8,0.08);border:1px solid var(--yellow);border-radius:4px;text-align:center">
                                <div style="color:var(--yellow);font-weight:bold;font-size:10px">📚 事件存储</div>
                                <div id="cqrs-events-list" style="font-family:var(--mono);font-size:8px;color:var(--text-muted);line-height:1.4;margin-top:2px">空 (只追加，不可修改)</div>
                            </div>
                        </div>
                    </div>
                    <div id="cqrs-read" style="background:rgba(34,197,94,0.05);border:2px solid var(--green);border-radius:8px;padding:10px;transition:all 0.5s">
                        <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:6px;text-align:center">📖 读路径 (Query Side)</div>
                        <div style="display:flex;flex-direction:column;gap:4px;font-size:9px">
                            <div id="cqrs-mv" style="padding:6px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:4px;text-align:center;transition:all 0.3s">
                                <div style="color:var(--text-dim);font-weight:bold">📊 物化视图</div>
                                <div id="cqrs-mv-data" style="font-family:var(--mono);font-size:8px;color:var(--text-muted);line-height:1.4;margin-top:2px">等待数据同步...</div>
                            </div>
                            <div style="text-align:center;color:var(--text-muted)">↑ 投影 ↑</div>
                            <div id="cqrs-readdb" style="padding:4px 6px;background:rgba(0,229,255,0.08);border:1px solid var(--blue);border-radius:4px;text-align:center;color:var(--blue);transition:all 0.3s">
                                <div style="font-weight:bold;font-size:10px">🗄️ 读优化数据库</div>
                                <div style="font-size:8px;color:var(--text-muted)">反范式化 · 预计算</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="cqrs-sync-pipe" style="position:relative;height:24px;background:rgba(0,0,0,0.3);border-radius:4px;margin-bottom:8px">
                    <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:8px;color:var(--text-muted)">事件同步 (异步投影)</div>
                </div>
                <div id="cqrs-status" style="padding:6px;background:rgba(0,0,0,0.2);border-radius:4px;font-size:10px;color:var(--text-dim);text-align:center">准备演示写入流程...</div>
            </div>`;
    }

    State.setTimeout(function() {
        explain('① ✏️ 写入命令：用户下单 → PlaceOrder {userId:1, item:"Book", qty:2}', 'info');
        codeHL([19, 20]);   // 写侧 handleCommand + 验证
        if ($('cqrs-cmd')) { $('cqrs-cmd').style.borderLeft = '3px solid var(--red)'; $('cqrs-cmd').style.color = 'var(--red)'; }
        if ($('cqrs-write')) $('cqrs-write').style.boxShadow = '0 0 12px rgba(239,68,68,0.3)';
        if ($('cqrs-status')) $('cqrs-status').textContent = '✏️ 接收命令: PlaceOrder → 验证库存、权限...';
    }, 600);

    State.setTimeout(function() {
        explain('② 📋 生成事件：验证通过 → 产生不可变事件 OrderPlaced', 'info');
        codeHL([21, 22]);   // 生成事件 + 只追加
        if ($('cqrs-evt')) { $('cqrs-evt').style.borderLeft = '3px solid var(--yellow)'; $('cqrs-evt').style.color = 'var(--yellow)'; }
        if ($('cqrs-status')) $('cqrs-status').textContent = '📋 命令验证通过 → 生成事件: OrderPlaced';
    }, 2000);

    State.setTimeout(function() {
        explain('③ 📚 事件追加：事件以"只追加"方式写入事件存储（永不修改/删除）', 'warn');
        codeHL([5, 6]);   // append-only 只追加
        if ($('cqrs-store')) $('cqrs-store').style.boxShadow = '0 0 10px rgba(234,179,8,0.4)';
        if ($('cqrs-events-list')) {
            $('cqrs-events-list').innerHTML = '#1 OrderPlaced {user:1,item:"Book",qty:2}<br>#2 PaymentReceived {order:1,amount:$30}';
        }
        if ($('cqrs-status')) $('cqrs-status').textContent = '📚 事件追加到事件存储 — 只追加，永不修改（完整审计轨迹）';
    }, 3500);

    State.setTimeout(function() {
        explain('④ 🔄 事件投影：事件异步同步到读侧，更新物化视图', 'info');
        codeHL([25, 26]);   // 读侧订阅 + 投影到物化视图
        flyBall($('cqrs-sync-pipe'), { dir: 'l2r', label: 'SYNC', color: 'var(--yellow)', dur: '0.8s' });
        if ($('cqrs-read')) $('cqrs-read').style.boxShadow = '0 0 12px rgba(34,197,94,0.3)';
        State.setTimeout(function() {
            if ($('cqrs-mv-data')) {
                $('cqrs-mv-data').innerHTML = '订单#1: Alice, Book x 2, $30, 已支付 ✓';
            }
            if ($('cqrs-mv')) $('cqrs-mv').style.borderColor = 'var(--green)';
        }, 800);
        if ($('cqrs-status')) $('cqrs-status').textContent = '🔄 事件投影: 事件存储 → 物化视图(读优化)';
    }, 5200);

    State.setTimeout(function() {
        explain('⑤ 📖 读取查询：从物化视图直接读取，预计算结果，极快响应', 'info');
        codeHL(27);   // query 读请求只走服务B
        if ($('cqrs-readdb')) $('cqrs-readdb').style.boxShadow = '0 0 10px rgba(0,229,255,0.4)';
        flyBall($('cqrs-sync-pipe'), { dir: 'r2l', label: 'QUERY', color: 'var(--green)', dur: '0.6s' });
        if ($('cqrs-status')) $('cqrs-status').textContent = '📖 查询: SELECT * FROM order_view → 预计算结果，毫秒级响应';
    }, 7000);

    State.setTimeout(function() {
        explain('⑥ 🕰️ 事件溯源优势：任意时刻状态可通过重放事件链完全重建', 'warn');
        codeHL([10, 12]);   // 重放事件链重建状态
        if ($('cqrs-events-list')) {
            $('cqrs-events-list').innerHTML = '#1 OrderPlaced {user:1,item:"Book"}<br>#2 PaymentReceived {amount:$30}<br>#3 OrderShipped {tracking:"SF001"}<br><span style="color:var(--green)">重放 #1→#2→#3 = 当前状态 ✓</span>';
        }
        if ($('cqrs-status')) $('cqrs-status').textContent = '🕰️ 时间旅行: 重放事件链 → 恢复任意历史状态';
    }, 8800);

    State.setTimeout(function() {
        explain('✅ CQRS+ES：读写分离(各自优化) + 事件溯源(完整审计) + 时间旅行(重建历史状态)', 'success');
        codeHL([29, 31]);   // CQRS 解决的两个问题
        State.setRunning('patterns', false);
    }, 10800);
};

})(window.Simulators || (window.Simulators = {}));
