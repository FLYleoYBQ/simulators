/**
 * 模块八 · 算法实战·全栈电商 —— 主面板模拟器
 *
 * 以「迷你电商平台」为载体，把前 7 模块学到的数据结构/算法映射到真实功能上：
 *   搜索补全=Trie、热搜榜=堆、缓存=LRU、推荐=图BFS、凑单=背包DP、
 *   限流=环形队列、索引=BST、分页排序=快排、敏感词=Trie、全链路=综合串讲。
 *
 * 约定（与其余 simulators-N-*.js 一致）：
 *   - 公共助手 spd / viz / setMetrics / codeHL / arrayCells / cellState 等定义在 simulators-common.js
 *   - 所有定时器使用 State.setTimeout / State.setInterval（禁止裸 setTimeout）
 *   - 所有 DOM 访问用 if ($('xxx')) 防御
 *   - 结尾必须 State.setRunning(mod, false) 释放运行锁
 *   - codeHL(行号) 与 codes/code-8-fullstack.js 中对应知识点代码字符串的物理行一一对应
 */

var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// 模块八私有小助手：状态条
function ecStatus(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

// ==================== M8-01 搜索框自动补全 · Trie ====================
Simulators.ecAutocomplete = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 搜索框自动补全 · Trie 前缀树 =====', 'info');
    explain('词库：phone / photo / pad。把它们按字符建成 Trie，公共前缀 "p"、"ph" 只存一份。', 'info');
    explain('用户在搜索框输入 "ph"，我们沿树下行，收集该前缀下的所有候选词。', 'info');
    setMetrics('0', '词库 3 词', 'O(L) 查询');

    // Trie 结构：root - p - {h - {o(ne ·), o(to ·)}, a - d(·)}
    const nodes = {
        root: { x: 30, y: 130, label: '·', t: 'root' },
        p:    { x: 110, y: 130, label: 'p' },
        h:    { x: 190, y: 80, label: 'h' },
        a:    { x: 190, y: 190, label: 'a' },
        o1:   { x: 280, y: 50, label: 'o' },
        n:    { x: 360, y: 50, label: 'n', word: 'phone' },
        o2:   { x: 280, y: 110, label: 'o', word: 'photo' },
        d:    { x: 280, y: 190, label: 'd', word: 'pad' }
    };
    const edges = [['root','p'],['p','h'],['p','a'],['h','o1'],['o1','n'],['h','o2'],['a','d']];

    viz(`
        <div style="padding:10px">
            <div style="display:flex;gap:8px;align-items:center;justify-content:center;margin-bottom:8px">
                <span style="font-size:12px;color:var(--text-dim)">搜索框：</span>
                <span id="ec-ac-input" style="font-family:var(--mono);font-size:16px;background:rgba(0,0,0,.4);border:1px solid var(--blue);border-radius:6px;padding:4px 16px;min-width:80px;text-align:center">|</span>
            </div>
            <svg width="430" height="240" style="display:block;margin:0 auto">
                ${edges.map(([a,b])=>`<line id="ec-ac-e-${a}-${b}" x1="${nodes[a].x}" y1="${nodes[a].y}" x2="${nodes[b].x}" y2="${nodes[b].y}" stroke="var(--border)" stroke-width="2"/>`).join('')}
                ${Object.keys(nodes).map(k=>`
                    <g>
                        <circle id="ec-ac-n-${k}" cx="${nodes[k].x}" cy="${nodes[k].y}" r="16" fill="rgba(0,0,0,.4)" stroke="var(--border)" stroke-width="2"/>
                        <text x="${nodes[k].x}" y="${nodes[k].y+5}" text-anchor="middle" font-size="13" font-family="var(--mono)" fill="var(--text)">${nodes[k].label}</text>
                        ${nodes[k].word?`<text x="${nodes[k].x+22}" y="${nodes[k].y+4}" font-size="11" fill="var(--text-muted)">${nodes[k].word}</text>`:''}
                    </g>`).join('')}
            </svg>
            <div id="ec-ac-cand" style="margin-top:6px;min-height:24px;text-align:center;font-size:13px;color:var(--green)"></div>
            <div id="ec-ac-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">建好 Trie，等待输入...</div>
        </div>
    `);

    const lit = (k, color) => { const e = $(`ec-ac-n-${k}`); if (e) { e.setAttribute('fill', color || 'rgba(0,229,255,.25)'); e.setAttribute('stroke', 'var(--blue)'); } };
    const litEdge = (a, b) => { const e = $(`ec-ac-e-${a}-${b}`); if (e) { e.setAttribute('stroke', 'var(--blue)'); e.setAttribute('stroke-width', '3'); } };

    State.setTimeout(() => {
        explain('① 输入第 1 个字符 "p"：从 root 出发，走 child[\'p\'] 分支下行一层。', 'info');
        codeHL([22, 26]);
        if ($('ec-ac-input')) $('ec-ac-input').textContent = 'p';
        lit('root'); litEdge('root','p'); lit('p');
        ecStatus('ec-ac-status', '沿前缀 "p" 下行：root → p');
        setMetrics('1');
    }, spd(700));

    State.setTimeout(() => {
        explain('② 输入第 2 个字符 "h"：继续走 child[\'h\']，到达前缀 "ph" 对应的节点。', 'info');
        codeHL([23, 24]);
        if ($('ec-ac-input')) $('ec-ac-input').textContent = 'ph';
        litEdge('p','h'); lit('h', 'rgba(168,85,247,.3)');
        ecStatus('ec-ac-status', '前缀 "ph" 已定位到节点 h');
        setMetrics('2');
    }, spd(1700));

    State.setTimeout(() => {
        explain('③ 以节点 h 为根，收集子树里所有 isWord 的词 → 候选：phone、photo。', 'info');
        codeHL([27]);
        litEdge('h','o1'); lit('o1'); litEdge('o1','n'); lit('n', 'rgba(34,197,94,.3)');
        litEdge('h','o2'); lit('o2', 'rgba(34,197,94,.3)');
        if ($('ec-ac-cand')) $('ec-ac-cand').textContent = '候选词：phone  ·  photo';
        ecStatus('ec-ac-status', '收集 "ph" 子树下的所有完整词');
        setMetrics('2', '命中 2 词');
    }, spd(2900));

    State.setTimeout(() => {
        explain('✓ Trie 查询只与输入长度 L 有关（O(L)），与词库大小无关——这就是搜索框秒出联想的原因。', 'success');
        codeHL([10, 11]);
        ecStatus('ec-ac-status', '✓ O(L) 补全：输入 "ph" → phone / photo');
        State.setRunning(mod, false);
    }, spd(4100));
};

