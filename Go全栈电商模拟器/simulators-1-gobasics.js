/**
 * 模块一 · Go 语言基础（补充·初级）—— 主面板模拟器
 *
 * 对应章节：补充内容（本课默认会 Go 基础，此模块为初级铺垫，与正课区分）。
 * 每个函数接收 mod 参数（模块ID，用于释放运行锁），在 #dynamic-visual 内渲染动画。
 *
 * 约定：
 *   - 所有定时器使用 State.setTimeout / State.setInterval
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 每步用 codeHL(行号) 点亮 codes/code-1-gobasics.js 中对应代码行
 *   - 结尾必须 State.setRunning(mod, false)
 */

// 公共助手 spd / viz / setMetrics / codeHL / pendingSim 定义在 simulators-common.js（先加载）
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M1-01 变量、类型与零值 ====================
Simulators.goVarType = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 变量、类型与零值 =====', 'info');
    explain('Go 是静态类型语言：变量未赋值时取该类型的「零值」。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:14px">📦 变量在内存中的盒子</div>
            <div id="vt-row" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"></div>
            <div id="vt-status" style="margin-top:16px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备声明变量...</div>
        </div>
    `);

    const boxes = [
        { name: 'a', type: 'int', zero: '0', set: '42', color: 'var(--blue)' },
        { name: 's', type: 'string', zero: '""', set: '"widget"', color: 'var(--green)' },
        { name: 'ok', type: 'bool', zero: 'false', set: 'false', color: 'var(--yellow)' },
        { name: 'p', type: '*int', zero: 'nil', set: 'nil', color: 'var(--purple)' }
    ];
    if ($('vt-row')) {
        $('vt-row').innerHTML = boxes.map((b, i) => `
            <div id="vt-box-${i}" data-st="default" style="min-width:96px;text-align:center;border:1px solid var(--border);border-radius:8px;overflow:hidden;transition:all .3s">
                <div style="font-size:11px;background:rgba(0,0,0,.3);padding:3px;color:var(--text-muted)">${b.name} <span style="color:${b.color}">${b.type}</span></div>
                <div id="vt-val-${i}" style="font-family:var(--mono);font-size:16px;padding:12px 6px;color:var(--text-dim)">—</div>
            </div>`).join('');
    }

    // ① 声明取零值
    boxes.forEach((b, i) => {
        State.setTimeout(() => {
            explain(`声明 var ${b.name} ${b.type} → 自动取零值 ${b.zero}`, 'info');
            codeHL(6 + i);   // 代码第 6~9 行依次声明 a/s/ok/p
            if ($('vt-val-' + i)) { $('vt-val-' + i).textContent = b.zero; $('vt-val-' + i).style.color = b.color; }
            if ($('vt-box-' + i)) { $('vt-box-' + i).style.borderColor = b.color; $('vt-box-' + i).style.background = 'rgba(0,229,255,.08)'; }
            if ($('vt-status')) $('vt-status').textContent = `${b.name} = ${b.zero}（${b.type} 的零值）`;
            setMetrics(String(i + 1));
        }, spd(500 + i * 700));
    });

    // ② 短声明赋值
    State.setTimeout(() => {
        explain('用 := 短声明：b := 42 自动推断为 int，name := "widget" 推断为 string。', 'info');
        codeHL([11, 12]);
        if ($('vt-val-0')) { $('vt-val-0').textContent = '42'; }
        if ($('vt-val-1')) { $('vt-val-1').textContent = '"widget"'; }
        if ($('vt-status')) $('vt-status').textContent = ':= 短声明，编译器自动推断类型';
    }, spd(500 + boxes.length * 700 + 300));

    State.setTimeout(() => {
        explain('✓ 零值机制让变量「先有安全默认值」，避免未初始化的随机数据。', 'success');
        codeHL([14, 15]);
        if ($('vt-status')) $('vt-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(500 + boxes.length * 700 + 1400));
};

// ==================== M1-02 函数与多返回值 ====================
Simulators.goFunc = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 函数与多返回值 =====', 'info');
    explain('Go 函数可返回多个值，惯用 (结果, error) 模式。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="display:flex;align-items:center;justify-content:space-around;gap:10px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">调用</div>
                    <div id="fn-call" style="background:rgba(0,229,255,.15);border:1px solid var(--blue);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px">divide(10, 2)</div>
                </div>
                <div id="fn-pipe" class="viz-stage" style="flex:1;height:40px;position:relative"></div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">返回</div>
                    <div id="fn-ret" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;color:var(--text-dim)">(?, ?)</div>
                </div>
            </div>
            <div id="fn-status" style="margin-top:16px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备调用函数...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 调用 divide(10, 2)，进入函数体。', 'info');
        codeHL([8, 9]);
        if ($('fn-status')) $('fn-status').textContent = '进入 divide，检查除数';
        flyBall($('fn-pipe'), { dir: 'l2r', label: '10,2', color: 'var(--blue)', dur: '0.8s', top: '50%' });
        setMetrics('1');
    }, spd(600));

    State.setTimeout(() => {
        explain('② b != 0，跳过错误分支，执行正常返回。', 'info');
        codeHL([10, 11, 12]);
        if ($('fn-status')) $('fn-status').textContent = '除数非零 → 返回 (a/b, nil)';
        setMetrics('2');
    }, spd(1600));

    State.setTimeout(() => {
        explain('③ 函数返回 (5, nil)：第一个是结果，第二个是 error。', 'info');
        codeHL(13);
        if ($('fn-ret')) { $('fn-ret').textContent = '(5, nil)'; $('fn-ret').style.color = 'var(--green)'; $('fn-ret').style.borderColor = 'var(--green)'; }
        flyBall($('fn-pipe'), { dir: 'r2l', label: '5,nil', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('fn-status')) $('fn-status').textContent = '调用方收到 (5, nil)';
        setMetrics('3');
    }, spd(2600));

    State.setTimeout(() => {
        explain('④ 调用方 if err != nil 判定无错，使用结果 5。', 'info');
        codeHL([18, 19, 20, 21, 22]);
        if ($('fn-status')) $('fn-status').textContent = '✓ err == nil，结果可用';
    }, spd(3600));

    State.setTimeout(() => {
        explain('✓ 多返回值让「数据 + 错误」一并返回，是 Go 错误处理的根基。', 'success');
        State.setRunning(mod, false);
    }, spd(4400));
};

// ==================== M1-03 结构体 struct ====================
Simulators.goStruct = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 结构体 struct =====', 'info');
    explain('struct 把多个字段打包成自定义类型，是数据模型的载体。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:12px">🧱 Widget 结构体的字段</div>
            <div id="st-box" style="max-width:320px;margin:0 auto;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:6px;font-size:12px;font-family:var(--mono)">type Widget struct</div>
                <div id="st-fields"></div>
            </div>
            <div id="st-status" style="margin-top:16px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备定义结构体...</div>
        </div>
    `);

    const fields = [
        { name: 'ID', type: 'int', val: '1', line: 7 },
        { name: 'Name', type: 'string', val: '"Widget"', line: 8 },
        { name: 'Price', type: 'int', val: '1000', line: 9 },
        { name: 'Description', type: 'string', val: '"可爱的小部件"', line: 10 }
    ];
    fields.forEach((f, i) => {
        State.setTimeout(() => {
            explain(`字段 ${f.name} ${f.type}`, 'info');
            codeHL(f.line);
            if ($('st-fields')) {
                const row = document.createElement('div');
                row.className = 'data-in';
                row.style.cssText = 'display:flex;justify-content:space-between;padding:8px 12px;border-top:1px solid var(--border);font-family:var(--mono);font-size:12px';
                row.innerHTML = `<span style="color:var(--text)">${f.name}</span><span style="color:var(--purple)">${f.type}</span>`;
                row.id = 'st-f-' + i;
                $('st-fields').appendChild(row);
            }
            if ($('st-status')) $('st-status').textContent = `添加字段 ${f.name}`;
            setMetrics(String(i + 1));
        }, spd(500 + i * 650));
    });

    State.setTimeout(() => {
        explain('实例化 w := Widget{...}，并用点运算符赋值字段。', 'info');
        codeHL([14, 15, 16, 17, 18, 19]);
        fields.forEach((f, i) => {
            if ($('st-f-' + i)) $('st-f-' + i).innerHTML = `<span style="color:var(--text)">${f.name}</span><span style="color:var(--green)">${f.val}</span>`;
        });
        if ($('st-status')) $('st-status').textContent = 'w := Widget{ID:1, Name:"Widget", ...}';
    }, spd(500 + fields.length * 650 + 300));

    State.setTimeout(() => {
        explain('✓ struct 让一组相关数据成为整体，贯穿 models、配置等全课。', 'success');
        if ($('st-status')) $('st-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(500 + fields.length * 650 + 1300));
};

// ==================== M1-04 切片 slice ====================
Simulators.goSlice = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 切片 slice =====', 'info');
    explain('切片是基于底层数组的动态序列，用 append 增长。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">📏 切片随 append 增长</div>
            <div id="sl-row" style="display:flex;gap:6px;justify-content:center;min-height:50px;align-items:center"></div>
            <div style="display:flex;gap:20px;justify-content:center;margin-top:12px;font-family:var(--mono);font-size:13px">
                <span>len = <b id="sl-len" style="color:var(--green)">0</b></span>
                <span>cap = <b id="sl-cap" style="color:var(--yellow)">0</b></span>
            </div>
            <div id="sl-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">空切片 nil（len=0）</div>
        </div>
    `);

    let items = [];
    const render = () => {
        if (!$('sl-row')) return;
        $('sl-row').innerHTML = items.map((v, i) => `
            <div class="bounce-in" style="min-width:40px;text-align:center;border:1px solid var(--green);border-radius:6px;background:rgba(34,197,94,.15);padding:10px;font-family:var(--mono);color:var(--green)">${v}<div style="font-size:9px;color:var(--text-muted)">[${i}]</div></div>`).join('');
    };

    const steps = [
        { add: ['A'], len: 1, cap: 1, line: 9, msg: 'append(widgets, "A")' },
        { add: ['B', 'C'], len: 3, cap: 4, line: 10, msg: 'append(widgets, "B", "C") — cap 翻倍' }
    ];
    steps.forEach((s, i) => {
        State.setTimeout(() => {
            explain(`① append：${s.msg}`, 'info');
            codeHL(s.line);
            items = items.concat(s.add);
            render();
            if ($('sl-len')) $('sl-len').textContent = s.len;
            if ($('sl-cap')) $('sl-cap').textContent = s.cap;
            if ($('sl-status')) $('sl-status').textContent = s.msg;
            setMetrics(String(i + 1));
        }, spd(700 + i * 900));
    });

    State.setTimeout(() => {
        explain('② 下标访问 widgets[1] = B；切片 [1:3] 取子序列。', 'info');
        codeHL([13, 16, 17]);
        if ($('sl-row')) {
            const cells = $('sl-row').children || [];
            if (cells[1]) cells[1].style.borderColor = 'var(--blue)';
            if (cells[2]) cells[2].style.borderColor = 'var(--blue)';
        }
        if ($('sl-status')) $('sl-status').textContent = 'widgets[1:3] = [B C]（共享底层数组）';
    }, spd(700 + steps.length * 900 + 200));

    State.setTimeout(() => {
        explain('✓ 切片是 Go 最常用的序列类型，查询结果列表都用它承载。', 'success');
        State.setRunning(mod, false);
    }, spd(700 + steps.length * 900 + 1200));
};

// ==================== M1-05 map 映射 ====================
Simulators.goMap = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== map 映射 =====', 'info');
    explain('map 是键值对集合，O(1) 查找，常用于模板数据。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🗂️ map[string]int 哈希桶</div>
            <div id="mp-pipe" class="viz-stage" style="height:34px;position:relative;margin-bottom:8px"></div>
            <div id="mp-rows" style="display:flex;flex-direction:column;gap:6px;max-width:300px;margin:0 auto"></div>
            <div id="mp-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">make(map[string]int)...</div>
        </div>
    `);

    const ops = [
        { k: 'widget', v: '1000', line: 8, act: 'set' },
        { k: 'gadget', v: '2500', line: 9, act: 'set' }
    ];
    const drawn = {};
    const render = () => {
        if (!$('mp-rows')) return;
        $('mp-rows').innerHTML = Object.keys(drawn).map(k => `
            <div id="mp-${k}" class="data-in" style="display:flex;justify-content:space-between;background:rgba(0,229,255,.1);border:1px solid var(--blue);border-radius:6px;padding:8px 12px;font-family:var(--mono);font-size:12px">
                <span style="color:var(--green)">"${k}"</span><span style="color:var(--text-muted)">→</span><span style="color:var(--yellow)">${drawn[k]}</span></div>`).join('');
    };

    ops.forEach((o, i) => {
        State.setTimeout(() => {
            explain(`① 写入 prices["${o.k}"] = ${o.v}`, 'info');
            codeHL(o.line);
            flyBall($('mp-pipe'), { dir: 'l2r', label: o.k, color: 'var(--blue)', dur: '0.7s', top: '50%' });
            drawn[o.k] = o.v;
            render();
            if ($('mp-status')) $('mp-status').textContent = `插入键 "${o.k}"`;
            setMetrics(String(i + 1));
        }, spd(600 + i * 800));
    });

    State.setTimeout(() => {
        explain('② 取值 p, ok := prices["widget"]，ok 表示键是否存在。', 'info');
        codeHL([12, 13, 14, 15]);
        if ($('mp-widget')) $('mp-widget').style.borderColor = 'var(--green)';
        if ($('mp-status')) $('mp-status').textContent = 'p=1000, ok=true（命中）';
    }, spd(600 + ops.length * 800 + 200));

    State.setTimeout(() => {
        explain('③ delete(prices, "gadget") 删除键，长度减 1。', 'info');
        codeHL([17, 18]);
        delete drawn['gadget'];
        render();
        if ($('mp-status')) $('mp-status').textContent = 'delete 后 len(prices) = 1';
    }, spd(600 + ops.length * 800 + 1000));

    State.setTimeout(() => {
        explain('✓ map 提供快速键值查找，是模板数据与 JSON 解码的常用容器。', 'success');
        State.setRunning(mod, false);
    }, spd(600 + ops.length * 800 + 1800));
};

// ==================== M1-06 指针 ====================
Simulators.goPointer = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 指针 =====', 'info');
    explain('指针保存变量地址，& 取地址、* 解引用。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="display:flex;justify-content:space-around;align-items:center;height:120px">
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">变量 w.Price</div>
                    <div id="pt-x" style="background:rgba(0,229,255,.2);border:1px solid var(--blue);border-radius:8px;padding:14px 20px;font-family:var(--mono);font-size:18px;color:var(--blue)">1000</div>
                    <div style="font-size:10px;color:var(--text-muted)">@0xc0042</div>
                </div>
                <div id="pt-pipe" class="viz-stage" style="flex:1;max-width:120px;height:40px;position:relative"></div>
                <div style="text-align:center">
                    <div style="font-size:11px;color:var(--text-muted)">指针 p</div>
                    <div id="pt-p" style="background:rgba(168,85,247,.2);border:1px solid var(--purple);border-radius:8px;padding:14px 20px;font-family:var(--mono);font-size:14px;color:var(--purple)">0xc0042</div>
                    <div style="font-size:10px;color:var(--text-muted)">p = &w</div>
                </div>
            </div>
            <div id="pt-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备演示指针...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① p := &w 让 p 保存 w 的地址。', 'info');
        codeHL([15, 16]);
        flyBall($('pt-pipe'), { dir: 'r2l', label: '&w', color: 'var(--purple)', dur: '0.9s', top: '50%' });
        if ($('pt-status')) $('pt-status').textContent = 'p 指向 w 的内存地址';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② (*p).Price 解引用，顺着地址读到 1000。', 'info');
        codeHL(17);
        if ($('pt-x')) $('pt-x').classList.add('node-flash');
        if ($('pt-status')) $('pt-status').textContent = '*p 读出 w.Price = 1000';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ raisePrice(&w, 500)：传地址，函数内用指针接收者修改原值。', 'info');
        codeHL([6, 7, 8, 19]);
        flyBall($('pt-pipe'), { dir: 'l2r', label: '+500', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('pt-status')) $('pt-status').textContent = '通过指针 w.Price += 500';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ 原变量被改：w.Price 变成 1500。', 'info');
        codeHL(20);
        if ($('pt-x')) { $('pt-x').textContent = '1500'; $('pt-x').classList.add('node-flash'); }
        if ($('pt-status')) $('pt-status').textContent = 'w.Price = 1500（原值已改）';
    }, spd(3700));

    State.setTimeout(() => {
        explain('✓ 指针接收者避免大结构拷贝，并能修改原对象，是方法的常见写法。', 'success');
        State.setRunning(mod, false);
    }, spd(4500));
};

