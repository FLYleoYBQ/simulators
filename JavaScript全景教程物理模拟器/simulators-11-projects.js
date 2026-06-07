/**
 * 模块十一 · 项目实战 —— 主面板模拟器
 *
 * 对应章节：Guess My Number / Modal / Pig Game（TXT/07）、Bankist App（TXT/11+12）、
 *           Mapty（TXT/15）、Forkify（TXT/18）。
 *
 * 契约：每个函数 ≥2 条开场 explain + viz() 结构化可视化 + State.setTimeout 串 ≥3 步
 *       （每步 explain 且 codeHL 点亮对应代码行）+ 收尾 State.setRunning(mod, false)，
 *       explain ≥4 条，DOM 访问前 if($('id')) 防御，专属 id 用 pj11- 前缀。
 *
 * 可视化策略：
 *   游戏类（猜数字/Pig）用状态格子 + 分数面板演示流程；
 *   Bankist 用 arrayCells 演示 movements 计算；
 *   Mapty 用 memCells/protoChain 演示类与对象继承；
 *   Forkify 用分区块演示 MVC 数据流。
 *
 * 公共助手 spd/viz/setMetrics/memCells/arrayCells/protoChain/callStack/codeHL
 * 定义在 simulators-common.js。
 */
var Simulators = (typeof Simulators !== 'undefined' && Simulators) ? Simulators : {};

// ==================== M11-01 猜数字：游戏逻辑 ====================
Simulators.guessGameLogic = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 猜数字：游戏逻辑 =====', 'info');
    explain('在 handler 外生成秘密数与初始分数，点击时读取输入并比较。', 'info');
    setMetrics('0', '-', '游戏逻辑');

    viz(`<div style="padding:18px">
        <div style="display:flex;gap:14px;justify-content:center;margin-bottom:14px">
            <div id="pj11-secret" style="border:2px solid var(--purple);border-radius:10px;padding:12px 18px;text-align:center">
                <div style="font-size:11px;color:var(--purple)">秘密数</div>
                <div id="pj11-secret-v" style="font-family:var(--mono);font-size:20px">?</div>
            </div>
            <div id="pj11-guess" style="border:1px solid var(--border);border-radius:10px;padding:12px 18px;text-align:center">
                <div style="font-size:11px;color:var(--text-dim)">本次猜测</div>
                <div id="pj11-guess-v" style="font-family:var(--mono);font-size:20px">-</div>
            </div>
            <div id="pj11-score" style="border:1px solid var(--green);border-radius:10px;padding:12px 18px;text-align:center">
                <div style="font-size:11px;color:var(--green)">分数</div>
                <div id="pj11-score-v" style="font-family:var(--mono);font-size:20px">20</div>
            </div>
        </div>
        <div id="pj11-msg" style="padding:12px;background:rgba(0,0,0,.3);border-radius:8px;font-family:var(--mono);font-size:14px;text-align:center">Start guessing...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 在 handler 外用 Math.trunc(Math.random()*20)+1 生成 1~20 秘密数。', 'info');
        codeHL([2, 3]);
        if ($('pj11-secret-v')) $('pj11-secret-v').textContent = '17';
    }, spd(700));
    State.setTimeout(() => {
        explain('② 点击 check：Number 读取输入框值得到猜测 5。', 'info');
        codeHL([5, 6]);
        if ($('pj11-guess-v')) $('pj11-guess-v').textContent = '5';
        if ($('pj11-msg')) $('pj11-msg').textContent = '读取 guess = 5';
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 5 < 17 走 else-if：提示 Too low，分数减 1。', 'info');
        codeHL([12, 13, 14, 15]);
        if ($('pj11-msg')) { $('pj11-msg').textContent = '📉 Too low!'; $('pj11-msg').style.color = 'var(--yellow)'; }
        if ($('pj11-score-v')) $('pj11-score-v').textContent = '19';
        setMetrics('1');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ 若猜中（=== secretNumber）则提示 Correct 并显示秘密数。', 'success');
        codeHL([8, 9, 10]);
        if ($('pj11-guess-v')) $('pj11-guess-v').textContent = '17';
        if ($('pj11-msg')) { $('pj11-msg').textContent = '🎉 Correct Number!'; $('pj11-msg').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 状态存在代码变量里（而非只在 DOM），是良好实践。', 'success');
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M11-02 猜数字：最高分与 DRY 重构 ====================
Simulators.guessHighscoreDry = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 猜数字：最高分与 DRY 重构 =====', 'info');
    explain('记录最高分；把重复的显示消息抽成函数减少重复（DRY）。', 'info');
    setMetrics('0', '-', 'DRY');

    viz(`<div style="padding:18px">
        ${memCells('pj11h', [
            { name: 'score', value: '20' },
            { name: 'highscore', value: '0' }
        ])}
        <div id="pj11-dry" style="margin-top:14px;padding:12px;background:rgba(168,85,247,.12);border-radius:8px;font-family:var(--mono);font-size:12px">displayMessage(msg) —— 统一显示消息</div>
        <div id="pj11-hmsg" style="margin-top:10px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:13px;text-align:center">演示中...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① highscore 从 0 起步，第一次获胜必然刷新。', 'info');
        codeHL([2, 3, 4]); memState('pj11h', 1, 'current');
    }, spd(700));
    State.setTimeout(() => {
        explain('② DRY：把多处重复的「设置 message 文本」抽成 displayMessage。', 'info');
        codeHL([7, 8, 9]);
        if ($('pj11-dry')) $('pj11-dry').style.background = 'rgba(168,85,247,.22)';
        if ($('pj11-hmsg')) $('pj11-hmsg').textContent = 'displayMessage("🎉 Correct Number!")';
        setMetrics('1');
    }, spd(1900));
    State.setTimeout(() => {
        explain('③ 猜中时：若 score > highscore，则更新最高分。', 'info');
        codeHL([14, 15, 16, 17]);
        memValue('pj11h', 1, '20'); memState('pj11h', 1, 'done');
        if ($('pj11-hmsg')) $('pj11-hmsg').textContent = 'score(20) > highscore(0) → highscore = 20';
        setMetrics('2');
    }, spd(3100));
    State.setTimeout(() => {
        explain('④ Play again：重置 score 与秘密数，但保留 highscore。', 'info');
        codeHL([23, 24, 25, 26, 27]);
        memValue('pj11h', 0, '20'); memState('pj11h', 0, 'change');
        if ($('pj11-hmsg')) $('pj11-hmsg').textContent = 'score 重置为 20，highscore 保留 20';
        setMetrics('3');
    }, spd(4300));
    State.setTimeout(() => {
        explain('✓ 抽取重复逻辑（DRY）让代码更易读、易维护。', 'success');
        State.setRunning(mod, false);
    }, spd(5500));
};