// ==================== M8-02 热搜榜与销量 Top-K · 最小堆 ====================
Simulators.ecHotRanking = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 热搜榜 Top-K · 最小堆 =====', 'info');
    explain('商品销量流：[5, 9, 3, 12, 7, 1, 15]，只想要销量最高的 K=3 件，不想全排序。', 'info');
    explain('维护一个大小为 3 的最小堆：堆顶是当前 Top-3 里最小的，新值比堆顶大才替换它。', 'info');
    setMetrics('0', 'K=3', 'O(n log K)');

    const stream = [5, 9, 3, 12, 7, 1, 15];
    const K = 3;

    viz(`
        <div style="padding:12px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">销量流（逐个流入）：</div>
            ${arrayCells('ec-hr', stream)}
            <div style="display:flex;gap:24px;justify-content:center;margin-top:16px;align-items:flex-start">
                <div>
                    <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px;text-align:center">最小堆（容量 3）</div>
                    <div id="ec-hr-heap" style="display:flex;gap:6px;justify-content:center;min-height:44px"></div>
                </div>
            </div>
            <div id="ec-hr-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">开始扫描销量流...</div>
        </div>
    `);

    let heap = [];  // 用有序数组模拟最小堆（演示用，堆顶=heap[0]=最小）
    const renderHeap = () => {
        if (!$('ec-hr-heap')) return;
        $('ec-hr-heap').innerHTML = heap.map((v, i) =>
            `<div style="min-width:40px;text-align:center;border:1px solid ${i===0?'var(--yellow)':'var(--green)'};border-radius:6px;padding:9px 6px;font-family:var(--mono);color:${i===0?'var(--yellow)':'var(--green)'};background:rgba(0,0,0,.3)">${v}${i===0?'<div style="font-size:8px">堆顶</div>':''}</div>`
        ).join('');
    };

    stream.forEach((v, idx) => {
        State.setTimeout(() => {
            cellState('ec-hr', idx, 'active');
            if (heap.length < K) {
                heap.push(v); heap.sort((a, b) => a - b);
                explain(`第 ${idx + 1} 个销量 ${v}：堆没满，直接放入并上浮。`, 'info');
                codeHL([17, 18]);
                ecStatus('ec-hr-status', `堆未满 → 放入 ${v}`);
            } else if (v > heap[0]) {
                const old = heap[0];
                heap[0] = v; heap.sort((a, b) => a - b);
                explain(`第 ${idx + 1} 个销量 ${v} > 堆顶 ${old}：替换堆顶并下沉，淘汰 ${old}。`, 'info');
                codeHL([20, 21, 22]);
                ecStatus('ec-hr-status', `${v} > 堆顶 ${old} → 替换`);
            } else {
                explain(`第 ${idx + 1} 个销量 ${v} ≤ 堆顶 ${heap[0]}：进不了 Top-3，丢弃。`, 'warn');
                codeHL([20]);
                cellState('ec-hr', idx, 'muted');
                ecStatus('ec-hr-status', `${v} ≤ 堆顶 ${heap[0]} → 丢弃`);
            }
            renderHeap();
            setMetrics(String(idx + 1), `堆 [${heap.join(',')}]`);
        }, spd(700 + idx * 850));
    });

    State.setTimeout(() => {
        explain(`✓ 扫描一遍即得 Top-3 = [${[...heap].sort((a,b)=>b-a).join(', ')}]。比全排序的 O(n log n) 省，达到 O(n log K)。`, 'success');
        codeHL([15]);
        ecStatus('ec-hr-status', `✓ 销量 Top-3：${[...heap].sort((a,b)=>b-a).join(' > ')}`);
        State.setRunning(mod, false);
    }, spd(700 + stream.length * 850 + 400));
};

