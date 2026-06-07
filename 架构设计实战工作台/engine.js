/**
 * 架构设计实战工作台 —— 引擎（状态 / 计分 / 阶段推进 / 教练手记）
 *
 * 不直接渲染 DOM 业务内容，只维护游戏状态并提供小工具，渲染交给 stages.js / app.js。
 */
(function () {
    const $ = id => document.getElementById(id);

    const STAGE_NAMES = ['需求澄清', 'API 设计', '功能架构图', '非功能精化', '全栈实现'];

    const Engine = {
        caseId: null,     // 当前案例 key
        stage: 0,         // 当前阶段 0..4
        score: 0,         // 累计得分
        stageDone: [false, false, false, false, false], // 各阶段是否达标
        timers: [],

        // —— 状态重置 ——
        reset(caseId) {
            this.caseId = caseId;
            this.stage = 0;
            this.score = 0;
            this.stageDone = [false, false, false, false, false];
            this.clearTimers();
            this.refreshScore();
        },

        get caseData() {
            return (window.CASES && this.caseId) ? window.CASES[this.caseId] : null;
        },

        // —— 计分 ——
        addScore(n) {
            this.score = Math.max(0, this.score + n);
            this.refreshScore();
        },
        refreshScore() {
            if ($('score-val')) $('score-val').textContent = this.score;
            if ($('progress-val')) {
                const done = this.stageDone.filter(Boolean).length;
                $('progress-val').textContent = this.caseId ? `${done}/4 阶段` : '--';
            }
        },

        // —— 阶段达标 / 推进 ——
        markStageDone(stageIdx) {
            this.stageDone[stageIdx] = true;
            this.refreshScore();
        },
        canAdvance() {
            return this.stageDone[this.stage];
        },

        // —— 教练手记 ——
        coach(text, type) {
            const log = $('coach-log');
            if (!log) return;
            const item = document.createElement('div');
            item.className = 'coach-item ' + (type || 'info');
            item.innerHTML = '<span class="coach-text">' + text + '</span>';
            log.appendChild(item);
            log.scrollTop = log.scrollHeight;
        },
        clearCoach() {
            const log = $('coach-log');
            if (log) log.innerHTML = '';
        },

        // —— 定时器（动画用，便于统一清理）——
        setTimeout(fn, ms) {
            const id = setTimeout(fn, ms);
            this.timers.push(id);
            return id;
        },
        clearTimers() {
            this.timers.forEach(clearTimeout);
            this.timers = [];
        },

        stageName(i) { return STAGE_NAMES[i] || ''; },
        stageCount() { return STAGE_NAMES.length; }
    };

    if (typeof window !== 'undefined') {
        window.Engine = Engine;
        window.STAGE_NAMES = STAGE_NAMES;
    }
    if (typeof module !== 'undefined') module.exports = { Engine, STAGE_NAMES };
})();
