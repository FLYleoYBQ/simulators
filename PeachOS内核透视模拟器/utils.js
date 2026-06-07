/**
 * 工具函数模块
 */

const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);
const create = tag => document.createElement(tag);

// 时间格式化
function time() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
}

// 添加日志到终端
function log(msg, type = 'sys') {
    const body = $('term-body');
    if (!body) return;
    const line = create('div');
    line.className = `log-line ${type}`;
    line.innerHTML = `<span class="time">[${time()}]</span> ${msg}`;
    body.appendChild(line);
    body.scrollTop = body.scrollHeight;
}

// 添加说明（累积显示）
function explain(msg, type = 'info') {
    const log = $('exp-log');
    if (!log) return;
    const item = create('div');
    item.className = `exp-item ${type}`;
    item.innerHTML = `<span class="exp-time">${time()}</span><span class="exp-text">${msg}</span>`;
    log.appendChild(item);
    log.scrollTop = log.scrollHeight;
}

// 清空说明
function clearExplain() {
    const log = $('exp-log');
    if (log) log.innerHTML = '';
}

// 创建飞行数据包
function createPacket(type, label, color) {
    const p = create('div');
    p.className = `packet ${type}`;
    p.textContent = label;
    p.style.background = color || (type === 'req' ? 'var(--blue)' : 'var(--green)');
    return p;
}

// 在指定容器内发送飞行球（通用动画）
function flyBall(container, opts = {}) {
    if (!container) return;
    const ball = create('div');
    ball.className = `fly-ball ${opts.dir || 'l2r'}`;
    ball.textContent = opts.label || '•';
    ball.style.background = opts.color || 'var(--blue)';
    ball.style.color = opts.textColor || '#000';
    ball.style.setProperty('--dur', opts.dur || '1.2s');
    if (opts.top !== undefined) ball.style.top = opts.top;
    container.appendChild(ball);
    setTimeout(() => ball.remove(), parseFloat((opts.dur || '1.2s').replace('s','')) * 1000);
    return ball;
}

// 高亮 DOM 元素
function pulseElement(el) {
    if (!el) return;
    el.classList.add('node-pulse');
    setTimeout(() => el.classList.remove('node-pulse'), 800);
}

// 创建一个时序通道（用于在 dynamic-visual 中放飞行球）
function createTimelineChannel(label, color) {
    const wrap = create('div');
    wrap.style.cssText = 'position:relative;height:30px;margin:8px 0;background:rgba(0,0,0,0.2);border-radius:4px';
    if (label) {
        const tag = create('span');
        tag.style.cssText = `position:absolute;left:6px;top:50%;transform:translateY(-50%);font-size:10px;color:${color || 'var(--text-dim)'};font-family:var(--mono);z-index:2`;
        tag.textContent = label;
        wrap.appendChild(tag);
    }
    return wrap;
}

// 延迟执行
function delay(fn, ms) {
    return new Promise(r => setTimeout(() => { fn(); r(); }, ms));
}

// 更新指标
function metric(id, val) {
    const el = $(id);
    if (el) el.textContent = val;
}

// 状态管理
const State = {
    timers: [],
    intervals: [],
    running: {},
    
    setTimeout(fn, ms) {
        const id = setTimeout(fn, ms);
        this.timers.push(id);
        return id;
    },
    
    setInterval(fn, ms) {
        const id = setInterval(fn, ms);
        this.intervals.push(id);
        return id;
    },
    
    clearAll() {
        this.timers.forEach(clearTimeout);
        this.intervals.forEach(clearInterval);
        this.timers = [];
        this.intervals = [];
    },
    
    setRunning(key, val) {
        this.running[key] = val;
    },
    
    isRunning(key) {
        return this.running[key];
    }
};

// 渲染前置知识弹窗内容
function renderPrereqContent() {
    let html = '<div class="prereq-grid">';
    for (const cat in PREREQUISITE_DATA) {
        const c = PREREQUISITE_DATA[cat];
        html += `<div class="prereq-cat"><h3>${c.title}</h3>`;
        c.keywords.forEach(k => {
            html += `<div class="prereq-item">
                <span class="kw-name">${k.name}</span>
                <span class="kw-desc">${k.desc}</span>
                <button class="btn btn-sm" data-sim="${k.sim}">模拟</button>
            </div>`;
        });
        html += '</div>';
    }
    html += '</div>';
    return html;
}

// 渲染知识总览弹窗内容
function renderTopicsContent() {
    const levelMap = { basic: '基础', intermediate: '中级', advanced: '高级' };
    let html = '<div class="topics-grid">';
    for (const mod in KNOWLEDGE_DATA) {
        const m = KNOWLEDGE_DATA[mod];
        html += `<div class="topics-sec"><h3>${m.title}</h3>`;
        for (const t in m.topics) {
            const topic = m.topics[t];
            html += `<div class="topic-item" data-mod="${mod}" data-topic="${t}">
                <span class="t-num">${topic.num}</span>
                <span class="t-name">${topic.name}</span>
                <span class="t-tag ${topic.level}">${levelMap[topic.level]}</span>
            </div>`;
        }
        html += '</div>';
    }
    html += '</div>';
    return html;
}

// 模板：网络画布
function tplNetworkCanvas() {
    return `
    <div class="net-canvas">
        <div class="node">
            <div class="node-icon">💻</div>
            <div class="node-name">Client</div>
            <div class="node-status" id="client-status">空闲</div>
        </div>
        <div class="pipes">
            <div class="pipe" id="pipe-req"><span class="pipe-label">Request →</span></div>
            <div class="pipe" id="pipe-res"><span class="pipe-label">← Response</span></div>
        </div>
        <div class="node">
            <div class="node-icon">🖥️</div>
            <div class="node-name">Server</div>
            <div class="node-status" id="server-status">空闲</div>
        </div>
    </div>`;
}

// 模板：控制面板
function tplControlPanel(extra = '') {
    return `
    <div class="ctrl-panel">
        ${extra}
        <div class="btn-row">
            <button class="btn primary" id="btn-start">🚀 启动模拟</button>
            <button class="btn" id="btn-reset">🔄 重置</button>
        </div>
    </div>`;
}

// 导出
if (typeof window !== 'undefined') {
    window.Utils = { $, $$, create, time, log, explain, clearExplain, createPacket, flyBall, pulseElement, createTimelineChannel, delay, metric, State, renderPrereqContent, renderTopicsContent, tplNetworkCanvas, tplControlPanel };
}