// ==================== M8-03 商品详情缓存淘汰 · LRU ====================
Simulators.ecLruCache = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 商品详情缓存 · LRU =====', 'info');
    explain('缓存容量 = 3。哈希表 O(1) 定位节点，双向链表按"最近使用"排序：表头最新、表尾最旧。', 'info');
    explain('操作序列：访问 A、B、C，再访问 A，然后放入 D（触发淘汰）。', 'info');
    setMetrics('0', '容量 3', 'O(1)');

    viz(`
        <div style="padding:12px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">双向链表（表头 = 最近使用）：</div>
            <div id="ec-lru-list" style="display:flex;gap:8px;justify-content:center;align-items:center;min-height:50px;flex-wrap:wrap"></div>
            <div style="display:flex;justify-content:space-between;max-width:360px;margin:4px auto 0;font-size:10px;color:var(--text-muted)">
                <span>← 表头 head（最新）</span><span>表尾 tail（最旧）→</span>
            </div>
            <div id="ec-lru-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">缓存为空...</div>
        </div>
    `);

    let list = [];  // 数组头部=表头(最新)
    const CAP = 3;
    const render = (hi) => {
        if (!$('ec-lru-list')) return;
        $('ec-lru-list').innerHTML = list.map((k) =>
            `<div class="data-in" style="min-width:42px;text-align:center;border:1px solid ${k===hi?'var(--blue)':'var(--border)'};border-radius:6px;padding:10px 8px;font-family:var(--mono);font-size:15px;color:${k===hi?'var(--blue)':'var(--text)'};background:${k===hi?'rgba(0,229,255,.15)':'rgba(0,0,0,.3)'}">${k}</div>`
        ).join('<span style="color:var(--text-muted)">⇄</span>');
    };

    const ops = [
        { k: 'A', act: 'put', desc: '放入 A：新节点插到表头', code: [28, 29] },
        { k: 'B', act: 'put', desc: '放入 B：插到表头，A 后移', code: [28, 29] },
        { k: 'C', act: 'put', desc: '放入 C：插到表头，缓存已满 [C,B,A]', code: [28, 29] },
        { k: 'A', act: 'get', desc: '访问 A：命中！把 A 移到表头 → [A,C,B]', code: [16, 17] },
        { k: 'D', act: 'put', desc: '放入 D：容量满，淘汰表尾最久未用的 B → [D,A,C]', code: [24, 26] }
    ];

    ops.forEach((op, i) => {
        State.setTimeout(() => {
            if (op.act === 'get') {
                list = list.filter(x => x !== op.k);
                list.unshift(op.k);
                explain(`④ ${op.desc}`, 'info');
            } else {
                if (list.length >= CAP && list.indexOf(op.k) < 0) {
                    const evicted = list.pop();
                    explain(`⑤ ${op.desc}（淘汰 ${evicted}）`, 'warn');
                } else {
                    explain(`${'①②③'[i] || ''} ${op.desc}`, 'info');
                }
                list = list.filter(x => x !== op.k);
                list.unshift(op.k);
            }
            codeHL(op.code);
            render(op.k);
            ecStatus('ec-lru-status', `链表：[${list.join(', ')}]`);
            setMetrics(String(i + 1), `[${list.join(',')}]`);
        }, spd(700 + i * 1100));
    });

    State.setTimeout(() => {
        explain('✓ 哈希表定位 + 双向链表调序，get/put/淘汰全是 O(1)，这就是高并发缓存层的核心结构。', 'success');
        codeHL([7]);
        ecStatus('ec-lru-status', '✓ 最终缓存：[D, A, C]（B 被淘汰）');
        State.setRunning(mod, false);
    }, spd(700 + ops.length * 1100 + 400));
};

