/**
 * 模块四 · 数据库与模型 —— 主面板模拟器
 *
 * 对应章节：第 4 章（database/sql 连接池 / struct 模型 / DBModel+context 超时 /
 *   ExecContext+LastInsertId 插入 / handler 串联下单链路）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染「结构化真实动画」。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout（严禁裸 setTimeout）
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步用 codeHL(行号) 点亮 codes/code-4-database.js 中对应代码行（行号已逐行核对，不越界）
 *   - 结尾必须 explain('✓...', 'success') + State.setRunning(mod, false)
 *   - flyBall 仅在「值真的从 A 传到 B」时点缀（连接握手 / SQL 下发 / 主键回传）
 *
 * 内容来源（铁律：只能来自字幕）：04/002-003、04/011+013、04/014、04/015-016、04/019-022。
 */

// 公共助手 spd / viz / setMetrics / codeHL 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M4-01 创建数据库与连接 ====================
Simulators.dbConnect = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 创建数据库与连接 =====', 'info');
    explain('用 database/sql 配合 MySQL/MariaDB 驱动连接数据库；sql.Open 只准备连接池，Ping 才真正连。', 'info');
    explain('连接池在应用启动时建一次、全程复用，退出时 defer 关闭释放资源。', 'info');
    setMetrics('0', '-', '连接池');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:14px">🗄️ database/sql 连接池：Open → 配置 → Ping</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <div id="dc-app" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">🖥️</div>
                    <div style="font-size:12px;color:var(--text)">Go 应用</div>
                    <div id="dc-pool" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">pool ?</div>
                </div>
                <div id="dc-pipe" class="viz-stage" style="flex:1;max-width:130px;height:46px;position:relative"></div>
                <div id="dc-db" style="flex:1;text-align:center;border:1px solid var(--border);border-radius:8px;padding:12px 6px;transition:all .3s">
                    <div style="font-size:22px">🛢️</div>
                    <div style="font-size:12px;color:var(--text)">MariaDB</div>
                    <div id="dc-db-st" style="margin-top:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted)">widgets</div>
                </div>
            </div>
            <div id="dc-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备连接数据库...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 空导入 mysql 驱动（_ "...go-sql-driver/mysql"）：只为把驱动注册进 database/sql。', 'info');
        codeHL([5, 9]);
        if ($('dc-status')) $('dc-status').textContent = '空导入注册 MySQL/MariaDB 驱动';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② sql.Open("mysql", dsn) 只是「准备」连接池，此刻并未真正连上数据库。', 'info');
        codeHL([13, 15, 16, 17]);
        if ($('dc-app')) { $('dc-app').style.borderColor = 'var(--blue)'; $('dc-app').style.background = 'rgba(0,229,255,.06)'; }
        if ($('dc-pool')) { $('dc-pool').textContent = 'pool(未连)'; $('dc-pool').style.color = 'var(--yellow)'; }
        if ($('dc-status')) $('dc-status').textContent = 'sql.Open → *sql.DB（连接池对象）';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 配置连接池：最大打开 10、空闲 5、连接最长存活 5 分钟，避免连接耗尽或长期占用。', 'info');
        codeHL([21, 22, 23]);
        if ($('dc-pool')) { $('dc-pool').textContent = 'max10 / idle5'; }
        if ($('dc-status')) $('dc-status').textContent = 'SetMaxOpenConns / SetMaxIdleConns / SetConnMaxLifetime';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ db.Ping() 才真正向数据库发起一次连接，验证 DSN、网络、账号是否可用。', 'info');
        codeHL([26, 27, 28]);
        flyBall($('dc-pipe'), { dir: 'l2r', label: 'Ping', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        if ($('dc-db')) { $('dc-db').style.borderColor = 'var(--green)'; $('dc-db').style.background = 'rgba(34,197,94,.06)'; }
        flyBall($('dc-pipe'), { dir: 'r2l', label: 'pong', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('dc-pool')) { $('dc-pool').textContent = 'pool ✓'; $('dc-pool').style.color = 'var(--green)'; }
        if ($('dc-status')) $('dc-status').textContent = 'Ping 成功 → 连接可用';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ main 里用 flag 读 DSN（给开发默认值），连不上就 log.Fatal，并 defer conn.Close()。', 'info');
        codeHL([40, 41, 42, 43, 46, 51]);
        if ($('dc-app')) { $('dc-app').style.borderColor = 'var(--green)'; }
        if ($('dc-status')) $('dc-status').textContent = 'flag DSN → OpenDB → defer Close';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('✓ 连接池只建一次、全程复用，Ping 验证可用、defer 兜底关闭，这是后端持久化的根基。', 'success');
        if ($('dc-status')) $('dc-status').textContent = '✓ 数据库连接就绪';
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M4-02 数据模型 models ====================
Simulators.models = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 数据模型 models =====', 'info');
    explain('为 widgets / orders / transactions / customers 四张表各建一个 struct，字段一一映射。', 'info');
    explain('再用 DBModel 包住连接池、Models 聚合各模型，交给 application 持有。', 'info');
    setMetrics('0', '4 表', 'struct');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🧱 数据库表 ↔ Go struct 一一映射</div>
            <div style="display:flex;flex-direction:column;gap:7px;max-width:440px;margin:0 auto">
                <div id="md-m0" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>widgets 表</span><span id="md-s0" style="color:var(--text-muted)">type Widget struct</span></div>
                <div id="md-m1" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>orders 表</span><span id="md-s1" style="color:var(--text-muted)">type Order struct</span></div>
                <div id="md-m2" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>transactions 表</span><span id="md-s2" style="color:var(--text-muted)">type Transaction struct</span></div>
                <div id="md-m3" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>customers 表</span><span id="md-s3" style="color:var(--text-muted)">type Customer struct</span></div>
                <div id="md-m4" style="border:1px solid var(--border);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px;display:flex;justify-content:space-between;transition:all .3s"><span>连接池包装</span><span id="md-s4" style="color:var(--text-muted)">DBModel / Models</span></div>
            </div>
            <div id="md-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备定义数据模型...</div>
        </div>
    `);

    const lit = (id, sid, color, txt) => {
        if ($(id)) { $(id).style.borderColor = color; $(id).style.background = 'rgba(0,229,255,.06)'; }
        if ($(sid)) { $(sid).style.color = color; if (txt) $(sid).textContent = txt; }
    };

    State.setTimeout(() => {
        explain('① 四张表由 soda 迁移创建；models 包里每张表对应一个 struct。', 'info');
        codeHL([8, 9, 10, 11, 12]);
        if ($('md-status')) $('md-status').textContent = '迁移建表：widgets / orders / transactions / customers';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② Widget：字段含 Price（以「分」为单位，用 int 避免浮点误差），json tag 控制序列化。', 'info');
        codeHL([15, 16, 20, 24]);
        lit('md-m0', 'md-s0', 'var(--green)');
        if ($('md-status')) $('md-status').textContent = 'Widget.Price int（单位：分）';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ Order：靠 WidgetID / TransactionID / CustomerID 三个外键把商品、交易、客户串起来。', 'info');
        codeHL([27, 29, 30, 31]);
        lit('md-m1', 'md-s1', 'var(--green)');
        if ($('md-status')) $('md-status').textContent = 'Order 持三个关联 ID';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ Transaction：记录金额、货币、卡后四位、银行返回码与交易状态，状态随生命周期变化。', 'info');
        codeHL([40, 42, 44, 45, 46]);
        lit('md-m2', 'md-s2', 'var(--green)');
        if ($('md-status')) $('md-status').textContent = 'Transaction：last_four / bank_return_code / status';
        setMetrics('4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ Customer：只存姓名与邮箱，绝不存储敏感卡号（卡号只在 Stripe 那侧）。', 'warn');
        codeHL([52, 54, 55, 56]);
        lit('md-m3', 'md-s3', 'var(--green)');
        if ($('md-status')) $('md-status').textContent = 'Customer：仅 name + email（无卡号）';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ DBModel 包住 *sql.DB（查询方法都挂它上）；Models 聚合各模型交给 application 持有。', 'info');
        codeHL([62, 63, 67, 68]);
        lit('md-m4', 'md-s4', 'var(--blue)');
        if ($('md-status')) $('md-status').textContent = 'DBModel{DB} → Models{DB DBModel}';
        setMetrics('6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ 表与 struct 一一映射、DBModel 集中挂方法，用代码清晰表达数据库结构，后续 CRUD 全靠它。', 'success');
        if ($('md-status')) $('md-status').textContent = '✓ 数据模型定义完成';
        State.setRunning(mod, false);
    }, spd(6600));
};

// ==================== M4-03 CRUD 函数与 context 超时 ====================
Simulators.crudContext = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== CRUD 函数与 context 超时 =====', 'info');
    explain('查询方法挂在 DBModel 上，每次都用 context.WithTimeout 限定查询最长耗时（如 3 秒）。', 'info');
    explain('QueryRowContext 带着 ctx 执行；超时未返回则自动取消，避免慢查询拖垮服务。', 'info');
    setMetrics('0', '3s', 'context');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">⏱️ 带超时的查询：ctx → QueryRowContext → Scan</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;text-align:center;font-size:12px">
                <div id="cc-app" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🖥️<br>GetWidget(id)</div>
                <div id="cc-pipe" class="viz-stage" style="flex:0.8;height:30px;position:relative"></div>
                <div id="cc-db" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🛢️<br>widgets</div>
            </div>
            <div style="display:flex;justify-content:center;margin-top:10px">
                <div style="width:70%;height:10px;background:rgba(0,0,0,.3);border-radius:5px;overflow:hidden"><div id="cc-bar" style="height:100%;width:0;background:var(--blue);transition:width .4s"></div></div>
            </div>
            <div style="text-align:center;font-family:var(--mono);font-size:11px;color:var(--text-muted);margin-top:4px">ctx 超时计时 <b id="cc-clock" style="color:var(--yellow)">0.0s</b> / 3.0s</div>
            <div id="cc-widget" style="max-width:300px;margin:10px auto 0;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(0,229,255,.12);color:var(--blue);text-align:center;padding:5px;font-size:12px">Widget（Scan 结果）</div>
                <div id="cc-rows" style="font-family:var(--mono);font-size:12px"></div>
            </div>
            <div id="cc-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备执行查询...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 查询方法挂在 *DBModel 上：func (m *DBModel) GetWidget(id int) (Widget, error)。', 'info');
        codeHL(9);
        if ($('cc-app')) { $('cc-app').style.borderColor = 'var(--blue)'; $('cc-app').style.background = 'rgba(0,229,255,.06)'; }
        if ($('cc-status')) $('cc-status').textContent = '方法挂在 DBModel 上';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② context.WithTimeout(Background, 3s) 创建带超时的 ctx，defer cancel() 兜底释放。', 'info');
        codeHL([11, 12]);
        if ($('cc-clock')) $('cc-clock').textContent = '0.0s';
        if ($('cc-bar')) $('cc-bar').style.width = '5%';
        if ($('cc-status')) $('cc-status').textContent = 'ctx, cancel := WithTimeout(..., 3s)';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 用反引号写多行 SQL，? 是 MySQL/MariaDB 的占位符（防 SQL 注入）。', 'info');
        codeHL([17, 18, 19, 23, 25]);
        if ($('cc-clock')) $('cc-clock').textContent = '0.6s';
        if ($('cc-bar')) $('cc-bar').style.width = '20%';
        if ($('cc-status')) $('cc-status').textContent = 'query := `select ... where id = ?`';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ QueryRowContext(ctx, query, id) 带着超时与参数执行，id 安全替换占位符 ?。', 'info');
        codeHL(28);
        flyBall($('cc-pipe'), { dir: 'l2r', label: 'SQL', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        if ($('cc-db')) { $('cc-db').style.borderColor = 'var(--purple)'; $('cc-db').style.background = 'rgba(168,85,247,.06)'; }
        if ($('cc-clock')) $('cc-clock').textContent = '1.2s';
        if ($('cc-bar')) $('cc-bar').style.width = '45%';
        if ($('cc-status')) $('cc-status').textContent = 'QueryRowContext(ctx, query, id)';
        setMetrics('4');
    }, spd(3700));

    const rows = [['ID', '1'], ['Name', 'Widget'], ['Price', '1000（分）'], ['Inventory', '10']];
    State.setTimeout(() => {
        explain('⑤ row.Scan(&widget.ID, &widget.Name, ...) 把这一行各列依次扫描进字段（必须传地址）。', 'info');
        codeHL([31, 32, 33, 34, 35, 40]);
        flyBall($('cc-pipe'), { dir: 'r2l', label: 'row', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('cc-rows')) {
            rows.forEach((r, i) => {
                State.setTimeout(() => {
                    if (!$('cc-rows')) return;
                    const e = document.createElement('div');
                    e.className = 'data-in';
                    e.style.cssText = 'display:flex;justify-content:space-between;padding:5px 12px;border-top:1px solid var(--border)';
                    e.innerHTML = '<span style="color:var(--text-muted)">&' + r[0] + '</span><span style="color:var(--green)">' + r[1] + '</span>';
                    $('cc-rows').appendChild(e);
                }, spd(160 * i));
            });
        }
        if ($('cc-clock')) $('cc-clock').textContent = '1.4s';
        if ($('cc-bar')) { $('cc-bar').style.width = '60%'; $('cc-bar').style.background = 'var(--green)'; }
        if ($('cc-status')) $('cc-status').textContent = 'Scan 各列 → 填进 widget 字段';
        setMetrics('5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 查询在超时前返回 → 检查 err 后 return widget, nil；若超时则 ctx 取消、返回错误。', 'success');
        codeHL([41, 42, 46]);
        if ($('cc-app')) { $('cc-app').style.borderColor = 'var(--green)'; }
        if ($('cc-status')) $('cc-status').textContent = '未超时 → return widget, nil';
        setMetrics('6');
    }, spd(6000));

    State.setTimeout(() => {
        explain('✓ 每次查询都带 context 超时，配合占位符 ? 防注入，构成可靠、安全的数据库访问层。', 'success');
        if ($('cc-status')) $('cc-status').textContent = '✓ 查询完成';
        State.setRunning(mod, false);
    }, spd(6900));
};

// ==================== M4-04 插入 transaction 与 order ====================
Simulators.insertTxnOrder = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 插入 transaction 与 order =====', 'info');
    explain('写操作用 ExecContext 执行 INSERT，再用 LastInsertId 取回数据库刚生成的自增主键。', 'info');
    explain('先插 transaction 拿 txnID，再把它填进 order，让订单关联到这笔交易。', 'info');
    setMetrics('0', '0', 'LastInsertId');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">📝 ExecContext 插入 → LastInsertId 回主键</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;text-align:center;font-size:12px">
                <div id="it-app" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🖥️<br>InsertX</div>
                <div id="it-pipe" class="viz-stage" style="flex:0.9;height:30px;position:relative"></div>
                <div id="it-db" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:8px 4px;transition:all .3s">🛢️<br>表（自增 ID）</div>
            </div>
            <div style="display:flex;gap:8px;margin-top:12px">
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(168,85,247,.12);color:var(--purple);text-align:center;padding:5px;font-size:12px">transactions</div>
                    <div id="it-txn" style="padding:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted);min-height:40px">id = ?</div>
                </div>
                <div style="flex:1;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                    <div style="background:rgba(0,229,255,.12);color:var(--blue);text-align:center;padding:5px;font-size:12px">orders</div>
                    <div id="it-order" style="padding:8px;font-family:var(--mono);font-size:11px;color:var(--text-muted);min-height:40px">transaction_id = ?</div>
                </div>
            </div>
            <div id="it-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备插入记录...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① InsertTransaction(txn) 同样先建带 3 秒超时的 context 保护写操作。', 'info');
        codeHL([9, 11, 12]);
        if ($('it-app')) { $('it-app').style.borderColor = 'var(--blue)'; $('it-app').style.background = 'rgba(0,229,255,.06)'; }
        if ($('it-status')) $('it-status').textContent = 'InsertTransaction：WithTimeout 3s';
        setMetrics('1', '1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 准备 INSERT 语句：7 个字段对应 7 个占位符 ?（金额/货币/卡后四位/返回码/状态/双时间）。', 'info');
        codeHL([15, 16, 17, 18, 19]);
        if ($('it-status')) $('it-status').textContent = 'insert into transactions (...) values (?,?,...)';
        setMetrics('2', '2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ ExecContext(ctx, stmt, 各字段...) 执行写入，按顺序填入占位符。', 'info');
        codeHL([22, 23, 24, 25, 26, 27, 28, 29]);
        flyBall($('it-pipe'), { dir: 'l2r', label: 'INSERT', color: 'var(--purple)', dur: '0.9s', top: '50%' });
        if ($('it-db')) { $('it-db').style.borderColor = 'var(--purple)'; $('it-db').style.background = 'rgba(168,85,247,.06)'; }
        if ($('it-txn')) { $('it-txn').innerHTML = 'amount=1000<br>last_four=4242<br>status_id=2'; $('it-txn').style.color = 'var(--text-dim)'; }
        if ($('it-status')) $('it-status').textContent = 'ExecContext 写入交易行';
        setMetrics('3', '3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ result.LastInsertId() 取回数据库刚生成的自增主键，int64 转 int 返回。', 'info');
        codeHL([36, 42]);
        flyBall($('it-pipe'), { dir: 'r2l', label: 'id=7', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('it-txn')) { $('it-txn').innerHTML = '<b style="color:var(--green)">id = 7 ✓</b><br>last_four=4242<br>status_id=2'; }
        if ($('it-status')) $('it-status').textContent = 'LastInsertId → txnID = 7';
        setMetrics('4', '4');
    }, spd(3700));

    State.setTimeout(() => {
        explain('⑤ InsertOrder(order)：订单 8 个字段，关键是把刚拿到的 transaction_id（=7）填进去。', 'info');
        codeHL([46, 51, 52, 53, 54, 55]);
        flyBall($('it-pipe'), { dir: 'l2r', label: 'INSERT', color: 'var(--blue)', dur: '0.9s', top: '50%' });
        if ($('it-order')) { $('it-order').innerHTML = 'widget_id=1<br><b style="color:var(--blue)">transaction_id=7</b><br>customer_id=3'; $('it-order').style.color = 'var(--text-dim)'; }
        if ($('it-status')) $('it-status').textContent = 'insert into orders (transaction_id=7, ...)';
        setMetrics('5', '5');
    }, spd(4700));

    State.setTimeout(() => {
        explain('⑥ 同样 ExecContext + LastInsertId 拿到 orderID，订单与交易就关联起来了。', 'info');
        codeHL([57, 71, 75]);
        flyBall($('it-pipe'), { dir: 'r2l', label: 'id=5', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('it-order')) { $('it-order').innerHTML = '<b style="color:var(--green)">id = 5 ✓</b><br>transaction_id=7<br>customer_id=3'; }
        if ($('it-status')) $('it-status').textContent = 'LastInsertId → orderID = 5';
        setMetrics('6', '6');
    }, spd(5700));

    State.setTimeout(() => {
        explain('✓ ExecContext 写入 + LastInsertId 回主键，先交易后订单、用 ID 串联，落库一笔完整销售。', 'success');
        if ($('it-status')) $('it-status').textContent = '✓ 交易与订单已落库';
        State.setRunning(mod, false);
    }, spd(6600));
};

// ==================== M4-05 保存 customer 并整合存库 ====================
Simulators.saveCustomer = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 保存 customer 并整合存库 =====', 'info');
    explain('PaymentSucceeded handler 在扣款成功后，把 customer → transaction → order 依次落库。', 'info');
    explain('顺序有讲究：先存客户拿 customerID，再存交易拿 txnID，最后用两个 ID 把订单串起来。', 'info');
    setMetrics('0', '3 步', '下单链路');

    viz(`
        <div style="padding:12px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🔗 一次支付的完整持久化链路</div>
            <div id="sc-form" style="text-align:center;font-family:var(--mono);font-size:11px;color:var(--text-dim);background:rgba(0,0,0,.3);border-radius:6px;padding:6px;margin-bottom:10px">表单+Stripe 回填：first_name / email / last_four / payment_intent / amount</div>
            <div style="display:flex;align-items:stretch;gap:6px;justify-content:center;font-size:12px;text-align:center">
                <div id="sc-c" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px 4px;transition:all .3s">①<br>SaveCustomer<br><span id="sc-c-id" style="font-family:var(--mono);font-size:10px;color:var(--text-muted)">id ?</span></div>
                <div id="sc-a0" style="align-self:center;color:var(--text-muted)">→</div>
                <div id="sc-t" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px 4px;transition:all .3s">②<br>SaveTransaction<br><span id="sc-t-id" style="font-family:var(--mono);font-size:10px;color:var(--text-muted)">id ?</span></div>
                <div id="sc-a1" style="align-self:center;color:var(--text-muted)">→</div>
                <div id="sc-o" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px 4px;transition:all .3s">③<br>SaveOrder<br><span id="sc-o-id" style="font-family:var(--mono);font-size:10px;color:var(--text-muted)">id ?</span></div>
            </div>
            <div id="sc-pipe" class="viz-stage" style="height:28px;position:relative;margin-top:8px"></div>
            <div id="sc-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备保存下单信息...</div>
        </div>
    `);

    const done = (id, sid, val) => {
        if ($(id)) { $(id).style.borderColor = 'var(--green)'; $(id).style.background = 'rgba(34,197,94,.06)'; }
        if ($(sid)) { $(sid).textContent = val; $(sid).style.color = 'var(--green)'; }
    };

    State.setTimeout(() => {
        explain('① handler 先 r.ParseForm()，再用 r.Form.Get 取出姓名、邮箱、卡后四位、支付意图、金额。', 'info');
        codeHL([13, 19, 20, 21, 22, 23, 24, 25]);
        if ($('sc-status')) $('sc-status').textContent = 'ParseForm → r.Form.Get(各字段)';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 先 SaveCustomer(firstName, lastName, email)：组装 Customer 并 InsertCustomer，拿回 customerID。', 'info');
        codeHL([28, 68, 69, 74, 78]);
        flyBall($('sc-pipe'), { dir: 'l2r', label: 'customer', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        done('sc-c', 'sc-c-id', 'id = 3 ✓');
        if ($('sc-status')) $('sc-status').textContent = 'SaveCustomer → customerID = 3';
        setMetrics('2');
    }, spd(1800));

    State.setTimeout(() => {
        explain('③ 再组装 Transaction（金额/货币/卡后四位/PaymentIntent/状态2=已清算）调 SaveTransaction 拿 txnID。', 'info');
        codeHL([35, 36, 39, 40, 42, 82, 83]);
        flyBall($('sc-pipe'), { dir: 'l2r', label: 'txn', color: 'var(--purple)', dur: '0.8s', top: '50%' });
        done('sc-t', 'sc-t-id', 'id = 7 ✓');
        if ($('sc-status')) $('sc-status').textContent = 'SaveTransaction → txnID = 7';
        setMetrics('3');
    }, spd(2900));

    State.setTimeout(() => {
        explain('④ 最后组装 Order，把 widgetID / txnID / customerID 三个 ID 串进去，调 SaveOrder。', 'info');
        codeHL([49, 50, 51, 52, 59, 87, 88]);
        flyBall($('sc-pipe'), { dir: 'l2r', label: 'order', color: 'var(--green)', dur: '0.8s', top: '50%' });
        done('sc-o', 'sc-o-id', 'id = 5 ✓');
        if ($('sc-status')) $('sc-status').textContent = 'SaveOrder（widget/txn/customer 三 ID 串联）';
        setMetrics('4');
    }, spd(4000));

    State.setTimeout(() => {
        explain('⑤ 三者独立成 SaveXxx 函数，便于将来追加「发通知邮件 / 写审计日志」；真实项目结尾应写 session 再 302。', 'info');
        codeHL([63, 66, 67]);
        if ($('sc-form')) { $('sc-form').style.borderColor = 'var(--green)'; }
        if ($('sc-status')) $('sc-status').textContent = '拆分 SaveCustomer/Transaction/Order，易扩展';
        setMetrics('5');
    }, spd(5100));

    State.setTimeout(() => {
        explain('✓ customer→transaction→order 顺序落库、用自增 ID 串联，一次支付的完整下单链路就持久化完成。', 'success');
        if ($('sc-status')) $('sc-status').textContent = '✓ 下单信息已完整保存';
        State.setRunning(mod, false);
    }, spd(6000));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