// ==================== M1-07 接口 interface ====================
Simulators.goInterface = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 接口 interface =====', 'info');
    explain('接口是方法集合，实现了这些方法的类型隐式满足接口。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="display:flex;align-items:center;justify-content:space-around;gap:8px">
                <div style="text-align:center">
                    <div id="if-impl" style="background:rgba(34,197,94,.15);border:1px solid var(--green);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--green)">EmailNotifier<br><small>Notify(msg)</small></div>
                </div>
                <div id="if-pipe" class="viz-stage" style="flex:1;max-width:140px;height:40px;position:relative"></div>
                <div style="text-align:center">
                    <div id="if-iface" style="background:rgba(0,0,0,.3);border:1px dashed var(--border);border-radius:8px;padding:12px;font-family:var(--mono);font-size:12px;color:var(--text-dim)">interface<br>Notifier</div>
                </div>
            </div>
            <div id="if-status" style="margin-top:16px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备演示接口实现...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 定义接口 Notifier，约定一个 Notify 方法。', 'info');
        codeHL([6, 7, 8]);
        if ($('if-status')) $('if-status').textContent = 'Notifier 要求实现 Notify(msg) error';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② EmailNotifier 实现了 Notify，于是隐式满足 Notifier（无需 implements）。', 'info');
        codeHL([12, 13, 14, 15, 16]);
        flyBall($('if-pipe'), { dir: 'l2r', label: '✓实现', color: 'var(--green)', dur: '0.9s', top: '50%' });
        if ($('if-iface')) { $('if-iface').style.borderColor = 'var(--green)'; $('if-iface').style.color = 'var(--green)'; $('if-iface').style.borderStyle = 'solid'; }
        if ($('if-status')) $('if-status').textContent = 'EmailNotifier 隐式满足 Notifier';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ send(n Notifier, msg) 面向接口编程，不关心具体类型。', 'info');
        codeHL([19, 20, 21]);
        if ($('if-status')) $('if-status').textContent = 'send 只依赖接口，便于替换实现';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('✓ 接口解耦调用方与实现方，全课的数据库抽象、io.Writer 都靠它。', 'success');
        if ($('if-status')) $('if-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(3500));
};

// ==================== M1-08 方法 method ====================
Simulators.goMethod = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 方法 method =====', 'info');
    explain('方法是带接收者的函数，handler 常挂为 application 的方法。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🧩 application 持有共享依赖，方法挂在其上</div>
            <div style="max-width:300px;margin:0 auto;border:1px solid var(--blue);border-radius:8px;overflow:hidden">
                <div style="background:rgba(0,229,255,.15);color:var(--blue);text-align:center;padding:6px;font-family:var(--mono);font-size:12px">app *application { version }</div>
                <div id="mt-methods"></div>
            </div>
            <div id="mt-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备挂载方法...</div>
        </div>
    `);

    const methods = [
        { name: 'Home()', ret: '首页 v1.0', line: 11, lines: [11, 12, 13] },
        { name: 'About()', ret: '关于页 v1.0', line: 15, lines: [15, 16, 17] }
    ];
    methods.forEach((m, i) => {
        State.setTimeout(() => {
            explain(`方法 (app *application) ${m.name}`, 'info');
            codeHL(m.lines);
            if ($('mt-methods')) {
                const row = document.createElement('div');
                row.className = 'data-in';
                row.id = 'mt-m-' + i;
                row.style.cssText = 'display:flex;justify-content:space-between;padding:8px 12px;border-top:1px solid var(--border);font-family:var(--mono);font-size:12px';
                row.innerHTML = `<span style="color:var(--text)">${m.name}</span><span style="color:var(--text-muted)">→ ?</span>`;
                $('mt-methods').appendChild(row);
            }
            if ($('mt-status')) $('mt-status').textContent = `挂载方法 ${m.name}`;
            setMetrics(String(i + 1));
        }, spd(600 + i * 700));
    });

    State.setTimeout(() => {
        explain('调用 app.Home() / app.About()，方法内可访问 app.version。', 'info');
        codeHL([21, 22, 23]);
        methods.forEach((m, i) => {
            if ($('mt-m-' + i)) $('mt-m-' + i).innerHTML = `<span style="color:var(--text)">${m.name}</span><span style="color:var(--green)">→ ${m.ret}</span>`;
        });
        if ($('mt-status')) $('mt-status').textContent = '方法通过接收者共享 application 状态';
    }, spd(600 + methods.length * 700 + 300));

    State.setTimeout(() => {
        explain('✓ 把 handler 挂为 application 的方法，即可共享 DB、配置等依赖。', 'success');
        State.setRunning(mod, false);
    }, spd(600 + methods.length * 700 + 1300));
};

// ==================== M1-09 错误处理 error ====================
Simulators.goError = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 错误处理 error =====', 'info');
    explain('error 是内建接口，惯用 if err != nil 显式检查。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">🔀 两条执行路径：错误 vs 成功</div>
            <div id="er-pipe" class="viz-stage" style="height:36px;position:relative;margin-bottom:10px"></div>
            <div style="display:flex;gap:10px;justify-content:center">
                <div id="er-fail" style="flex:1;max-width:170px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-dim)">parsePrice("abc")<br><small>err != nil</small></div>
                <div id="er-ok" style="flex:1;max-width:170px;text-align:center;border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;color:var(--text-dim)">parsePrice("1000")<br><small>err == nil</small></div>
            </div>
            <div id="er-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备解析价格...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① parsePrice("abc")：strconv.Atoi 失败，返回非 nil error。', 'info');
        codeHL([9, 10, 11, 12]);
        flyBall($('er-pipe'), { dir: 'l2r', label: '"abc"', color: 'var(--pink)', dur: '0.8s', top: '50%' });
        if ($('er-fail')) { $('er-fail').style.borderColor = 'var(--pink)'; $('er-fail').style.color = 'var(--pink)'; $('er-fail').classList.add('node-flash'); }
        if ($('er-status')) $('er-status').textContent = '用 %w 包装错误并向上传递';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 调用方 if err != nil 命中，打印错误并处理。', 'info');
        codeHL([19, 20, 21]);
        if ($('er-status')) $('er-status').textContent = 'if err != nil → 处理错误分支';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ parsePrice("1000") 成功，error 为 nil，正常取值。', 'info');
        codeHL([13, 22, 23]);
        flyBall($('er-pipe'), { dir: 'l2r', label: '"1000"', color: 'var(--green)', dur: '0.8s', top: '50%' });
        if ($('er-ok')) { $('er-ok').style.borderColor = 'var(--green)'; $('er-ok').style.color = 'var(--green)'; $('er-ok').classList.add('node-flash'); }
        if ($('er-status')) $('er-status').textContent = 'err == nil → 使用结果 1000';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('✓ 显式错误处理让每个失败点都被检查，是 Go 健壮性的关键。', 'success');
        State.setRunning(mod, false);
    }, spd(3500));
};

// ==================== M1-10 goroutine 与 channel ====================
Simulators.goGoroutine = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== goroutine 与 channel =====', 'info');
    explain('go 启动并发任务，channel 在 goroutine 间安全传递数据。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="display:flex;align-items:center;justify-content:space-around;gap:8px;height:120px">
                <div style="text-align:center">
                    <div id="gr-main" style="background:rgba(0,229,255,.15);border:1px solid var(--blue);border-radius:8px;padding:12px;font-size:12px;color:var(--blue)">main<br>goroutine</div>
                </div>
                <div style="text-align:center;flex:1;max-width:160px">
                    <div style="font-size:10px;color:var(--text-muted);margin-bottom:2px">channel</div>
                    <div id="gr-pipe" class="viz-stage" style="height:36px;position:relative;border:1px dashed var(--border);border-radius:6px"></div>
                </div>
                <div style="text-align:center">
                    <div id="gr-worker" style="background:rgba(0,0,0,.3);border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--text-dim)">worker<br>goroutine</div>
                </div>
            </div>
            <div id="gr-status" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备启动并发...</div>
        </div>
    `);

    State.setTimeout(() => {
        explain('① 创建 channel：results := make(chan string)。', 'info');
        codeHL([6, 7]);
        if ($('gr-status')) $('gr-status').textContent = '建立通信管道 channel';
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② go func(){...}() 启动 worker，并发执行耗时任务。', 'info');
        codeHL([9, 10, 11, 12, 13]);
        if ($('gr-worker')) { $('gr-worker').style.borderColor = 'var(--green)'; $('gr-worker').style.color = 'var(--green)'; $('gr-worker').classList.add('node-flash'); }
        if ($('gr-status')) $('gr-status').textContent = 'worker 正在生成发票...';
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ worker 把结果送入 channel：results <- "发票已生成"。', 'info');
        codeHL(12);
        flyBall($('gr-pipe'), { dir: 'r2l', label: '发票', color: 'var(--green)', dur: '1s', top: '50%' });
        if ($('gr-status')) $('gr-status').textContent = '结果通过 channel 发送';
        setMetrics('3');
    }, spd(2700));

    State.setTimeout(() => {
        explain('④ main 用 <-results 接收，阻塞直到拿到数据。', 'info');
        codeHL([15, 16, 17]);
        if ($('gr-main')) $('gr-main').classList.add('node-flash');
        if ($('gr-status')) $('gr-status').textContent = '✓ main 收到「发票已生成」';
    }, spd(3800));

    State.setTimeout(() => {
        explain('✓ goroutine + channel 是 Go 并发的核心，后续 WebSocket 也基于此。', 'success');
        State.setRunning(mod, false);
    }, spd(4600));
};