// ==================== M8-04 猜你喜欢·关系链推荐 · 图 BFS ====================
Simulators.ecRecommend = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 猜你喜欢 · 图 BFS 关系链 =====', 'info');
    explain('关系图：你(U) 买过 商品P1、P2；其他用户 U2 也买了 P1，U2 还买了 P3。', 'info');
    explain('从你出发做 BFS 逐层扩散：第 1 跳到你买的商品，第 2 跳到"买了相同商品的人还买的商品"。', 'info');
    setMetrics('0', '逐层 BFS', 'O(V+E)');

    // 图：U -P1,P2; P1 -U2; U2 -P3; P2 -U3; U3 -P4
    const nodes = {
        U:  { x: 40,  y: 130, label: '你', c: 'var(--blue)' },
        P1: { x: 150, y: 70,  label: 'P1', c: 'var(--purple)' },
        P2: { x: 150, y: 190, label: 'P2', c: 'var(--purple)' },
        U2: { x: 260, y: 70,  label: 'U2', c: 'var(--text-dim)' },
        U3: { x: 260, y: 190, label: 'U3', c: 'var(--text-dim)' },
        P3: { x: 380, y: 70,  label: 'P3', c: 'var(--green)' },
        P4: { x: 380, y: 190, label: 'P4', c: 'var(--green)' }
    };
    const edges = [['U','P1'],['U','P2'],['P1','U2'],['U2','P3'],['P2','U3'],['U3','P4']];

    viz(`
        <div style="padding:10px">
            <svg width="440" height="250" style="display:block;margin:0 auto">
                ${edges.map(([a,b])=>`<line id="ec-rc-e-${a}-${b}" x1="${nodes[a].x}" y1="${nodes[a].y}" x2="${nodes[b].x}" y2="${nodes[b].y}" stroke="var(--border)" stroke-width="2"/>`).join('')}
                ${Object.keys(nodes).map(k=>`
                    <circle id="ec-rc-n-${k}" cx="${nodes[k].x}" cy="${nodes[k].y}" r="20" fill="rgba(0,0,0,.4)" stroke="${nodes[k].c}" stroke-width="2"/>
                    <text x="${nodes[k].x}" y="${nodes[k].y+5}" text-anchor="middle" font-size="13" font-family="var(--mono)" fill="${nodes[k].c}">${nodes[k].label}</text>`).join('')}
            </svg>
            <div style="display:flex;gap:8px;justify-content:center;align-items:center;margin-top:4px;font-size:11px;color:var(--text-dim)">
                BFS 队列：<span id="ec-rc-queue" style="font-family:var(--mono);color:var(--blue)">[ 你 ]</span>
            </div>
            <div id="ec-rc-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">从「你」出发开始 BFS...</div>
        </div>
    `);

    const litNode = (k, color) => { const e = $(`ec-rc-n-${k}`); if (e) { e.setAttribute('fill', color); } };
    const litEdge = (a, b) => { const e = $(`ec-rc-e-${a}-${b}`); if (e) { e.setAttribute('stroke', 'var(--blue)'); e.setAttribute('stroke-width', '3'); } };

    const steps = [
        { desc: '① 起点「你」入队，标记已访问。', code: [6, 7, 8], q: '[ 你 ]', lit: () => litNode('U', 'rgba(0,229,255,.3)') },
        { desc: '② 第 1 跳：出队「你」，遍历邻居 P1、P2（你买过的商品）入队。', code: [12, 15], q: '[ P1, P2 ]', lit: () => { litEdge('U','P1'); litEdge('U','P2'); litNode('P1','rgba(168,85,247,.3)'); litNode('P2','rgba(168,85,247,.3)'); } },
        { desc: '③ 出队 P1，邻居 U2（也买了 P1 的用户）入队；出队 P2，邻居 U3 入队。', code: [13, 17], q: '[ U2, U3 ]', lit: () => { litEdge('P1','U2'); litEdge('P2','U3'); litNode('U2','rgba(0,229,255,.2)'); litNode('U3','rgba(0,229,255,.2)'); } },
        { desc: '④ 第 2 跳（depth=1）：U2 还买了 P3、U3 还买了 P4 → 这些就是推荐结果！', code: [18, 19], q: '[ P3, P4 ]', lit: () => { litEdge('U2','P3'); litEdge('U3','P4'); litNode('P3','rgba(34,197,94,.4)'); litNode('P4','rgba(34,197,94,.4)'); } }
    ];

    steps.forEach((s, i) => {
        State.setTimeout(() => {
            explain(s.desc, i === 3 ? 'success' : 'info');
            codeHL(s.code);
            if ($('ec-rc-queue')) $('ec-rc-queue').textContent = s.q;
            s.lit();
            ecStatus('ec-rc-status', s.q === '[ P3, P4 ]' ? '第二跳邻居 = 推荐：P3, P4' : `BFS 第 ${i} 层`);
            setMetrics(String(i + 1));
        }, spd(800 + i * 1200));
    });

    State.setTimeout(() => {
        explain('✓ BFS 按距离分层扩散，第二跳邻居天然就是"买了相同商品的人还买了什么"，这就是猜你喜欢/二度人脉推荐。', 'success');
        codeHL([11]);
        ecStatus('ec-rc-status', '✓ 猜你喜欢：P3、P4');
        State.setRunning(mod, false);
    }, spd(800 + steps.length * 1200 + 300));
};