// ==================== M11-03 模态窗口（classList 显隐） ====================
Simulators.modalWindow = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== 模态窗口（classList 显隐） =====', 'info');
    explain('用 classList 增删 hidden 类显隐弹窗与遮罩，三种方式关闭。', 'info');
    setMetrics('0', '-', 'classList');

    viz(`<div style="padding:18px;position:relative;min-height:160px">
        <div id="pj11-overlay" style="position:absolute;inset:8px;background:rgba(0,0,0,.45);border-radius:8px;opacity:0;transition:opacity .3s"></div>
        <div id="pj11-modal" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(.8);opacity:0;border:1px solid var(--blue);border-radius:10px;padding:18px;background:var(--bg);text-align:center;transition:all .3s;z-index:2">
            <div style="font-size:13px;color:var(--blue)">📋 Modal</div>
            <div style="font-size:11px;color:var(--text-dim);margin-top:6px">弹窗内容</div>
        </div>
        <div id="pj11-modal-msg" style="position:absolute;bottom:8px;left:8px;right:8px;text-align:center;font-family:var(--mono);font-size:12px;color:var(--text-dim);z-index:3">点击「Show modal」</div>
    </div>`);

    State.setTimeout(() => {
        explain('① openModal：modal/overlay.classList.remove("hidden") 显示。', 'info');
        codeHL([7, 8, 9, 10]);
        if ($('pj11-modal')) { $('pj11-modal').style.opacity = '1'; $('pj11-modal').style.transform = 'translate(-50%,-50%) scale(1)'; }
        if ($('pj11-overlay')) $('pj11-overlay').style.opacity = '1';
        if ($('pj11-modal-msg')) $('pj11-modal-msg').textContent = 'remove("hidden") → 弹窗显示';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 三个打开按钮在循环里共用同一个 openModal 函数。', 'info');
        codeHL([16, 17, 18]); setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ closeModal：classList.add("hidden")；点关闭按钮或遮罩都触发。', 'info');
        codeHL([11, 12, 13, 14]);
        if ($('pj11-modal')) { $('pj11-modal').style.opacity = '0'; $('pj11-modal').style.transform = 'translate(-50%,-50%) scale(.8)'; }
        if ($('pj11-overlay')) $('pj11-overlay').style.opacity = '0';
        if ($('pj11-modal-msg')) $('pj11-modal-msg').textContent = 'add("hidden") → 弹窗隐藏';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ Esc 键：用 classList.contains 判断可见时才关闭。', 'info');
        codeHL([21, 22, 23]);
        if ($('pj11-modal-msg')) $('pj11-modal-msg').textContent = 'keydown Escape + contains("hidden") 判断';
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 增删 class 是改变页面外观的主流方式，比直接改 style 更优。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-04 Pig Game：掷骰与玩家切换 ====================
Simulators.pigGameRoll = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Pig Game：掷骰与玩家切换 =====', 'info');
    explain('随机掷骰累加回合分；掷到 1 则切换玩家、回合分清零。', 'info');
    setMetrics('0', '-', '状态机');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:12px;justify-content:center;margin-bottom:14px">
            <div id="pj11-p0" style="flex:1;border:2px solid var(--blue);border-radius:10px;padding:10px;text-align:center;transition:all .3s">
                <div style="font-size:12px;color:var(--blue)">Player 0 ▶</div>
                <div style="font-size:11px;color:var(--text-dim)">总分 <span id="pj11-s0">0</span></div>
                <div style="margin-top:4px;font-family:var(--mono);font-size:18px">本回合 <span id="pj11-c0">0</span></div>
            </div>
            <div id="pj11-p1" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:10px;text-align:center;opacity:.6;transition:all .3s">
                <div style="font-size:12px;color:var(--text-dim)">Player 1</div>
                <div style="font-size:11px;color:var(--text-dim)">总分 <span id="pj11-s1">0</span></div>
                <div style="margin-top:4px;font-family:var(--mono);font-size:18px">本回合 <span id="pj11-c1">0</span></div>
            </div>
        </div>
        <div id="pj11-dice" style="text-align:center;font-size:30px">🎲</div>
        <div id="pj11-roll-msg" style="margin-top:8px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">点击 Roll dice</div>
    </div>`);

    State.setTimeout(() => {
        explain('① init() 初始化：scores=[0,0]、currentScore=0、activePlayer=0、playing=true。', 'info');
        codeHL([4, 5, 6, 7, 8]);
    }, spd(800));
    State.setTimeout(() => {
        explain('② 掷骰：Math.trunc(Math.random()*6)+1，得到 4，显示对应骰子图。', 'info');
        codeHL([22, 23]);
        if ($('pj11-dice')) $('pj11-dice').textContent = '🎲 4';
        if ($('pj11-roll-msg')) $('pj11-roll-msg').textContent = 'dice = 4（非 1）';
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ dice !== 1：把 4 累加到当前玩家回合分。', 'info');
        codeHL([24, 25, 26]);
        if ($('pj11-c0')) $('pj11-c0').textContent = '4';
        setMetrics('1');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 若掷到 1 则 switchPlayer：回合分清零并切换激活玩家。', 'warn');
        codeHL([12, 13, 14, 15, 16, 17, 18]);
        if ($('pj11-dice')) $('pj11-dice').textContent = '🎲 1';
        if ($('pj11-c0')) $('pj11-c0').textContent = '0';
        if ($('pj11-p0')) { $('pj11-p0').style.opacity = '.6'; $('pj11-p0').style.borderColor = 'var(--border)'; }
        if ($('pj11-p1')) { $('pj11-p1').style.opacity = '1'; $('pj11-p1').style.borderColor = 'var(--blue)'; }
        if ($('pj11-roll-msg')) $('pj11-roll-msg').textContent = '掷到 1 → 切换到 Player 1';
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 用全局状态变量驱动游戏，事件 handler 只负责改状态与刷新 UI。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-05 Pig Game：保存分数与重置 ====================
Simulators.pigGameHoldReset = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Pig Game：保存分数与重置 =====', 'info');
    explain('hold 把回合分累加到总分并判胜负；new 调用 init 重置。', 'info');
    setMetrics('0', '-', '游戏循环');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:12px;justify-content:center;margin-bottom:12px">
            <div id="pj11-hp0" style="flex:1;border:2px solid var(--blue);border-radius:10px;padding:10px;text-align:center;transition:all .3s">
                <div style="font-size:12px;color:var(--blue)">Player 0</div>
                <div style="margin-top:4px;font-family:var(--mono);font-size:20px">总分 <span id="pj11-hs0">88</span></div>
                <div style="font-size:11px;color:var(--text-dim)">本回合 <span id="pj11-hc0">14</span></div>
            </div>
            <div id="pj11-hp1" style="flex:1;border:1px solid var(--border);border-radius:10px;padding:10px;text-align:center;opacity:.6">
                <div style="font-size:12px;color:var(--text-dim)">Player 1</div>
                <div style="margin-top:4px;font-family:var(--mono);font-size:20px">总分 <span id="pj11-hs1">0</span></div>
            </div>
        </div>
        <div id="pj11-hold-msg" style="padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">点击 Hold</div>
    </div>`);

    State.setTimeout(() => {
        explain('① hold：scores[activePlayer] += currentScore（88 + 14 = 102）。', 'info');
        codeHL([4, 5, 6, 7]);
        if ($('pj11-hs0')) $('pj11-hs0').textContent = '102';
        if ($('pj11-hc0')) $('pj11-hc0').textContent = '0';
        if ($('pj11-hold-msg')) $('pj11-hold-msg').textContent = '回合分 14 累加到总分 → 102';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 判胜：scores >= 100 则 playing=false，标记胜者。', 'success');
        codeHL([10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
        if ($('pj11-hp0')) { $('pj11-hp0').style.borderColor = 'var(--green)'; $('pj11-hp0').style.background = 'rgba(34,197,94,.15)'; }
        if ($('pj11-hold-msg')) { $('pj11-hold-msg').textContent = '🏆 102 >= 100 → Player 0 获胜！'; $('pj11-hold-msg').style.color = 'var(--green)'; }
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 未达 100 则 switchPlayer，继续游戏循环。', 'info');
        codeHL([20, 21]);
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ New game：btn--new 绑定 init，重置 scores/currentScore/UI。', 'info');
        codeHL([25, 26]);
        if ($('pj11-hs0')) $('pj11-hs0').textContent = '0';
        if ($('pj11-hp0')) { $('pj11-hp0').style.borderColor = 'var(--blue)'; $('pj11-hp0').style.background = 'transparent'; }
        if ($('pj11-hold-msg')) { $('pj11-hold-msg').textContent = 'init() → 所有状态重置为 0'; $('pj11-hold-msg').style.color = 'var(--text-dim)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ hold/roll/new 三个事件共同构成完整游戏循环。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-06 Bankist App：实现登录 ====================
Simulators.bankistLogin = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Bankist App：实现登录 =====', 'info');
    explain('用 find 按 username 查账户，可选链校验 PIN，成功则显示界面。', 'info');
    setMetrics('0', '-', '登录流程');

    viz(`<div style="padding:16px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:8px">accounts 数组（按 username 查找）</div>
        ${arrayCells('pj11lg', ["{js,1111}", "{jd,2222}", "{stw,3333}", "{ss,4444}"], { showIndex: false })}
        <div id="pj11-lg-input" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">输入 username=js, pin=1111</div>
        <div id="pj11-lg-ui" style="margin-top:10px;padding:12px;border:1px solid var(--border);border-radius:8px;text-align:center;opacity:.35;transition:all .4s">🏦 应用界面（opacity 0 → 100）</div>
    </div>`);

    State.setTimeout(() => {
        explain('① e.preventDefault 阻止表单提交导致页面刷新。', 'info');
        codeHL([4, 5]);
        if ($('pj11-lg-input')) $('pj11-lg-input').style.color = 'var(--blue)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② accounts.find 按 username 找到对应账户对象。', 'info');
        codeHL([6, 7, 8]);
        cellState('pj11lg', 0, 'done');
        if ($('pj11-lg-input')) $('pj11-lg-input').textContent = "find(acc => acc.username === 'js') → 命中";
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 可选链 currentAccount?.pin 校验 PIN，账户不存在也不报错。', 'info');
        codeHL([10, 11]);
        if ($('pj11-lg-input')) $('pj11-lg-input').textContent = "currentAccount?.pin === 1111 → true";
        setMetrics('1');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 校验通过：显示欢迎语、把 containerApp opacity 设为 100、清空输入。', 'success');
        codeHL([12, 13, 14, 15, 16, 17, 18, 19, 20]);
        if ($('pj11-lg-ui')) { $('pj11-lg-ui').style.opacity = '1'; $('pj11-lg-ui').style.borderColor = 'var(--green)'; $('pj11-lg-ui').textContent = '🏦 Welcome back, Jonas（界面已显示）'; }
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ currentAccount 定义在 handler 外，供转账等其他功能复用。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-07 Bankist App：实现转账 ====================
Simulators.bankistTransfer = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Bankist App：实现转账 =====', 'info');
    explain('校验金额/余额/收款人后，双方 movements 各推一条记录。', 'info');
    setMetrics('0', '-', '转账');

    viz(`<div style="padding:16px">
        <div style="font-size:12px;color:var(--blue);margin-bottom:6px">currentAccount.movements</div>
        ${arrayCells('pj11tf', ['200', '450', '-400', '3000'], { showIndex: false })}
        <div style="font-size:12px;color:var(--green);margin:10px 0 6px">receiverAcc.movements</div>
        ${arrayCells('pj11rc', ['500', '-200', '70'], { showIndex: false })}
        <div id="pj11-tf-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">转账 100 给 jd</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 读取金额 amount 与收款账户 receiverAcc（再次用 find）。', 'info');
        codeHL([4, 5, 6, 7, 8]);
        if ($('pj11-tf-msg')) $('pj11-tf-msg').textContent = 'amount = 100, receiverAcc = jd';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 校验：金额>0、收款人存在、余额充足、且不是自己。', 'info');
        codeHL([11, 12, 13, 14, 15, 16]);
        if ($('pj11-tf-msg')) $('pj11-tf-msg').textContent = 'amount>0 && balance>=amount && 收款人!==自己 → 通过';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 自己 movements.push(-100)：增加一条负数记录。', 'info');
        codeHL([17]);
        cellState('pj11tf', 3, 'change'); cellValue('pj11tf', 3, '-100');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 对方 movements.push(100)：增加一条正数记录，再 updateUI。', 'success');
        codeHL([18, 19]);
        cellState('pj11rc', 2, 'done'); cellValue('pj11rc', 2, '+100');
        if ($('pj11-tf-msg')) { $('pj11-tf-msg').textContent = '双方 movements 已更新 → updateUI 刷新'; $('pj11-tf-msg').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 两个账户是堆中同一批对象的引用，改 movements 直接生效。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-08 Bankist App：日期与倒计时登出 ====================
Simulators.bankistDatesLogout = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Bankist App：日期与倒计时登出 =====', 'info');
    explain('用计时器每秒递减，到 0 自动登出；用 Intl 本地化日期。', 'info');
    setMetrics('0', '-', '计时器');

    viz(`<div style="padding:18px;text-align:center">
        <div style="font-size:12px;color:var(--text-dim)">交易日期（Intl 格式化）</div>
        <div id="pj11-date" style="font-family:var(--mono);font-size:14px;margin:6px 0 16px">--/--/----</div>
        <div style="font-size:12px;color:var(--text-dim)">退出登录倒计时</div>
        <div id="pj11-timer" style="font-family:var(--mono);font-size:34px;color:var(--yellow);margin-top:6px">02:00</div>
        <div id="pj11-to-msg" style="margin-top:14px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px">计时中...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用 Intl.DateTimeFormat 把当前日期本地化显示。', 'info');
        codeHL([20, 21]);
        if ($('pj11-date')) $('pj11-date').textContent = '11/20/2025';
    }, spd(800));
    State.setTimeout(() => {
        explain('② tick：把秒数拆成 min/sec 并用 padStart(2,"0") 补零格式化。', 'info');
        codeHL([3, 4, 5, 6]);
        if ($('pj11-timer')) $('pj11-timer').textContent = '01:59';
        if ($('pj11-to-msg')) $('pj11-to-msg').textContent = 'String(min).padStart(2,"0") → "01:59"';
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 用计时器每秒调用 tick；先立即执行一次避免首秒延迟。', 'info');
        codeHL([14, 15, 16, 17]);
        if ($('pj11-timer')) $('pj11-timer').textContent = '00:03';
        setMetrics('1');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 到 0 时 clearInterval 停表，opacity 归零并登出。', 'warn');
        codeHL([7, 8, 9, 10, 11]);
        if ($('pj11-timer')) { $('pj11-timer').textContent = '00:00'; $('pj11-timer').style.color = 'var(--pink)'; }
        if ($('pj11-to-msg')) { $('pj11-to-msg').textContent = '到 0 → 自动登出 (opacity = 0)'; $('pj11-to-msg').style.color = 'var(--pink)'; }
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ time-- 放在判断之后，确保恰好在 0 秒登出；转账/贷款会重置计时。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-09 Mapty：项目概览与规划 ====================
Simulators.maptyPlanning = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：项目概览与规划 =====', 'info');
    explain('用户故事 → 功能 → 流程图 → 架构，四步规划一个 Web 项目。', 'info');
    setMetrics('0', '-', '项目规划');

    viz(`<div style="padding:14px;display:flex;flex-direction:column;gap:10px">
        <div id="pj11-pl-0" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;opacity:.4;transition:all .3s">① 用户故事 User Stories：作为[用户]，我想[动作]，以便[收益]</div>
        <div id="pj11-pl-1" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;opacity:.4;transition:all .3s">② 功能 Features：从用户故事拆出具体功能</div>
        <div id="pj11-pl-2" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;opacity:.4;transition:all .3s">③ 流程图 Flowchart：事件 → 动作 → 数据/界面更新</div>
        <div id="pj11-pl-3" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;opacity:.4;transition:all .3s">④ 架构 Architecture：如何组织代码</div>
    </div>`);

    const steps = [
        { i: 0, line: [3, 4, 5, 6, 7], t: '用户故事描述需求' },
        { i: 1, line: 9, t: '功能：定位/记录/列表/持久化' },
        { i: 2, line: 11, t: '流程图把功能落到事件流' },
        { i: 3, line: 13, t: '架构：用 class App 集中管理' }
    ];
    steps.forEach((s, k) => {
        State.setTimeout(() => {
            explain(`${['①','②','③','④'][k]} ${s.t}`, 'info');
            codeHL(s.line);
            if ($('pj11-pl-' + s.i)) { $('pj11-pl-' + s.i).style.opacity = '1'; $('pj11-pl-' + s.i).style.borderColor = 'var(--blue)'; }
            setMetrics(String(k + 1));
        }, spd(700 + k * 1100));
    });
    State.setTimeout(() => {
        explain('✓ 规划先行能避免边写边乱，让大项目可控可维护。', 'success');
        codeHL(15);
        State.setRunning(mod, false);
    }, spd(700 + steps.length * 1100));
};

// ==================== M11-10 Mapty：使用 Geolocation API ====================
Simulators.maptyGeolocation = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：使用 Geolocation API =====', 'info');
    explain('navigator.geolocation.getCurrentPosition 取经纬度，含成功/失败回调。', 'info');
    setMetrics('0', '-', '定位');

    viz(`<div style="padding:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div id="pj11-geo-app" style="flex:1;border:1px solid var(--blue);border-radius:8px;padding:12px;text-align:center">
                <div style="color:var(--blue);font-size:12px">📱 应用</div>
                <div id="pj11-geo-st" style="font-size:11px;margin-top:6px;color:var(--text-dim)">请求定位...</div>
            </div>
            <div style="color:var(--text-muted)">⟷</div>
            <div id="pj11-geo-api" style="flex:1;border:1px solid var(--purple);border-radius:8px;padding:12px;text-align:center">
                <div style="color:var(--purple);font-size:12px">🛰 Geolocation API</div>
            </div>
        </div>
        ${memCells('pj11geo', [{ name: 'latitude', value: '?' }, { name: 'longitude', value: '?' }])}
    </div>`);

    State.setTimeout(() => {
        explain('① 先用 if(navigator.geolocation) 做老浏览器兼容判断。', 'info');
        codeHL(2);
        if ($('pj11-geo-st')) $('pj11-geo-st').textContent = '检查 API 是否可用';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 调用 getCurrentPosition，传入成功与失败两个回调。', 'info');
        codeHL([3, 4]);
        if ($('pj11-geo-st')) $('pj11-geo-st').textContent = '弹出权限请求...';
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 成功回调里解构 position.coords 得到 latitude/longitude。', 'success');
        codeHL([5, 6, 7]);
        memValue('pj11geo', 0, '40.71'); memState('pj11geo', 0, 'done');
        memValue('pj11geo', 1, '-74.0'); memState('pj11geo', 1, 'done');
        setMetrics('1');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 拼出谷歌地图链接验证坐标；失败回调里 alert 提示。', 'info');
        codeHL([9, 13, 14]);
        if ($('pj11-geo-st')) { $('pj11-geo-st').textContent = '坐标已获取 ✓'; $('pj11-geo-st').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ Geolocation 是浏览器 API 之一，拿到坐标后即可加载地图。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-11 Mapty：用 Leaflet 显示地图 ====================
Simulators.maptyLeafletMap = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：用 Leaflet 显示地图 =====', 'info');
    explain('引入第三方库 Leaflet，在坐标处渲染由瓦片组成的交互地图。', 'info');
    setMetrics('0', '-', 'Leaflet');

    viz(`<div style="padding:16px">
        <div id="pj11-lf-map" style="border:1px solid var(--border);border-radius:10px;height:140px;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;padding:4px;background:rgba(0,0,0,.3)">
            ${Array.from({ length: 8 }).map((_, i) => `<div id="pj11-tile-${i}" style="background:rgba(0,229,255,.05);border-radius:3px;transition:all .3s"></div>`).join('')}
        </div>
        <div id="pj11-lf-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">等待加载地图...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 在 HTML head 引入 leaflet.css 与 leaflet.js（用 defer 保序）。', 'info');
        codeHL([1, 2]);
        if ($('pj11-lf-msg')) $('pj11-lf-msg').textContent = '加载 leaflet 库（暴露全局 L）';
    }, spd(800));
    State.setTimeout(() => {
        explain('② L.map("map").setView(coords, 13)：在容器渲染地图，13 为缩放级别。', 'info');
        codeHL([3, 4, 5, 8]);
        if ($('pj11-lf-msg')) $('pj11-lf-msg').textContent = 'L.map("map").setView(coords, 13)';
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ L.tileLayer 加载瓦片图层：地图由一格格 tile 拼成。', 'info');
        codeHL([10, 11, 12, 13]);
        ['pj11-tile-0', 'pj11-tile-1', 'pj11-tile-2', 'pj11-tile-3', 'pj11-tile-4', 'pj11-tile-5', 'pj11-tile-6', 'pj11-tile-7'].forEach((id, k) => {
            State.setTimeout(() => { if ($(id)) $(id).style.background = 'rgba(0,229,255,.18)'; }, spd(120 * k));
        });
        setMetrics('1');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ L.marker(coords).addTo(map) 在坐标处放标记并弹出提示。', 'success');
        codeHL([15, 16]);
        if ($('pj11-lf-msg')) { $('pj11-lf-msg').textContent = '📍 marker 已添加：You are here!'; $('pj11-lf-msg').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(4600));
    State.setTimeout(() => {
        explain('✓ L 是 Leaflet 暴露的全局命名空间，可被后续脚本访问。', 'success');
        State.setRunning(mod, false);
    }, spd(5800));
};

// ==================== M11-12 Mapty：显示地图标记 ====================
Simulators.maptyMapMarker = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：显示地图标记 =====', 'info');
    explain('监听 Leaflet 的地图点击事件，在点击坐标处放置标记与弹出框。', 'info');
    setMetrics('0', '-', '地图交互');

    viz(`<div style="padding:16px">
        <div id="pj11-mk-map" style="position:relative;border:1px solid var(--border);border-radius:10px;height:150px;background:rgba(0,229,255,.05);overflow:hidden">
            <div id="pj11-mk-pin" style="position:absolute;left:55%;top:45%;font-size:24px;opacity:0;transform:translate(-50%,-100%) scale(.5);transition:all .4s">📍</div>
            <div id="pj11-mk-pop" style="position:absolute;left:55%;top:30%;transform:translate(-50%,0);opacity:0;border:1px solid var(--blue);border-radius:6px;padding:4px 8px;font-size:11px;background:var(--bg);transition:all .4s">Workout</div>
        </div>
        <div id="pj11-mk-msg" style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">点击地图任意处</div>
    </div>`);

    State.setTimeout(() => {
        explain('① map.on("click", cb)：注册 Leaflet 地图点击事件。', 'info');
        codeHL([4, 5]);
        if ($('pj11-mk-msg')) $('pj11-mk-msg').textContent = 'map.on("click", ...) 已注册';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 从 mapEvent.latlng 解构出点击处的 lat/lng 坐标。', 'info');
        codeHL(6);
        if ($('pj11-mk-msg')) $('pj11-mk-msg').textContent = '{ lat, lng } = mapEvent.latlng';
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ L.marker([lat,lng]).addTo(map) 在点击处添加标记。', 'success');
        codeHL([7, 8]);
        if ($('pj11-mk-pin')) { $('pj11-mk-pin').style.opacity = '1'; $('pj11-mk-pin').style.transform = 'translate(-50%,-100%) scale(1)'; }
        setMetrics('1');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ bindPopup 配置弹出框：autoClose/closeOnClick 为 false 保持常开。', 'info');
        codeHL([9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
        if ($('pj11-mk-pop')) { $('pj11-mk-pop').style.opacity = '1'; $('pj11-mk-pop').style.transform = 'translate(-50%,-10px)'; }
        if ($('pj11-mk-msg')) { $('pj11-mk-msg').textContent = '标记 + 弹出框已显示'; $('pj11-mk-msg').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 点击坐标驱动标记渲染，是后续记录锻炼的基础。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-13 Mapty：渲染锻炼输入表单 ====================
Simulators.maptyRenderForm = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：渲染锻炼输入表单 =====', 'info');
    explain('点击地图显示表单并聚焦；切换类型时切换步频/海拔字段。', 'info');
    setMetrics('0', '-', '表单交互');

    viz(`<div style="padding:16px">
        <div id="pj11-fm" style="border:1px solid var(--border);border-radius:8px;padding:12px;opacity:.4;transition:all .3s">
            <div style="display:flex;gap:8px;margin-bottom:8px">
                <div style="flex:1;font-size:11px;color:var(--text-dim)">Type: <span id="pj11-fm-type" style="color:var(--blue)">Running</span></div>
                <div style="flex:1;font-size:11px;color:var(--text-dim)">Distance</div>
            </div>
            <div id="pj11-fm-cad" style="font-size:11px;color:var(--green);padding:4px;border-radius:4px;background:rgba(34,197,94,.1)">Cadence（步频）— 跑步显示</div>
            <div id="pj11-fm-ele" style="font-size:11px;color:var(--yellow);padding:4px;border-radius:4px;margin-top:4px;display:none">Elevation（海拔）— 骑行显示</div>
        </div>
        <div id="pj11-fm-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">等待点击地图</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 点击地图：form.classList.remove("hidden") 显示表单。', 'info');
        codeHL([5, 6, 7]);
        if ($('pj11-fm')) { $('pj11-fm').style.opacity = '1'; $('pj11-fm').style.borderColor = 'var(--blue)'; }
        if ($('pj11-fm-msg')) $('pj11-fm-msg').textContent = '表单已显示';
    }, spd(800));
    State.setTimeout(() => {
        explain('② inputDistance.focus()：自动聚焦距离输入框，提升体验。', 'info');
        codeHL(8);
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ inputType 绑定 change 事件，监听运动类型切换。', 'info');
        codeHL([11, 12]);
        if ($('pj11-fm-type')) $('pj11-fm-type').textContent = 'Cycling';
        if ($('pj11-fm-msg')) $('pj11-fm-msg').textContent = '切换为 Cycling';
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 用 closest(".form__row").classList.toggle 切换两个字段显隐。', 'info');
        codeHL([13, 14, 15, 16, 17, 18]);
        if ($('pj11-fm-cad')) $('pj11-fm-cad').style.display = 'none';
        if ($('pj11-fm-ele')) $('pj11-fm-ele').style.display = 'block';
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 跑步显示步频、骑行显示海拔，表单随类型动态变化。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-14 Mapty：项目架构与重构 ====================
Simulators.maptyArchitecture = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：项目架构与重构 =====', 'info');
    explain('用 class App 把状态与方法集中，constructor 里加载并绑定事件。', 'info');
    setMetrics('0', '-', 'OOP 架构');

    viz(`<div style="padding:16px">
        <div style="border:2px dashed var(--purple);border-radius:10px;padding:12px">
            <div style="color:var(--purple);font-size:13px;margin-bottom:8px;text-align:center">class App</div>
            ${memCells('pj11arch', [
                { name: '#map', value: '私有', kind: '字段' },
                { name: '#mapEvent', value: '私有', kind: '字段' },
                { name: '#workouts', value: '[]', kind: '字段' }
            ])}
            <div id="pj11-arch-ctor" style="margin-top:10px;padding:8px;border:1px solid var(--border);border-radius:6px;font-family:var(--mono);font-size:11px;text-align:center;transition:all .3s">constructor() { ... }</div>
        </div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用 # 声明私有字段：#map、#mapEvent、#workouts。', 'info');
        codeHL([2, 3, 4, 5]);
        memState('pj11arch', 0, 'key'); memState('pj11arch', 1, 'key'); memState('pj11arch', 2, 'key');
    }, spd(800));
    State.setTimeout(() => {
        explain('② constructor 在 new App() 时立即执行 _getPosition 加载定位。', 'info');
        codeHL([7, 8]);
        if ($('pj11-arch-ctor')) { $('pj11-arch-ctor').style.borderColor = 'var(--blue)'; $('pj11-arch-ctor').textContent = 'constructor → this._getPosition()'; }
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 事件绑定也放进 constructor；注意用 bind 修正 this 指向实例。', 'warn');
        codeHL([9, 10, 11]);
        if ($('pj11-arch-ctor')) $('pj11-arch-ctor').textContent = 'form.addEventListener(submit, this._newWorkout.bind(this))';
        setMetrics('1');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ getCurrentPosition 的回调里 this 默认 undefined，同样需 bind。', 'info');
        codeHL([14, 15, 16, 17]);
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ const app = new App() 启动应用，状态与行为都收纳进类。', 'success');
        codeHL(24);
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-15 Mapty：用类管理锻炼数据 ====================
Simulators.maptyWorkoutClasses = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：用类管理锻炼数据 =====', 'info');
    explain('Workout 父类放公共数据，Running/Cycling 子类继承并算配速/速度。', 'info');
    setMetrics('0', '-', '类继承');

    viz(`<div style="padding:12px">
        <div style="text-align:center;color:var(--text-dim);font-size:12px;margin-bottom:8px">类继承关系（沿原型链向上委托）</div>
        ${protoChain('pj11wc', ['running 实例（pace）', 'Running.prototype（calcPace）', 'Workout.prototype（公共）', 'Object.prototype'])}
        <div id="pj11-wc-msg" style="margin-top:10px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-family:var(--mono);font-size:12px;text-align:center">演示继承</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 父类 Workout：date、id、coords、distance、duration 等公共数据。', 'info');
        codeHL([2, 3, 4, 5, 6, 7, 8]);
        protoState('pj11wc', 2, 'current');
    }, spd(800));
    State.setTimeout(() => {
        explain('② Running extends Workout，super 把公共数据交给父类初始化。', 'info');
        codeHL([12, 13, 14, 15, 16]);
        protoState('pj11wc', 1, 'current');
        if ($('pj11-wc-msg')) $('pj11-wc-msg').textContent = 'super(coords, distance, duration)';
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 子类构造里直接调 calcPace 计算配速（分钟/公里）。', 'info');
        codeHL([17, 19, 20, 21]);
        protoState('pj11wc', 0, 'done');
        if ($('pj11-wc-msg')) $('pj11-wc-msg').textContent = 'pace = duration / distance';
        setMetrics('1');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ Cycling 同理，calcSpeed 算速度（公里/小时，时长先 /60）。', 'info');
        codeHL([25, 27, 32, 33, 34]);
        if ($('pj11-wc-msg')) $('pj11-wc-msg').textContent = 'speed = distance / (duration / 60)';
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 实例方法 calcPace 来自原型链委托，体现 OOP 继承的威力。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-16 Mapty：创建新锻炼 ====================
Simulators.maptyNewWorkout = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：创建新锻炼 =====', 'info');
    explain('校验输入 → 按类型建对象 → 入 #workouts 数组 → 放地图标记。', 'info');
    setMetrics('0', '-', '对象创建');

    viz(`<div style="padding:14px;display:flex;flex-direction:column;gap:8px">
        <div id="pj11-nw-0" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;opacity:.4;transition:all .3s">① 校验：validInputs + allPositive</div>
        <div id="pj11-nw-1" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;opacity:.4;transition:all .3s">② 按 type 建 Running / Cycling 对象</div>
        <div id="pj11-nw-2" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;opacity:.4;transition:all .3s">③ this.#workouts.push(workout)</div>
        <div id="pj11-nw-3" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;opacity:.4;transition:all .3s">④ _renderWorkoutMarker(workout)</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用 every 配合 Number.isFinite 与 >0 校验所有输入。', 'info');
        codeHL([3, 4, 5, 6]);
        if ($('pj11-nw-0')) { $('pj11-nw-0').style.opacity = '1'; $('pj11-nw-0').style.borderColor = 'var(--blue)'; }
    }, spd(800));
    State.setTimeout(() => {
        explain('② type === "running" 则 new Running，否则 new Cycling。', 'info');
        codeHL([14, 15, 16, 17, 18, 20, 21, 22, 23, 24]);
        if ($('pj11-nw-1')) { $('pj11-nw-1').style.opacity = '1'; $('pj11-nw-1').style.borderColor = 'var(--purple)'; }
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 把新建的 workout 推入私有数组 #workouts。', 'info');
        codeHL(26);
        if ($('pj11-nw-2')) { $('pj11-nw-2').style.opacity = '1'; $('pj11-nw-2').style.borderColor = 'var(--green)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 调 _renderWorkoutMarker 在地图对应坐标渲染标记。', 'info');
        codeHL(27);
        if ($('pj11-nw-3')) { $('pj11-nw-3').style.opacity = '1'; $('pj11-nw-3').style.borderColor = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 校验失败时 return alert 提前退出，避免脏数据入库。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-17 Mapty：渲染锻炼列表 ====================
Simulators.maptyRenderList = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：渲染锻炼列表 =====', 'info');
    explain('用模板字符串按类型拼出列表项 HTML，插到表单后面。', 'info');
    setMetrics('0', '-', '数据渲染');

    viz(`<div style="padding:16px">
        <div id="pj11-rl-li" style="border-left:4px solid var(--green);border-radius:0 8px 8px 0;padding:10px;background:rgba(0,0,0,.25);opacity:.4;transition:all .3s">
            <div id="pj11-rl-title" style="font-size:12px;color:var(--text-dim)">workout 标题</div>
            <div id="pj11-rl-detail" style="font-family:var(--mono);font-size:12px;margin-top:6px">距离 / 单位</div>
        </div>
        <div id="pj11-rl-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">生成列表项 HTML</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用模板字符串拼出 li 公共部分，data-id 绑定 workout.id。', 'info');
        codeHL([3, 4, 5, 6, 7, 8, 9, 10]);
        if ($('pj11-rl-li')) $('pj11-rl-li').style.opacity = '1';
        if ($('pj11-rl-title')) $('pj11-rl-title').textContent = 'Running on April 14';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 跑步类型追加配速字段 pace.toFixed(1) min/km。', 'info');
        codeHL([12, 13, 14, 15, 16, 17]);
        if ($('pj11-rl-li')) $('pj11-rl-li').style.borderLeftColor = 'var(--green)';
        if ($('pj11-rl-detail')) $('pj11-rl-detail').textContent = '🏃 5.2 km · 4.6 min/km';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 骑行类型追加速度字段 speed.toFixed(1) km/h。', 'info');
        codeHL([19, 20, 21, 22, 23, 24]);
        if ($('pj11-rl-li')) $('pj11-rl-li').style.borderLeftColor = 'var(--yellow)';
        if ($('pj11-rl-detail')) $('pj11-rl-detail').textContent = '🚴 27 km · 17.1 km/h';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ form.insertAdjacentHTML("afterend", html) 把列表项插到表单后。', 'success');
        codeHL(26);
        if ($('pj11-rl-msg')) { $('pj11-rl-msg').textContent = 'insertAdjacentHTML("afterend") 渲染完成'; $('pj11-rl-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 按类型条件拼接字段，是数据驱动渲染的典型做法。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-18 Mapty：点击移动到标记 ====================
Simulators.maptyMoveMarker = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：点击移动到标记 =====', 'info');
    explain('事件委托 + closest 定位列表项，用 setView 平移地图到坐标。', 'info');
    setMetrics('0', '-', '列表联动');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:12px">
            <div style="flex:1">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">侧边栏列表</div>
                <div id="pj11-mm-li" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-size:12px;transition:all .3s">🏃 Running（data-id=001）</div>
            </div>
            <div style="flex:1">
                <div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">地图</div>
                <div id="pj11-mm-map" style="position:relative;border:1px solid var(--border);border-radius:6px;height:90px;background:rgba(0,229,255,.05)">
                    <div id="pj11-mm-pin" style="position:absolute;left:30%;top:60%;font-size:18px;transition:all .6s">📍</div>
                </div>
            </div>
        </div>
        <div id="pj11-mm-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">点击列表项</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 在父容器 containerWorkouts 上监听 click（事件委托）。', 'info');
        codeHL([2, 3]);
        if ($('pj11-mm-li')) { $('pj11-mm-li').style.borderColor = 'var(--blue)'; $('pj11-mm-li').style.background = 'rgba(0,229,255,.12)'; }
    }, spd(800));
    State.setTimeout(() => {
        explain('② e.target.closest(".workout") 找到被点的列表项；守卫空白点击。', 'info');
        codeHL([4, 5]);
        if ($('pj11-mm-msg')) $('pj11-mm-msg').textContent = 'closest(".workout") → 命中列表项';
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 用 workoutEl.dataset.id 在 #workouts 数组里 find 出对象。', 'info');
        codeHL([8, 9, 10]);
        if ($('pj11-mm-msg')) $('pj11-mm-msg').textContent = 'find(work => work.id === dataset.id)';
        setMetrics('1');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ map.setView(workout.coords, 13, {animate}) 平移到该坐标。', 'success');
        codeHL([13, 14, 15, 16]);
        if ($('pj11-mm-pin')) { $('pj11-mm-pin').style.left = '60%'; $('pj11-mm-pin').style.top = '40%'; }
        if ($('pj11-mm-msg')) { $('pj11-mm-msg').textContent = 'setView 平移地图到锻炼坐标'; $('pj11-mm-msg').style.color = 'var(--green)'; }
        setMetrics('2');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ data-id 把 DOM 与数据对象关联，是列表与地图联动的关键。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-19 Mapty：localStorage 持久化 ====================
Simulators.maptyLocalstorage = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Mapty：localStorage 持久化 =====', 'info');
    explain('用 JSON 序列化把锻炼存入 localStorage，刷新后反序列化恢复。', 'info');
    setMetrics('0', '-', '持久化');

    viz(`<div style="padding:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div id="pj11-ls-mem" style="flex:1;border:1px solid var(--blue);border-radius:8px;padding:12px;text-align:center">
                <div style="color:var(--blue);font-size:12px">内存 #workouts</div>
                <div id="pj11-ls-memv" style="font-family:var(--mono);font-size:11px;margin-top:6px;color:var(--text-dim)">[Running, Cycling]</div>
            </div>
            <div id="pj11-ls-arrow" style="color:var(--text-muted);font-size:13px">⟶</div>
            <div id="pj11-ls-disk" style="flex:1;border:1px solid var(--purple);border-radius:8px;padding:12px;text-align:center">
                <div style="color:var(--purple);font-size:12px">💾 localStorage</div>
                <div id="pj11-ls-diskv" style="font-family:var(--mono);font-size:11px;margin-top:6px;color:var(--text-dim)">空</div>
            </div>
        </div>
        <div id="pj11-ls-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">演示存取</div>
    </div>`);

    State.setTimeout(() => {
        explain('① _setLocalStorage：JSON.stringify 把数组转为字符串存入。', 'info');
        codeHL([2, 3, 4]);
        if ($('pj11-ls-diskv')) { $('pj11-ls-diskv').textContent = '"[{...},{...}]"'; $('pj11-ls-diskv').style.color = 'var(--purple)'; }
        if ($('pj11-ls-msg')) $('pj11-ls-msg').textContent = 'setItem("workouts", JSON.stringify(...))';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 刷新后 _getLocalStorage：JSON.parse 反序列化取回数据。', 'info');
        codeHL([7, 8, 9]);
        if ($('pj11-ls-arrow')) $('pj11-ls-arrow').textContent = '⟵';
        if ($('pj11-ls-msg')) $('pj11-ls-msg').textContent = 'JSON.parse(getItem("workouts"))';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 把恢复的数据赋回 #workouts 并遍历渲染到列表。', 'info');
        codeHL([10, 12, 13, 14]);
        if ($('pj11-ls-memv')) { $('pj11-ls-memv').textContent = '[obj, obj]（已恢复）'; $('pj11-ls-memv').style.color = 'var(--blue)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ ⚠️ 反序列化得到的是普通对象，原型链丢失（calcPace 等方法没了）。', 'warn');
        codeHL(11);
        if ($('pj11-ls-msg')) { $('pj11-ls-msg').textContent = '原型链丢失：恢复对象无实例方法'; $('pj11-ls-msg').style.color = 'var(--yellow)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ reset() 用 removeItem 清空存储并刷新页面，重置应用。', 'success');
        codeHL([18, 19, 20]);
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-20 Forkify：项目概览与规划 ====================
Simulators.forkifyPlanning = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：项目概览与规划 =====', 'info');
    explain('用户故事 → 功能 → MVC 架构，先规划再动手。', 'info');
    setMetrics('0', '-', 'MVC 规划');

    viz(`<div style="padding:16px">
        <div id="pj11-fp-story" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-size:12px;transition:all .3s">📖 用户故事：搜索 / 调份量 / 收藏 / 上传</div>
        <div style="display:flex;gap:10px;margin-top:14px;text-align:center">
            <div id="pj11-fp-m" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">Model<br><small style="color:var(--text-dim)">数据/AJAX</small></div>
            <div id="pj11-fp-v" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">View<br><small style="color:var(--text-dim)">渲染/UI</small></div>
            <div id="pj11-fp-c" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">Controller<br><small style="color:var(--text-dim)">协调</small></div>
        </div>
        <div id="pj11-fp-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">规划中...</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 先写用户故事：作为用户，我想搜索/调份量/收藏/上传。', 'info');
        codeHL([3, 4, 5, 6, 7]);
        if ($('pj11-fp-story')) $('pj11-fp-story').style.background = 'rgba(0,229,255,.12)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 由故事推导功能：搜索+分页、加载渲染、调份量、书签、上传。', 'info');
        codeHL(9);
        if ($('pj11-fp-msg')) $('pj11-fp-msg').textContent = '功能清单 → 决定模块划分';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 采用 MVC 关注点分离：Model 管数据、View 管渲染。', 'info');
        codeHL([11, 12, 13]);
        if ($('pj11-fp-m')) { $('pj11-fp-m').style.borderColor = 'var(--blue)'; $('pj11-fp-m').style.background = 'rgba(0,229,255,.12)'; }
        if ($('pj11-fp-v')) { $('pj11-fp-v').style.borderColor = 'var(--green)'; $('pj11-fp-v').style.background = 'rgba(34,197,94,.12)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ Controller 居中协调，import 把各模块连起来。', 'success');
        codeHL([14, 16, 17]);
        if ($('pj11-fp-c')) { $('pj11-fp-c').style.borderColor = 'var(--purple)'; $('pj11-fp-c').style.background = 'rgba(168,85,247,.12)'; }
        if ($('pj11-fp-msg')) { $('pj11-fp-msg').textContent = 'MVC 三层就位'; $('pj11-fp-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 先规划架构再写代码，大型项目才不会乱成一团。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-21 Forkify：从 API 加载菜谱 ====================
Simulators.forkifyLoadRecipe = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：从 API 加载菜谱 =====', 'info');
    explain('async/await + fetch：请求 → 解析 → 检查 → 存入 state。', 'info');
    setMetrics('0', '-', 'async 加载');

    viz(`<div style="padding:16px">
        <div style="display:flex;align-items:center;gap:8px;justify-content:space-between">
            <div>💻 loadRecipe(id)</div>
            <div id="pj11-fl-pipe" style="flex:1;text-align:center;color:var(--blue);font-size:12px">─── fetch ───</div>
            <div>🌐 API</div>
        </div>
        <div id="pj11-fl-state" style="margin-top:14px;border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .3s">state.recipe = {}</div>
        <div id="pj11-fl-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">等待请求</div>
    </div>`);

    State.setTimeout(() => {
        explain('① await fetch(url)：发请求并等待响应（不阻塞主线程）。', 'info');
        codeHL([5, 6, 7]);
        if ($('pj11-fl-pipe')) $('pj11-fl-pipe').textContent = '── 请求 → ──';
        if ($('pj11-fl-msg')) $('pj11-fl-msg').textContent = 'await fetch(...) 等待响应';
    }, spd(800));
    State.setTimeout(() => {
        explain('② await res.json() 把响应体再异步解析成对象。', 'info');
        codeHL(8);
        if ($('pj11-fl-pipe')) $('pj11-fl-pipe').textContent = '── ← JSON ──';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 手动抛错：fetch 不因 404 拒绝，需检查 res.ok。', 'warn');
        codeHL([10, 11]);
        if ($('pj11-fl-msg')) $('pj11-fl-msg').textContent = 'if (!res.ok) throw new Error(...)';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 重命名字段（去下划线）后存入 state.recipe。', 'success');
        codeHL([14, 15, 16, 17]);
        if ($('pj11-fl-state')) { $('pj11-fl-state').textContent = 'state.recipe = { id, title, ... }'; $('pj11-fl-state').style.borderColor = 'var(--green)'; $('pj11-fl-state').style.background = 'rgba(34,197,94,.1)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ try/catch 包裹整段，网络出错时 alert 提示。', 'success');
        codeHL([25, 26]);
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-22 Forkify：渲染菜谱 ====================
Simulators.forkifyRenderRecipe = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：渲染菜谱 =====', 'info');
    explain('模板字符串拼接 HTML，清空容器后 insertAdjacentHTML 注入。', 'info');
    setMetrics('0', '-', '视图渲染');

    viz(`<div style="padding:16px">
        <div id="pj11-fr-tpl" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;color:var(--text-dim);transition:all .3s">markup = \`&lt;figure&gt;...&lt;/figure&gt;\`</div>
        <div id="pj11-fr-dom" style="margin-top:14px;border:1px solid var(--blue);border-radius:8px;padding:12px;min-height:60px;transition:all .3s"><div style="color:var(--text-muted);font-size:12px">.recipe 容器（空）</div></div>
        <div id="pj11-fr-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备渲染</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 用模板字符串把 recipe 数据拼成一段 HTML markup。', 'info');
        codeHL([3, 4, 5, 6]);
        if ($('pj11-fr-tpl')) $('pj11-fr-tpl').style.color = 'var(--blue)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 配料用 map 遍历生成 <li> 列表再 join 成字符串。', 'info');
        codeHL([13, 14, 15, 16]);
        if ($('pj11-fr-msg')) $('pj11-fr-msg').textContent = 'ingredients.map(...).join("")';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 渲染前先清空容器 innerHTML = ""，避免叠加旧内容。', 'info');
        codeHL(23);
        if ($('pj11-fr-dom')) $('pj11-fr-dom').innerHTML = '<div style="color:var(--text-muted);font-size:12px">.recipe 容器（已清空）</div>';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ insertAdjacentHTML("afterbegin", markup) 注入新 HTML。', 'success');
        codeHL(24);
        if ($('pj11-fr-dom')) { $('pj11-fr-dom').innerHTML = '<div style="font-size:12px;color:var(--green)">🍝 Pasta · 45 min · 4 servings</div>'; $('pj11-fr-dom').style.background = 'rgba(34,197,94,.08)'; }
        if ($('pj11-fr-msg')) { $('pj11-fr-msg').textContent = '菜谱渲染完成'; $('pj11-fr-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 数据 → 模板字符串 → DOM，是视图层的标准套路。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-23 Forkify：load 与 hashchange 事件 ====================
Simulators.forkifyEvents = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：load 与 hashchange 事件 =====', 'info');
    explain('从 URL hash 取菜谱 id，多事件复用同一处理器。', 'info');
    setMetrics('0', '-', '路由式加载');

    viz(`<div style="padding:16px">
        <div id="pj11-fe-url" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .3s">URL: forkify.com/#5ed6604591</div>
        <div style="display:flex;gap:10px;margin-top:14px">
            <div id="pj11-fe-hash" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;font-size:12px;transition:all .3s">hashchange</div>
            <div id="pj11-fe-load" style="flex:1;border:1px solid var(--border);border-radius:6px;padding:8px;text-align:center;font-size:12px;transition:all .3s">load</div>
        </div>
        <div id="pj11-fe-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">等待事件</div>
    </div>`);

    State.setTimeout(() => {
        explain('① window.location.hash.slice(1) 去掉 # 得到菜谱 id。', 'info');
        codeHL([3, 4]);
        if ($('pj11-fe-url')) $('pj11-fe-url').style.background = 'rgba(0,229,255,.12)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 守卫：没有 id 直接 return，不发请求。', 'info');
        codeHL(5);
        if ($('pj11-fe-msg')) $('pj11-fe-msg').textContent = 'if (!id) return; 守卫空 hash';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 用数组 forEach 给 hashchange 和 load 绑同一处理器。', 'info');
        codeHL([10, 11, 12]);
        if ($('pj11-fe-hash')) { $('pj11-fe-hash').style.borderColor = 'var(--blue)'; $('pj11-fe-hash').style.background = 'rgba(0,229,255,.12)'; }
        if ($('pj11-fe-load')) { $('pj11-fe-load').style.borderColor = 'var(--blue)'; $('pj11-fe-load').style.background = 'rgba(0,229,255,.12)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 切换 hash 或刷新页面都会触发 showRecipe 加载。', 'success');
        codeHL([2, 6]);
        if ($('pj11-fe-msg')) { $('pj11-fe-msg').textContent = 'showRecipe → loadRecipe(id)'; $('pj11-fe-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 一个处理器绑多个事件，避免重复代码（DRY）。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-24 Forkify：MVC 架构与重构 ====================
Simulators.forkifyMvc = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：MVC 架构与重构 =====', 'info');
    explain('Model 管数据、View 管渲染、Controller 协调两者。', 'info');
    setMetrics('0', '-', 'MVC');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:10px;text-align:center">
            <div id="pj11-mvc-m" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">📦 Model<br><small style="color:var(--text-dim)">state / AJAX</small></div>
            <div id="pj11-mvc-c" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">🎮 Controller</div>
            <div id="pj11-mvc-v" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;transition:all .3s">🖼️ View<br><small style="color:var(--text-dim)">render</small></div>
        </div>
        <div id="pj11-mvc-msg" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">数据流向</div>
    </div>`);

    State.setTimeout(() => {
        explain('① Model（model.js）持有 state 并负责业务逻辑。', 'info');
        codeHL([2, 3, 4, 5, 6]);
        if ($('pj11-mvc-m')) { $('pj11-mvc-m').style.borderColor = 'var(--blue)'; $('pj11-mvc-m').style.background = 'rgba(0,229,255,.12)'; }
    }, spd(800));
    State.setTimeout(() => {
        explain('② View（类）只管渲染，不碰数据来源。', 'info');
        codeHL([9, 10, 11, 12]);
        if ($('pj11-mvc-v')) { $('pj11-mvc-v').style.borderColor = 'var(--green)'; $('pj11-mvc-v').style.background = 'rgba(34,197,94,.12)'; }
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ Controller 取 id、调 Model 加载、再调 View 渲染。', 'info');
        codeHL([19, 20, 21, 22]);
        if ($('pj11-mvc-c')) { $('pj11-mvc-c').style.borderColor = 'var(--purple)'; $('pj11-mvc-c').style.background = 'rgba(168,85,247,.12)'; }
        if ($('pj11-mvc-msg')) $('pj11-mvc-msg').textContent = 'Controller 居中：Model ↔ View';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ View 与 Model 互不引用，全靠 Controller 串联。', 'success');
        codeHL(23);
        if ($('pj11-mvc-msg')) { $('pj11-mvc-msg').textContent = '关注点分离：各司其职'; $('pj11-mvc-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ MVC 让大型项目结构清晰、易测试、易维护。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-25 Forkify：辅助函数与配置文件 ====================
Simulators.forkifyHelpersConfig = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：辅助函数与配置文件 =====', 'info');
    explain('config.js 集中常量，helpers.js 抽取可复用逻辑。', 'info');
    setMetrics('0', '-', '工程化组织');

    viz(`<div style="padding:16px">
        <div id="pj11-hc-config" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;transition:all .3s">config.js: API_URL / TIMEOUT_SEC</div>
        <div id="pj11-hc-helper" style="margin-top:12px;border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;transition:all .3s">helpers.js: getJSON / timeout</div>
        <div id="pj11-hc-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">整理可复用代码</div>
    </div>`);

    State.setTimeout(() => {
        explain('① config.js 集中存放会复用的"魔法值"常量。', 'info');
        codeHL([2, 3, 4, 5]);
        if ($('pj11-hc-config')) { $('pj11-hc-config').style.borderColor = 'var(--blue)'; $('pj11-hc-config').style.background = 'rgba(0,229,255,.12)'; }
    }, spd(800));
    State.setTimeout(() => {
        explain('② timeout(s) 用 Promise + setTimeout 做超时保护。', 'info');
        codeHL([8, 9, 10, 11, 12]);
        if ($('pj11-hc-msg')) $('pj11-hc-msg').textContent = 'timeout：避免请求卡死';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ getJSON 用 Promise.race 让 fetch 与 timeout 竞速。', 'info');
        codeHL([16, 17, 18]);
        if ($('pj11-hc-helper')) { $('pj11-hc-helper').style.borderColor = 'var(--green)'; $('pj11-hc-helper').style.background = 'rgba(34,197,94,.12)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 统一检查 res.ok 并返回 data，复用于所有请求。', 'success');
        codeHL([19, 20, 21]);
        if ($('pj11-hc-msg')) { $('pj11-hc-msg').textContent = 'getJSON 被 Model 各处复用'; $('pj11-hc-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 抽取常量与工具函数，避免重复、便于统一修改。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-26 Forkify：发布-订阅模式 ====================
Simulators.forkifyPubsub = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：发布-订阅模式 =====', 'info');
    explain('View 订阅事件却不知如何处理，Controller 注入处理器。', 'info');
    setMetrics('0', '-', '解耦');

    viz(`<div style="padding:16px">
        <div style="display:flex;align-items:center;gap:10px;justify-content:space-between">
            <div id="pj11-ps-view" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;text-align:center;font-size:12px;transition:all .3s">View<br><small style="color:var(--text-dim)">addHandler 订阅</small></div>
            <div id="pj11-ps-arrow" style="color:var(--text-dim);font-size:18px">←</div>
            <div id="pj11-ps-ctrl" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:12px;text-align:center;font-size:12px;transition:all .3s">Controller<br><small style="color:var(--text-dim)">注入 handler</small></div>
        </div>
        <div id="pj11-ps-msg" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">建立订阅关系</div>
    </div>`);

    State.setTimeout(() => {
        explain('① View 暴露 addHandlerRender(handler)，接收回调。', 'info');
        codeHL([4, 5, 6]);
        if ($('pj11-ps-view')) { $('pj11-ps-view').style.borderColor = 'var(--green)'; $('pj11-ps-view').style.background = 'rgba(34,197,94,.12)'; }
    }, spd(800));
    State.setTimeout(() => {
        explain('② View 在 load/hashchange 时调用注入进来的 handler。', 'info');
        codeHL([8, 9, 10]);
        if ($('pj11-ps-msg')) $('pj11-ps-msg').textContent = 'View 监听事件但不写业务逻辑';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ Controller 把 controlRecipes 作为处理器注入。', 'info');
        codeHL([15, 21, 22, 23]);
        if ($('pj11-ps-ctrl')) { $('pj11-ps-ctrl').style.borderColor = 'var(--purple)'; $('pj11-ps-ctrl').style.background = 'rgba(168,85,247,.12)'; }
        if ($('pj11-ps-arrow')) { $('pj11-ps-arrow').textContent = '◀ 订阅'; $('pj11-ps-arrow').style.color = 'var(--purple)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ init() 完成订阅：View 触发时回调 Controller。', 'success');
        codeHL([24, 25]);
        if ($('pj11-ps-msg')) { $('pj11-ps-msg').textContent = 'View 不依赖 Controller，彻底解耦'; $('pj11-ps-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 发布-订阅让 View 与 Controller 互不直接依赖。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-27 Forkify：错误与成功消息 ====================
Simulators.forkifyErrorSuccess = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：错误与成功消息 =====', 'info');
    explain('View 基类统一 renderError / renderMessage，子类复用。', 'info');
    setMetrics('0', '-', '用户反馈');

    viz(`<div style="padding:16px">
        <div id="pj11-es-base" style="border:1px solid var(--purple);border-radius:8px;padding:10px;text-align:center;font-size:12px;transition:all .3s">class View（基类）</div>
        <div style="display:flex;gap:10px;margin-top:14px">
            <div id="pj11-es-err" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:12px;transition:all .3s">renderError</div>
            <div id="pj11-es-msg2" style="flex:1;border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:12px;transition:all .3s">renderMessage</div>
        </div>
        <div id="pj11-es-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">基类提供通用方法</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 在 View 基类里定义 renderError(message)。', 'info');
        codeHL([2, 5, 6]);
        if ($('pj11-es-base')) $('pj11-es-base').style.background = 'rgba(168,85,247,.12)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 先 _clear() 清空容器，再 insertAdjacentHTML 注入。', 'info');
        codeHL([10, 11]);
        if ($('pj11-es-err')) { $('pj11-es-err').style.borderColor = 'var(--pink)'; $('pj11-es-err').style.background = 'rgba(236,72,153,.12)'; }
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ renderMessage 同理，用于成功提示。', 'info');
        codeHL([14, 15, 19, 20]);
        if ($('pj11-es-msg2')) { $('pj11-es-msg2').style.borderColor = 'var(--green)'; $('pj11-es-msg2').style.background = 'rgba(34,197,94,.12)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 各视图 extends View 即可复用这两个方法。', 'success');
        codeHL(27);
        if ($('pj11-es-msg')) { $('pj11-es-msg').textContent = '子类继承基类，统一反馈风格'; $('pj11-es-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 把通用 UI 反馈集中到基类，避免每个视图重复写。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-28 Forkify：实现搜索结果 ====================
Simulators.forkifySearch = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：实现搜索结果 =====', 'info');
    explain('读取搜索词 → 请求结果 → map 整理 → 渲染结果列表。', 'info');
    setMetrics('0', '-', '搜索');

    viz(`<div style="padding:16px">
        <div id="pj11-se-input" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .3s">🔍 query = "pizza"</div>
        <div id="pj11-se-results" style="margin-top:14px;display:flex;flex-direction:column;gap:6px"></div>
        <div id="pj11-se-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">等待搜索</div>
    </div>`);

    State.setTimeout(() => {
        explain('① searchView.getQuery() 读取输入框的搜索词。', 'info');
        codeHL([22, 23]);
        if ($('pj11-se-input')) $('pj11-se-input').style.background = 'rgba(0,229,255,.12)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② Model 用 getJSON 请求 ?search=query 拿到结果。', 'info');
        codeHL([5, 6]);
        if ($('pj11-se-msg')) $('pj11-se-msg').textContent = 'await loadSearchResults(query)';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 用 map 整理每条结果的字段，存入 state.search.results。', 'info');
        codeHL([8, 9, 10, 11, 12]);
        if ($('pj11-se-results')) {
            ['🍕 Pizza Margherita', '🍕 Pepperoni Pizza', '🍕 Veggie Pizza'].forEach((t) => {
                const e = document.createElement('div');
                e.style.cssText = 'border:1px solid var(--border);border-radius:6px;padding:6px 10px;font-size:12px;background:rgba(0,229,255,.06)';
                e.textContent = t;
                $('pj11-se-results').appendChild(e);
            });
        }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ resultsView.render 把当前页结果渲染到侧边栏。', 'success');
        codeHL([24, 25]);
        if ($('pj11-se-msg')) { $('pj11-se-msg').textContent = '渲染搜索结果列表'; $('pj11-se-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 搜索同样走 Controller 协调 Model 与 View 的三步。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-29 Forkify：实现分页 ====================
Simulators.forkifyPagination = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：实现分页 =====', 'info');
    explain('按页 slice 结果，按场景渲染上一页/下一页按钮。', 'info');
    setMetrics('0', '-', '分页');

    viz(`<div style="padding:16px">
        <div id="pj11-pg-cells" style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center"></div>
        <div style="display:flex;gap:10px;margin-top:14px;justify-content:center">
            <div id="pj11-pg-prev" style="border:1px solid var(--border);border-radius:6px;padding:8px 14px;font-size:12px;opacity:.4;transition:all .3s">← 上一页</div>
            <div id="pj11-pg-next" style="border:1px solid var(--border);border-radius:6px;padding:8px 14px;font-size:12px;opacity:.4;transition:all .3s">下一页 →</div>
        </div>
        <div id="pj11-pg-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">共 23 条结果</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 按 (page-1)*perPage 算 start，page*perPage 算 end。', 'info');
        codeHL([3, 4, 5, 6]);
        if ($('pj11-pg-cells')) {
            for (let i = 1; i <= 10; i++) {
                const e = document.createElement('div');
                e.style.cssText = 'width:24px;height:24px;border-radius:4px;background:rgba(0,229,255,.18);display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--blue)';
                e.textContent = i;
                $('pj11-pg-cells').appendChild(e);
            }
        }
    }, spd(800));
    State.setTimeout(() => {
        explain('② slice(start, end) 只返回当前页的 10 条。', 'info');
        codeHL(7);
        if ($('pj11-pg-msg')) $('pj11-pg-msg').textContent = '第 1 页：slice(0, 10)';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 第一页且有更多页：只渲染"下一页"按钮。', 'info');
        codeHL([16, 17]);
        if ($('pj11-pg-next')) { $('pj11-pg-next').style.opacity = '1'; $('pj11-pg-next').style.borderColor = 'var(--blue)'; $('pj11-pg-next').style.background = 'rgba(0,229,255,.12)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 中间页两个按钮都显示，最后一页只显示"上一页"。', 'success');
        codeHL([18, 19, 20, 21]);
        if ($('pj11-pg-prev')) { $('pj11-pg-prev').style.opacity = '1'; $('pj11-pg-prev').style.borderColor = 'var(--blue)'; }
        if ($('pj11-pg-msg')) { $('pj11-pg-msg').textContent = '按当前页场景渲染按钮'; $('pj11-pg-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 分页 = 数据切片 + 按状态条件渲染按钮。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-30 Forkify：更新菜谱份量 ====================
Simulators.forkifyServings = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：更新菜谱份量 =====', 'info');
    explain('按比例更新各配料用量，再只更新变化的 DOM。', 'info');
    setMetrics('0', '-', '数据联动');

    viz(`<div style="padding:16px">
        <div style="display:flex;align-items:center;gap:12px;justify-content:center">
            <div id="pj11-sv-minus" style="border:1px solid var(--border);border-radius:6px;padding:6px 12px;font-size:16px">−</div>
            <div id="pj11-sv-num" style="font-size:20px;font-family:var(--mono);color:var(--blue)">4</div>
            <div id="pj11-sv-plus" style="border:1px solid var(--border);border-radius:6px;padding:6px 12px;font-size:16px">+</div>
            <div style="font-size:12px;color:var(--text-dim)">servings</div>
        </div>
        <div id="pj11-sv-ing" style="margin-top:14px;font-family:var(--mono);font-size:12px;text-align:center">面粉 500g · 鸡蛋 4 个</div>
        <div id="pj11-sv-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">调整份量</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 点 + 按钮，data-update-to = servings + 1 = 8。', 'info');
        codeHL([17, 18]);
        if ($('pj11-sv-plus')) { $('pj11-sv-plus').style.borderColor = 'var(--blue)'; $('pj11-sv-plus').style.background = 'rgba(0,229,255,.12)'; }
        if ($('pj11-sv-num')) $('pj11-sv-num').textContent = '8';
    }, spd(800));
    State.setTimeout(() => {
        explain('② Model.updateServings：新用量 = 旧用量 × 新份量 / 旧份量。', 'info');
        codeHL([4, 5, 6]);
        if ($('pj11-sv-ing')) $('pj11-sv-ing').textContent = '面粉 1000g · 鸡蛋 8 个';
        if ($('pj11-sv-msg')) $('pj11-sv-msg').textContent = '各配料按比例翻倍';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 同步更新 state.recipe.servings 为新份量。', 'info');
        codeHL(8);
        if ($('pj11-sv-num')) $('pj11-sv-num').style.color = 'var(--green)';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ Controller 调 recipeView.update 只更新变化的 DOM。', 'success');
        codeHL([13, 14]);
        if ($('pj11-sv-msg')) { $('pj11-sv-msg').textContent = 'view.update() 局部刷新'; $('pj11-sv-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 先改 state 数据，再用 update 高效刷新视图。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-31 Forkify：DOM 更新算法 ====================
Simulators.forkifyDomUpdates = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：DOM 更新算法 =====', 'info');
    explain('生成新虚拟 DOM，逐节点比较，只更新变化的部分。', 'info');
    setMetrics('0', '-', '高效更新');

    viz(`<div style="padding:16px">
        <div style="display:flex;gap:10px">
            <div style="flex:1"><div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">旧 DOM</div><div id="pj11-du-old" style="border:1px solid var(--border);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">4 servings<br>面粉 500g</div></div>
            <div style="flex:1"><div style="font-size:11px;color:var(--text-dim);margin-bottom:6px">新 DOM（虚拟）</div><div id="pj11-du-new" style="border:1px solid var(--blue);border-radius:6px;padding:8px;font-family:var(--mono);font-size:11px">8 servings<br>面粉 1000g</div></div>
        </div>
        <div id="pj11-du-msg" style="margin-top:14px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">逐节点比较</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 生成新标记，createContextualFragment 转成虚拟 DOM。', 'info');
        codeHL([4, 6, 7]);
        if ($('pj11-du-new')) $('pj11-du-new').style.background = 'rgba(0,229,255,.1)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② 把新旧节点都转成数组，准备逐个比较。', 'info');
        codeHL([8, 9]);
        if ($('pj11-du-msg')) $('pj11-du-msg').textContent = 'querySelectorAll("*") 取所有节点';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ isEqualNode 比较：文本变了才更新 textContent。', 'info');
        codeHL([14, 15, 16, 17, 18]);
        if ($('pj11-du-old')) $('pj11-du-old').innerHTML = '<span style="color:var(--green)">8 servings</span><br><span style="color:var(--green)">面粉 1000g</span>';
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 属性变了才更新属性（如 data-update-to）。', 'success');
        codeHL([21, 22, 23]);
        if ($('pj11-du-msg')) { $('pj11-du-msg').textContent = '只改变化节点，不重渲整页'; $('pj11-du-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 这是简化版虚拟 DOM diff，避免整页重绘的闪烁。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-32 Forkify：实现书签 ====================
Simulators.forkifyBookmarks = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：实现书签 =====', 'info');
    explain('增删书签 + localStorage 持久化 + 渲染收藏状态。', 'info');
    setMetrics('0', '-', '收藏');

    viz(`<div style="padding:16px">
        <div id="pj11-bm-arr" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .3s">state.bookmarks = []</div>
        <div id="pj11-bm-store" style="margin-top:12px;border:1px dashed var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:12px;transition:all .3s">localStorage: 空</div>
        <div id="pj11-bm-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">点击收藏</div>
    </div>`);

    State.setTimeout(() => {
        explain('① addBookmark：把菜谱 push 进 bookmarks 数组。', 'info');
        codeHL([2, 3]);
        if ($('pj11-bm-arr')) { $('pj11-bm-arr').textContent = 'state.bookmarks = [recipe]'; $('pj11-bm-arr').style.background = 'rgba(0,229,255,.12)'; }
    }, spd(800));
    State.setTimeout(() => {
        explain('② 标记 recipe.bookmarked = true，渲染收藏图标。', 'info');
        codeHL(5);
        if ($('pj11-bm-msg')) $('pj11-bm-msg').textContent = 'recipe.bookmarked = true 🔖';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ persistBookmarks 把数组 JSON 化存入 localStorage。', 'info');
        codeHL([16, 17]);
        if ($('pj11-bm-store')) { $('pj11-bm-store').textContent = 'localStorage: [recipe] ✓'; $('pj11-bm-store').style.borderColor = 'var(--green)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 启动时 init 从 localStorage 解析恢复书签。', 'success');
        codeHL([21, 22, 23]);
        if ($('pj11-bm-msg')) { $('pj11-bm-msg').textContent = '刷新后书签依然保留'; $('pj11-bm-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ deleteBookmark 用 findIndex + splice 删除并重新持久化。', 'success');
        codeHL([9, 10, 11]);
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-33 Forkify：上传新菜谱 ====================
Simulators.forkifyUpload = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：上传新菜谱 =====', 'info');
    explain('收集表单 → 转成 API 格式 → POST 上传 → 存入 state。', 'info');
    setMetrics('0', '-', '上传');

    viz(`<div style="padding:16px">
        <div id="pj11-up-form" style="border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;transition:all .3s">表单条目: { title, ingredient-1, ... }</div>
        <div id="pj11-up-recipe" style="margin-top:12px;border:1px solid var(--border);border-radius:8px;padding:10px;font-family:var(--mono);font-size:11px;transition:all .3s">recipe = { ... }</div>
        <div id="pj11-up-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">准备上传</div>
    </div>`);

    State.setTimeout(() => {
        explain('① Object.entries + filter 取出非空的 ingredient 条目。', 'info');
        codeHL([5, 6]);
        if ($('pj11-up-form')) $('pj11-up-form').style.background = 'rgba(0,229,255,.12)';
    }, spd(800));
    State.setTimeout(() => {
        explain('② split(",") 把 "数量,单位,描述" 拆成结构化对象。', 'info');
        codeHL([7, 8, 9, 10]);
        if ($('pj11-up-msg')) $('pj11-up-msg').textContent = 'map → { quantity, unit, description }';
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 组装成 API 需要的 recipe 对象（字段加下划线）。', 'info');
        codeHL([14, 15, 16, 17, 18, 19]);
        if ($('pj11-up-recipe')) { $('pj11-up-recipe').textContent = 'recipe = { title, source_url, ingredients }'; $('pj11-up-recipe').style.borderColor = 'var(--blue)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ sendJSON POST 上传，返回数据存入 state 并加书签。', 'success');
        codeHL([23, 24, 25]);
        if ($('pj11-up-msg')) { $('pj11-up-msg').textContent = 'POST 上传成功，自动收藏'; $('pj11-up-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 上传是加载的逆向：本地数据转格式后 POST 给 API。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

// ==================== M11-34 Forkify：收尾与发布 ====================
Simulators.forkifyFinishing = function(mod) {
    const { $, explain, State } = Utils;
    explain('===== Forkify：收尾与发布 =====', 'info');
    explain('加载动画 + 完善错误处理 + Parcel 打包发布。', 'info');
    setMetrics('0', '-', '收尾');

    viz(`<div style="padding:16px">
        <div id="pj11-fin-spin" style="border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:12px;transition:all .3s">⏳ renderSpinner</div>
        <div id="pj11-fin-err" style="margin-top:10px;border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:12px;transition:all .3s">try / catch + renderError</div>
        <div id="pj11-fin-build" style="margin-top:10px;border:1px solid var(--border);border-radius:8px;padding:10px;text-align:center;font-size:12px;transition:all .3s">📦 npm run build → dist/</div>
        <div id="pj11-fin-msg" style="margin-top:12px;padding:8px;background:rgba(0,0,0,.3);border-radius:6px;font-size:12px;text-align:center">收尾流程</div>
    </div>`);

    State.setTimeout(() => {
        explain('① 每个异步操作前先 renderSpinner 显示加载动画。', 'info');
        codeHL([4, 5, 6]);
        if ($('pj11-fin-spin')) { $('pj11-fin-spin').style.borderColor = 'var(--blue)'; $('pj11-fin-spin').style.background = 'rgba(0,229,255,.12)'; }
    }, spd(800));
    State.setTimeout(() => {
        explain('② try/catch 包裹流程，出错时 renderError 友好提示。', 'info');
        codeHL([16, 17, 20, 21]);
        if ($('pj11-fin-err')) { $('pj11-fin-err').style.borderColor = 'var(--pink)'; $('pj11-fin-err').style.background = 'rgba(236,72,153,.1)'; }
        setMetrics('1');
    }, spd(2000));
    State.setTimeout(() => {
        explain('③ 用 Parcel 打包压缩，生成 dist/ 目录。', 'info');
        codeHL([25, 26]);
        if ($('pj11-fin-build')) { $('pj11-fin-build').style.borderColor = 'var(--purple)'; $('pj11-fin-build').style.background = 'rgba(168,85,247,.1)'; }
        setMetrics('2');
    }, spd(3200));
    State.setTimeout(() => {
        explain('④ 把 dist/ 部署到服务器，应用即可上线。', 'success');
        codeHL(27);
        if ($('pj11-fin-msg')) { $('pj11-fin-msg').textContent = 'spinner + 错误提示 + 打包 → 发布'; $('pj11-fin-msg').style.color = 'var(--green)'; }
        setMetrics('3');
    }, spd(4400));
    State.setTimeout(() => {
        explain('✓ 完善加载与错误反馈、打包优化，是交付前的必备收尾。', 'success');
        State.setRunning(mod, false);
    }, spd(5600));
};

if (typeof window !== 'undefined') window.Simulators = Simulators;