// ==================== M1-11 包与 go mod ====================
Simulators.goModule = function(mod) {
    const { $, explain, State, flyBall } = Utils;
    explain('===== 包与 go mod =====', 'info');
    explain('package 组织代码，go mod 管理依赖与版本。', 'info');
    setMetrics('0', '-', '-');

    viz(`
        <div style="padding:14px">
            <div style="text-align:center;color:var(--blue);font-size:13px;margin-bottom:10px">📦 依赖管理生命周期</div>
            <div id="gm-pipe" class="viz-stage" style="height:34px;position:relative;margin-bottom:10px"></div>
            <div id="gm-steps" style="display:flex;flex-direction:column;gap:6px;max-width:340px;margin:0 auto"></div>
            <div id="gm-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备初始化模块...</div>
        </div>
    `);

    const steps = [
        { cmd: 'go mod init myapp', desc: '生成 go.mod，声明模块名', line: 2 },
        { cmd: 'go get github.com/go-chi/chi/v5', desc: '添加第三方依赖', line: 11 },
        { cmd: 'go mod tidy', desc: '整理依赖并写入 go.sum', line: 14 },
        { cmd: 'go run ./cmd/web', desc: '编译并运行', line: 15 }
    ];
    steps.forEach((s, i) => {
        State.setTimeout(() => {
            explain(`${i + 1}. ${s.cmd} — ${s.desc}`, 'info');
            codeHL(s.line);
            flyBall($('gm-pipe'), { dir: 'l2r', label: String(i + 1), color: 'var(--blue)', dur: '0.7s', top: '50%' });
            if ($('gm-steps')) {
                const row = document.createElement('div');
                row.className = 'data-in';
                row.style.cssText = 'background:rgba(0,229,255,.08);border-left:3px solid var(--blue);border-radius:0 6px 6px 0;padding:6px 10px;font-size:12px;font-family:var(--mono)';
                row.innerHTML = `<span style="color:var(--green)">$ ${s.cmd}</span><br><span style="color:var(--text-muted);font-size:11px">${s.desc}</span>`;
                $('gm-steps').appendChild(row);
            }
            if ($('gm-status')) $('gm-status').textContent = s.desc;
            setMetrics(String(i + 1));
        }, spd(600 + i * 850));
    });

    State.setTimeout(() => {
        explain('✓ go.mod / go.sum 让依赖可复现，是 Go 工程化的基础。', 'success');
        if ($('gm-status')) $('gm-status').textContent = '✓ 演示完成';
        State.setRunning(mod, false);
    }, spd(600 + steps.length * 850 + 400));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