// ==================== M8-05 凑单满减最优组合 · 0/1 背包 DP ====================
Simulators.ecCouponKnapsack = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 凑单满减最优 · 0/1 背包 DP =====', 'info');
    explain('预算 W=5（百元）。3 件商品：A(价2,省3)、B(价3,省4)、C(价4,省5)。求预算内最大优惠。', 'info');
    explain('dp[j] = 预算 j 时的最大优惠。逐件商品、对预算逆序更新，保证每件只选一次。', 'info');
    setMetrics('0', 'W=5', 'O(nW)');

    const items = [{ n: 'A', p: 2, s: 3 }, { n: 'B', p: 3, s: 4 }, { n: 'C', p: 4, s: 5 }];
    const W = 5;
    let dp = new Array(W + 1).fill(0);

    viz(`
        <div style="padding:12px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:4px">商品（价格/优惠）：A(2/3) · B(3/4) · C(4/5)　预算 W=5</div>
            <div style="font-size:12px;color:var(--text-dim);margin:10px 0 4px">DP 表 dp[预算 0..5]：</div>
            <div style="display:flex;gap:4px;justify-content:center;align-items:flex-end">
                ${Array.from({length: W + 1}, (_, j) => `
                    <div style="display:flex;flex-direction:column;align-items:center;gap:2px">
                        <div style="font-size:9px;color:var(--text-muted)">j=${j}</div>
                        <div id="ec-ck-dp-${j}" style="min-width:38px;text-align:center;border:1px solid var(--border);border-radius:6px;padding:9px 4px;font-family:var(--mono);font-size:15px;background:rgba(0,0,0,.3)">0</div>
                    </div>`).join('')}
            </div>
            <div id="ec-ck-status" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">dp 全部初始化为 0...</div>
        </div>
    `);

    const setDp = (j, v, hi) => {
        const e = $(`ec-ck-dp-${j}`);
        if (e) {
            e.textContent = v;
            e.style.borderColor = hi ? 'var(--green)' : 'var(--border)';
            e.style.color = hi ? 'var(--green)' : 'var(--text)';
            e.style.background = hi ? 'rgba(34,197,94,.15)' : 'rgba(0,0,0,.3)';
        }
    };

    let t = 700;
    items.forEach((it) => {
        State.setTimeout(() => {
            explain(`考虑商品 ${it.n}（价 ${it.p}，省 ${it.s}）：对预算 j 从大到小更新。`, 'info');
            codeHL([7, 8]);
            ecStatus('ec-ck-status', `逐件商品：当前 ${it.n}`);
        }, spd(t));
        t += 900;
        for (let j = W; j >= it.p; j--) {
            const jj = j;
            State.setTimeout(() => {
                const cand = dp[jj - it.p] + it.s;
                if (cand > dp[jj]) {
                    dp[jj] = cand;
                    explain(`  dp[${jj}] = max(原值, dp[${jj - it.p}] + ${it.s}) = ${cand}（选 ${it.n} 更优）`, 'info');
                } else {
                    explain(`  dp[${jj}] 保持不变（不选 ${it.n}）`, 'info');
                }
                codeHL([10]);
                setDp(jj, dp[jj], true);
                ecStatus('ec-ck-status', `更新 dp[${jj}] = ${dp[jj]}`);
                setMetrics(undefined, `dp[${jj}]=${dp[jj]}`);
            }, spd(t));
            t += 650;
        }
    });

    State.setTimeout(() => {
        explain(`✓ dp[5] = ${dp[W]}：最优组合 A+B（价 2+3=5 正好用满预算，省 3+4=7）。DP 枚举所有可行组合，避免贪心只挑单件最优的陷阱。`, 'success');
        codeHL([12]);
        setDp(W, dp[W], true);
        ecStatus('ec-ck-status', `✓ 预算 ${W} 内最大优惠 = ${dp[W]}（选 A+B）`);
        State.setRunning(mod, false);
    }, spd(t + 200));
};

// ==================== M8-06 秒杀接口限流 · 环形队列滑动窗口 ====================
Simulators.ecRateLimit = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 秒杀接口限流 · 环形队列滑动窗口 =====', 'info');
    explain('规则：1 秒窗口内最多放行 3 个请求（LIMIT=3）。环形队列存最近请求的时间戳。', 'info');
    explain('每个请求到来：先弹掉窗口外的旧时间戳，窗口内未满才放行。', 'info');
    setMetrics('0', 'LIMIT=3/秒', 'O(1)');

    // 请求序列：(时间戳ms, 期望)
    const reqs = [
        { t: 100, ts: '0.10s' }, { t: 200, ts: '0.20s' }, { t: 500, ts: '0.50s' },
        { t: 800, ts: '0.80s' }, { t: 1150, ts: '1.15s' }, { t: 1200, ts: '1.20s' }
    ];
    const LIMIT = 3, WINDOW = 1000;

    viz(`
        <div style="padding:12px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">滑动窗口（最近 1 秒内的请求时间戳）：</div>
            <div id="ec-rl-window" style="display:flex;gap:6px;justify-content:center;min-height:44px;align-items:center;flex-wrap:wrap"></div>
            <div style="font-size:12px;color:var(--text-dim);margin:14px 0 6px">请求流（绿=放行，红=拒绝）：</div>
            <div id="ec-rl-reqs" style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap"></div>
            <div id="ec-rl-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">等待请求...</div>
        </div>
    `);

    if ($('ec-rl-reqs')) {
        $('ec-rl-reqs').innerHTML = reqs.map((r, i) =>
            `<div id="ec-rl-r-${i}" style="min-width:48px;text-align:center;border:1px solid var(--border);border-radius:6px;padding:6px 4px;font-family:var(--mono);font-size:11px;color:var(--text-dim)">${r.ts}</div>`
        ).join('');
    }

    let win = [];  // 窗口内时间戳
    const renderWin = () => {
        if (!$('ec-rl-window')) return;
        $('ec-rl-window').innerHTML = win.length
            ? win.map(t => `<div style="min-width:46px;text-align:center;border:1px solid var(--blue);border-radius:6px;padding:8px 4px;font-family:var(--mono);font-size:11px;color:var(--blue);background:rgba(0,229,255,.1)">${(t/1000).toFixed(2)}s</div>`).join('')
            : '<span style="color:var(--text-muted);font-size:11px">（空）</span>';
    };

    reqs.forEach((r, i) => {
        State.setTimeout(() => {
            const before = win.length;
            win = win.filter(t => t > r.t - WINDOW);  // 弹出窗口外
            const popped = before - win.length;
            if (popped > 0) {
                explain(`请求 @${r.ts}：先弹出窗口外（早于 ${((r.t - WINDOW) / 1000).toFixed(2)}s）的 ${popped} 个旧时间戳。`, 'info');
                codeHL([8, 9, 10]);
            }
            if (win.length < LIMIT) {
                win.push(r.t);
                explain(`请求 @${r.ts}：窗口内 ${win.length - 1} < ${LIMIT}，放行！记录时间戳入队。`, 'info');
                codeHL([15, 16, 17]);
                const e = $(`ec-rl-r-${i}`); if (e) { e.style.borderColor = 'var(--green)'; e.style.color = 'var(--green)'; e.style.background = 'rgba(34,197,94,.12)'; }
                ecStatus('ec-rl-status', `@${r.ts} 放行（窗口 ${win.length}/${LIMIT}）`);
            } else {
                explain(`请求 @${r.ts}：窗口内已有 ${LIMIT} 个请求，达到上限 → 拒绝！`, 'warn');
                codeHL([13]);
                const e = $(`ec-rl-r-${i}`); if (e) { e.style.borderColor = 'var(--pink)'; e.style.color = 'var(--pink)'; e.style.background = 'rgba(236,72,153,.12)'; }
                ecStatus('ec-rl-status', `@${r.ts} 拒绝（窗口已满 ${LIMIT}/${LIMIT}）`);
            }
            renderWin();
            setMetrics(String(i + 1), `窗口 ${win.length}/${LIMIT}`);
        }, spd(700 + i * 1100));
    });

    State.setTimeout(() => {
        explain('✓ 环形队列以 O(1) 维护"最近 1 秒的请求数"，实现滑动窗口限流——秒杀、API 防刷的常用组件。', 'success');
        codeHL([7]);
        ecStatus('ec-rl-status', '✓ 滑动窗口限流演示完成');
        State.setRunning(mod, false);
    }, spd(700 + reqs.length * 1100 + 400));
};

// ==================== M8-07 商品库数据库索引 · 二叉搜索树 ====================
Simulators.ecDbIndex = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 商品库数据库索引 · 二叉搜索树 =====', 'info');
    explain('商品按主键 id 建成 BST：左子树都比根小、右子树都比根大（B+ 树思想的简化代表）。', 'info');
    explain('查 id=40 的商品：从根开始比较，每步砍掉一半子树，像二分一样 O(log n)。', 'info');
    setMetrics('0', 'n=7 商品', 'O(log n)');

    // BST: 50 -{30 -{20,40}, 70 -{60,80}}
    const nodes = {
        n50: { x: 220, y: 40,  id: 50 },
        n30: { x: 120, y: 110, id: 30 },
        n70: { x: 320, y: 110, id: 70 },
        n20: { x: 70,  y: 185, id: 20 },
        n40: { x: 170, y: 185, id: 40 },
        n60: { x: 270, y: 185, id: 60 },
        n80: { x: 370, y: 185, id: 80 }
    };
    const edges = [['n50','n30'],['n50','n70'],['n30','n20'],['n30','n40'],['n70','n60'],['n70','n80']];

    viz(`
        <div style="padding:10px">
            <svg width="440" height="230" style="display:block;margin:0 auto">
                ${edges.map(([a,b])=>`<line x1="${nodes[a].x}" y1="${nodes[a].y}" x2="${nodes[b].x}" y2="${nodes[b].y}" stroke="var(--border)" stroke-width="2"/>`).join('')}
                ${Object.keys(nodes).map(k=>`
                    <circle id="ec-db-n-${k}" cx="${nodes[k].x}" cy="${nodes[k].y}" r="20" fill="rgba(0,0,0,.4)" stroke="var(--border)" stroke-width="2"/>
                    <text x="${nodes[k].x}" y="${nodes[k].y+5}" text-anchor="middle" font-size="14" font-family="var(--mono)" fill="var(--text)">${nodes[k].id}</text>`).join('')}
            </svg>
            <div id="ec-db-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">查找 id = 40...</div>
        </div>
    `);

    const lit = (k, color) => { const e = $(`ec-db-n-${k}`); if (e) { e.setAttribute('fill', color); e.setAttribute('stroke', color === 'rgba(34,197,94,.4)' ? 'var(--green)' : 'var(--blue)'); } };
    const muted = (k) => { const e = $(`ec-db-n-${k}`); if (e) e.setAttribute('opacity', '0.25'); };

    const path = [
        { k: 'n50', desc: '① 从根 50 开始：目标 40 < 50，进左子树（右子树 70/60/80 全被排除）。', code: [9, 11], cut: ['n70','n60','n80'] },
        { k: 'n30', desc: '② 到节点 30：目标 40 > 30，进右子树（左孙 20 被排除）。', code: [9, 12], cut: ['n20'] },
        { k: 'n40', desc: '③ 到节点 40：40 == 40，命中！返回该商品。', code: [10], cut: [] }
    ];

    path.forEach((p, i) => {
        State.setTimeout(() => {
            explain(p.desc, i === 2 ? 'success' : 'info');
            codeHL(p.code);
            lit(p.k, i === 2 ? 'rgba(34,197,94,.4)' : 'rgba(0,229,255,.25)');
            p.cut.forEach(muted);
            ecStatus('ec-db-status', i === 2 ? '✓ 命中 id=40' : `比较 ${nodes[p.k].id}`);
            setMetrics(String(i + 1), `比较 ${i + 1} 次`);
        }, spd(800 + i * 1300));
    });

    State.setTimeout(() => {
        explain('✓ 只比较 3 次就在 7 个商品里定位到目标。范围查询则用中序遍历，天然有序——这就是数据库索引快的原因。', 'success');
        codeHL([17, 18]);
        ecStatus('ec-db-status', '✓ BST 索引：3 步命中（O(log n)）');
        State.setRunning(mod, false);
    }, spd(800 + path.length * 1300 + 300));
};

// ==================== M8-08 商品列表分页排序 · 快速排序 ====================
Simulators.ecPaginationSort = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 商品列表分页排序 · 快速排序 =====', 'info');
    explain('搜索结果价格：[6, 2, 8, 3, 9, 1]。先用快排按价格升序排好，再按每页 2 条分页。', 'info');
    explain('快排：选最右元素为基准 partition，比基准小的换到左边，基准归位后递归两侧。', 'info');
    setMetrics('0', '6 件商品', '平均 O(n log n)');

    let arr = [6, 2, 8, 3, 9, 1];

    viz(`
        <div style="padding:12px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">商品价格（黄=比较，粉=交换，紫=基准，绿=已就位）：</div>
            ${barChart('ec-ps', arr)}
            <div id="ec-ps-pages" style="margin-top:8px;min-height:24px;text-align:center;font-size:12px;color:var(--green)"></div>
            <div id="ec-ps-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备快排...</div>
        </div>
    `);

    // 演示首轮 partition 的比较过程，最后展示排好序的结果
    let t = 700;
    const pivot = arr[arr.length - 1];
    State.setTimeout(() => {
        explain(`① 选最右元素 ${pivot} 作基准（pivot）。`, 'info');
        codeHL([4]);
        barState('ec-ps', arr.length - 1, 'pivot');
        ecStatus('ec-ps-status', `基准 pivot = ${pivot}`);
    }, spd(t));
    t += 1000;

    const work = [...arr];
    for (let j = 0; j < work.length - 1; j++) {
        const jj = j;
        State.setTimeout(() => {
            barState('ec-ps', jj, 'compare');
            explain(`② 比较 ${work[jj]} 与基准 ${pivot}：${work[jj] < pivot ? '更小，换到左区' : '不小，留在原位'}。`, 'info');
            codeHL([7]);
            if (work[jj] < pivot) {
                barState('ec-ps', jj, 'swap');
                codeHL([9, 10]);
            }
            ecStatus('ec-ps-status', `比较 ${work[jj]} vs ${pivot}`);
            setMetrics(undefined, `比较 ${jj + 1} 次`);
        }, spd(t));
        t += 800;
    }

    State.setTimeout(() => {
        explain('③ 基准归位，递归处理左右两半（此处直接展示最终排好序的结果）。', 'info');
        codeHL([13, 18]);
        arr.sort((a, b) => a - b);
        arr.forEach((v, idx) => { barValue('ec-ps', idx, v); barState('ec-ps', idx, 'sorted'); });
        ecStatus('ec-ps-status', `已排序：[${arr.join(', ')}]`);
        setMetrics(undefined, '排序完成');
    }, spd(t));
    t += 1200;

    State.setTimeout(() => {
        explain(`✓ 排好序后按每页 2 条分页：第 1 页 [${arr.slice(0,2).join(', ')}]、第 2 页 [${arr.slice(2,4).join(', ')}]、第 3 页 [${arr.slice(4,6).join(', ')}]。`, 'success');
        codeHL([26, 27]);
        if ($('ec-ps-pages')) $('ec-ps-pages').textContent = `分页：第1页[${arr.slice(0,2).join(',')}] 第2页[${arr.slice(2,4).join(',')}] 第3页[${arr.slice(4,6).join(',')}]`;
        ecStatus('ec-ps-status', '✓ 快排 + 分页切片完成');
        State.setRunning(mod, false);
    }, spd(t));
};

// ==================== M8-09 评论敏感词过滤 · Trie 匹配 ====================
Simulators.ecSensitiveFilter = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 评论敏感词过滤 · Trie 匹配 =====', 'info');
    explain('敏感词表：["bad", "ban"] 建成 Trie（共享前缀 "ba"）。评论文本："abadx"。', 'info');
    explain('从每个位置起尝试沿 Trie 匹配，走到某个敏感词结尾就把这段打码。', 'info');
    setMetrics('0', '词表 2 词', 'O(n·L)');

    const text = 'abadx'.split('');

    viz(`
        <div style="padding:12px">
            <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">评论文本（逐字符扫描）：</div>
            ${arrayCells('ec-sf', text)}
            <div style="font-size:11px;color:var(--text-muted);margin-top:10px;text-align:center">敏感词 Trie：· → b → a → {d(bad·), n(ban·)}</div>
            <div id="ec-sf-result" style="margin-top:8px;min-height:24px;text-align:center;font-family:var(--mono);font-size:16px;color:var(--pink)"></div>
            <div id="ec-sf-status" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">开始扫描...</div>
        </div>
    `);

    // 扫描步骤：i=0 'a' 不在Trie根分支；i=1 'b'->'a'->'d' 命中 bad
    const steps = [
        { desc: '① 位置 0 字符 "a"：不是 Trie 根的分支（敏感词都以 b 开头），跳过。', code: [5, 6], hl: [0], st: 'muted' },
        { desc: '② 位置 1 字符 "b"：命中 Trie 根分支 b，开始沿树匹配。', code: [8, 9], hl: [1], st: 'active' },
        { desc: '③ 继续 "a"：走 b→a，仍在 Trie 路径上。', code: [8, 9], hl: [2], st: 'active' },
        { desc: '④ 继续 "d"：走 a→d，到达 isEnd → 命中敏感词 "bad"！', code: [11], hl: [3], st: 'swap' },
        { desc: '⑤ 把位置 1~3（"bad"）打码成 "***"。', code: [12], hl: [1, 2, 3], st: 'swap' }
    ];

    steps.forEach((s, i) => {
        State.setTimeout(() => {
            explain(s.desc, i === 4 ? 'success' : 'info');
            codeHL(s.code);
            s.hl.forEach(idx => cellState('ec-sf', idx, s.st));
            if (i === 4) { [1, 2, 3].forEach(idx => cellValue('ec-sf', idx, '*')); }
            ecStatus('ec-sf-status', i === 4 ? '命中 "bad" → 打码' : `扫描位置 ${s.hl[s.hl.length - 1]}`);
            setMetrics(String(i + 1));
        }, spd(800 + i * 1100));
    });

    State.setTimeout(() => {
        explain('✓ 多个敏感词共享前缀建成一棵 Trie，一次扫描即可匹配全部词，比逐词 indexOf 高效得多。', 'success');
        if ($('ec-sf-result')) $('ec-sf-result').textContent = 'a***x';
        codeHL([4]);
        ecStatus('ec-sf-status', '✓ 过滤结果：a***x');
        State.setRunning(mod, false);
    }, spd(800 + steps.length * 1100 + 300));
};

// ==================== M8-10 下单全链路串讲 · 综合 ====================
Simulators.ecOrderPipeline = function(mod) {
    const { $, explain, State } = Utils;

    explain('===== 下单全链路串讲 · 算法如何拼成一个全栈应用 =====', 'info');
    explain('一次完整下单，会按顺序用到模块八前面学的所有结构。我们逐环点亮串起来。', 'info');
    setMetrics('0', '7 个环节', '综合');

    const stages = [
        { icon: '🔍', name: '搜索', algo: 'Trie 前缀树', detail: '输入关键词，Trie 秒出候选商品（M8-01）', code: [4] },
        { icon: '↕️', name: '排序分页', algo: '快速排序', detail: '结果按销量/价格快排后切片分页（M8-08）', code: [6] },
        { icon: '⚡', name: '读详情', algo: 'LRU + BST 索引', detail: '先查 LRU 缓存，未命中走 BST 索引回源（M8-03/07）', code: [9, 11] },
        { icon: '🎟️', name: '凑单', algo: '背包 DP', detail: '背包 DP 算最优满减组合（M8-05）', code: [14] },
        { icon: '🚦', name: '限流', algo: '环形队列', detail: '滑动窗口挡住秒杀超额请求（M8-06）', code: [16] },
        { icon: '💾', name: '落库', algo: 'BST 索引', detail: '订单写入数据库，走主键索引（M8-07）', code: [18] },
        { icon: '💡', name: '推荐', algo: '图 BFS', detail: '图 BFS 给出"买了还买"猜你喜欢（M8-04）', code: [20] }
    ];

    viz(`
        <div style="padding:12px">
            <div id="ec-op-flow" style="display:flex;flex-direction:column;gap:6px"></div>
            <div id="ec-op-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">用户点击「下单」...</div>
        </div>
    `);

    if ($('ec-op-flow')) {
        $('ec-op-flow').innerHTML = stages.map((s, i) =>
            `<div id="ec-op-s-${i}" style="display:flex;align-items:center;gap:10px;padding:7px 10px;border:1px solid var(--border);border-radius:8px;background:rgba(0,0,0,.3);opacity:.4;transition:all .3s">
                <span style="font-size:18px">${s.icon}</span>
                <span style="min-width:64px;font-size:13px;color:var(--text)">${s.name}</span>
                <span style="font-size:11px;color:var(--blue);font-family:var(--mono)">${s.algo}</span>
            </div>`
        ).join('');
    }

    stages.forEach((s, i) => {
        State.setTimeout(() => {
            explain(`${i + 1}. ${s.icon} ${s.name} → ${s.detail}`, 'info');
            codeHL(s.code);
            const el = $(`ec-op-s-${i}`);
            if (el) { el.style.opacity = '1'; el.style.borderColor = 'var(--blue)'; el.style.background = 'rgba(0,229,255,.1)'; }
            ecStatus('ec-op-status', `${s.name}：${s.algo}`);
            setMetrics(String(i + 1));
        }, spd(700 + i * 1050));
    });

    State.setTimeout(() => {
        explain('✓ 这就是「我学的算法真的拼成了一个全栈应用」：搜索/排序/缓存/推荐/凑单/限流/索引各司其职，串起一次完整下单。', 'success');
        codeHL([3]);
        ecStatus('ec-op-status', '✓ 下单完成！7 个环节 = 7 类数据结构与算法');
        State.setRunning(mod, false);
    }, spd(700 + stages.length * 1050 + 400));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
