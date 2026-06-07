/**
 * 🏗️ 建造工坊 (BuildLab) —— 全屏「亲手搭建一套票务微服务系统」连贯流水线动画
 *
 * 定位：用九阶段连贯流水线，演示从「架构规划」到「CI/CD 上线」从零搭起一套票务微服务系统。
 *       中央是一张「逐步点亮的票务系统架构图」（主视觉），每进入一个阶段就装上对应服务/接一条
 *       事件流并点亮，已装的保持点亮（体现系统逐步成型）；右侧代码面板复用项目统一 codeHL 机制逐行联动。
 *
 * 关键约束（全部遵守）：
 *   - 复用全局 codeHL / codeHLClear（来自 simulators-common.js），不自实现高亮。
 *   - 动画一律走 Utils.State.setTimeout（禁止裸 setTimeout），用 Utils.State 管理运行态。
 *   - 代码面板渲染成项目统一结构：.code-body > .code-line#cl-N > .ln + .lc。
 *   - 所有 DOM 访问防御（if (el) {...}），以适配 mock DOM 验收。
 *   - 配色用 CSS 变量：--blue 当前 / --yellow 警告 / --purple 关键 / --green 完成 /
 *     --red 拦截 / --text-dim、--border 常态。
 *
 * 对外接口：window.BuildLab、window.openBuildLab。
 */
(function () {
    'use strict';

    /* ───────────────────────── 颜色常量 ───────────────────────── */
    var COLOR = {
        blue:   'var(--blue)',
        yellow: 'var(--yellow)',
        purple: 'var(--purple)',
        green:  'var(--green)',
        red:    'var(--red)',
        pink:   'var(--pink)',
        dim:    'var(--text-dim)',
        muted:  'var(--text-muted)',
        border: 'var(--border)',
        text:   'var(--text)'
    };

    /* ───────────────────────── 阶段元数据（顺序与 key 已冻结） ───────────────────────── */
    // partKey: 该阶段在中央架构图上对应点亮的服务/组件键（plan/k8s/cicd 为非单一服务阶段）
    var STAGES = [
        { key: 'plan',       title: '⓪ 架构规划', part: '拆 5 服务 + 事件设计',        icon: '🗺️', partKey: null,         color: COLOR.purple },
        { key: 'auth',       title: '① Auth 服务', part: '注册登录 · JWT/Cookie',       icon: '🔐', partKey: 'auth',       color: COLOR.blue },
        { key: 'common',     title: '② common 包', part: 'Listener/Publisher 抽象',     icon: '📚', partKey: 'common',     color: COLOR.blue },
        { key: 'tickets',    title: '③ Tickets 服务', part: '门票 CRUD · 发 ticket 事件', icon: '🎫', partKey: 'tickets',    color: COLOR.blue },
        { key: 'orders',     title: '④ Orders 服务', part: '下单 · 防超卖 · OCC',        icon: '🛒', partKey: 'orders',     color: COLOR.blue },
        { key: 'expiration', title: '⑤ Expiration', part: 'Bull 延时 · 到点过期',       icon: '⏰', partKey: 'expiration', color: COLOR.yellow },
        { key: 'payments',   title: '⑥ Payments', part: 'Stripe 扣款 · 订单完成',       icon: '💳', partKey: 'payments',   color: COLOR.green },
        { key: 'k8s',        title: '⑦ K8s 部署', part: 'Deployment/Service/Ingress',   icon: '☸️', partKey: null,         color: COLOR.blue },
        { key: 'cicd',       title: '⑧ CI/CD 上线', part: 'Actions · 滚动部署 · 域名',   icon: '🚀', partKey: null,         color: COLOR.green }
    ];

    // 各阶段代码片段总行数（codeHL 行号严格 ≤ 此值，1-based；与 code-buildlab.js 实际行数一致）
    var LINES = {
        plan: 20, auth: 29, common: 35, tickets: 28, orders: 37,
        expiration: 33, payments: 38, k8s: 37, cicd: 24
    };

    // 中央架构图的核心服务/组件（按建造顺序）
    var CORE_PARTS = [
        { pk: 'auth',       icon: '🔐', label: 'Auth 服务' },
        { pk: 'common',     icon: '📚', label: 'common 包' },
        { pk: 'tickets',    icon: '🎫', label: 'Tickets 服务' },
        { pk: 'orders',     icon: '🛒', label: 'Orders 服务' },
        { pk: 'expiration', icon: '⏰', label: 'Expiration 服务' },
        { pk: 'payments',   icon: '💳', label: 'Payments 服务' }
    ];

    /* ───────────────────────── 模块内部状态 ───────────────────────── */
    var state = {
        current: 'plan',
        playing: false,
        installed: {}
    };

    /* ───────────────────────── 基础工具（全部防御式） ───────────────────────── */
    function byId(id) {
        return (typeof document !== 'undefined') ? document.getElementById(id) : null;
    }
    function U() {
        return (typeof window !== 'undefined') ? window.Utils : null;
    }
    function stageOf(key) {
        for (var i = 0; i < STAGES.length; i++) { if (STAGES[i].key === key) return STAGES[i]; }
        return null;
    }
    function indexOf(key) {
        for (var i = 0; i < STAGES.length; i++) { if (STAGES[i].key === key) return i; }
        return -1;
    }
    function escapeHtml(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // 定时器：必须走 Utils.State.setTimeout（禁止裸 setTimeout）
    function later(fn, ms) {
        var u = U();
        if (u && u.State && u.State.setTimeout) return u.State.setTimeout(fn, ms);
        return null;
    }
    function clearTimers() {
        var u = U();
        if (u && u.State && u.State.clearAll) u.State.clearAll();
    }
    function setRunning(v) {
        var u = U();
        if (u && u.State && u.State.setRunning) u.State.setRunning('buildlab', v);
    }

    // 代码联动高亮（复用全局 codeHL / codeHLClear）
    function hl(lines) {
        if (typeof window !== 'undefined' && typeof window.codeHL === 'function') window.codeHL(lines);
    }
    function hlClear() {
        if (typeof window !== 'undefined' && typeof window.codeHLClear === 'function') window.codeHLClear();
    }

    // 阶段说明：同时写入本视图 #bl-explain 与项目说明区（Utils.explain）
    function say(text, type) {
        var box = byId('bl-explain');
        if (box && typeof document !== 'undefined') {
            var item = document.createElement('div');
            item.className = 'bl-exp-item ' + (type || 'info');
            item.style.cssText = 'padding:4px 8px;margin:3px 0;border-left:3px solid ' +
                expColor(type) + ';font-size:12px;line-height:1.5;color:var(--text);' +
                'background:rgba(255,255,255,0.02);border-radius:0 4px 4px 0';
            item.textContent = text;
            box.appendChild(item);
            box.scrollTop = box.scrollHeight;
        }
        var u = U();
        if (u && u.explain) u.explain(text, type || 'info');
    }
    function expColor(type) {
        if (type === 'success') return COLOR.green;
        if (type === 'warn') return COLOR.yellow;
        if (type === 'danger') return COLOR.red;
        return COLOR.blue;
    }
    function clearExplain() {
        var box = byId('bl-explain');
        if (box) box.innerHTML = '';
    }

    // 给元素批量设置内联样式（防御式）
    function css(id, obj) {
        var e = byId(id);
        if (!e) return;
        for (var k in obj) { if (Object.prototype.hasOwnProperty.call(obj, k)) e.style[k] = obj[k]; }
    }
    function activate(id, color) {
        css(id, { opacity: '1', borderColor: color, color: COLOR.text, boxShadow: '0 0 12px ' + color });
    }
    function complete(id) {
        css(id, { opacity: '1', borderColor: COLOR.green, color: COLOR.text, boxShadow: '0 0 10px ' + COLOR.green });
    }
    function blockEl(id) {
        css(id, { opacity: '1', borderColor: COLOR.red, color: COLOR.text, boxShadow: '0 0 12px ' + COLOR.red });
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  HTML 构建：骨架 / 时间轴 / 中央架构图 / 阶段工作区 / 代码面板
     * ═══════════════════════════════════════════════════════════════════ */

    // 时间轴：9 个节点，可点击切换，当前高亮
    function timelineHTML(activeKey) {
        var nodes = STAGES.map(function (s) {
            var on = s.key === activeKey;
            var done = !!state.installed[s.key];
            var bc = on ? COLOR.blue : (done ? COLOR.green : COLOR.border);
            var col = on ? COLOR.blue : (done ? COLOR.green : COLOR.dim);
            var bg = on ? 'rgba(0,229,255,0.10)' : 'transparent';
            return '<button class="bl-tl-node" data-stage="' + s.key + '" ' +
                'style="flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;' +
                'min-width:88px;padding:6px 8px;border:1px solid ' + bc + ';border-radius:8px;' +
                'background:' + bg + ';color:' + col + ';cursor:pointer;font-size:11px;transition:all .25s">' +
                '<span style="font-size:16px">' + s.icon + '</span>' +
                '<span style="white-space:nowrap;font-weight:bold">' + escapeHtml(s.title) + '</span>' +
                '</button>';
        }).join('<span style="flex:0 0 auto;color:var(--text-muted);align-self:center">→</span>');
        return '<div id="bl-timeline" style="display:flex;align-items:stretch;gap:4px;overflow-x:auto;' +
            'padding:8px;background:rgba(0,0,0,0.25);border:1px solid var(--border);border-radius:10px">' +
            nodes + '</div>';
    }

    // 中央架构图底盘：核心服务徽章 + NATS 事件总线（已装亮、当前在装、未装暗）
    function chassisHTML(currentKey) {
        var st = stageOf(currentKey);
        var curPart = st ? st.partKey : null;
        var badges = CORE_PARTS.map(function (p) {
            var lit = !!state.installed[p.pk];
            var working = (curPart === p.pk) && !lit;
            var bc = lit ? COLOR.green : (working ? COLOR.blue : COLOR.border);
            var op = lit ? '1' : (working ? '0.75' : '0.35');
            var col = lit ? COLOR.text : (working ? COLOR.blue : COLOR.muted);
            var glow = lit ? '0 0 10px ' + COLOR.green : 'none';
            var dash = working ? 'dashed' : 'solid';
            return '<div id="bl-part-' + p.pk + '" style="flex:1 1 0;min-width:88px;text-align:center;' +
                'padding:10px 6px;border:1.5px ' + dash + ' ' + bc + ';border-radius:10px;opacity:' + op + ';' +
                'color:' + col + ';box-shadow:' + glow + ';transition:all .45s;background:rgba(0,0,0,0.2)">' +
                '<div style="font-size:22px;line-height:1">' + p.icon + '</div>' +
                '<div style="font-size:11px;margin-top:4px;font-weight:bold">' + p.label + '</div>' +
                '<div id="bl-part-' + p.pk + '-tag" style="font-size:9px;margin-top:2px;color:' +
                (lit ? COLOR.green : COLOR.muted) + '">' + (lit ? '已建 ✓' : (working ? '搭建中…' : '未建')) + '</div>' +
                '</div>';
        }).join('');
        return '<div id="bl-machine" style="border:1px solid var(--border);border-radius:12px;padding:12px;' +
            'background:linear-gradient(180deg,rgba(168,85,247,0.05),rgba(0,0,0,0.25))">' +
            '<div style="font-size:12px;color:var(--purple);font-weight:bold;text-align:center;margin-bottom:8px">' +
            '🏗️ 票务微服务系统 · 逐步搭建成型</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:nowrap;margin-bottom:8px">' + badges + '</div>' +
            '<div id="bl-bus" style="text-align:center;padding:6px;border:1.5px dashed ' + COLOR.border +
            ';border-radius:8px;font-size:11px;color:var(--text-muted);transition:all .45s;background:rgba(0,0,0,0.2)">' +
            '🌊 NATS Streaming 事件总线（各服务发布/订阅事件解耦协作）</div>' +
            '</div>';
    }

    // 阶段工作区：每个阶段画「机制本身」
    function workspaceHTML(key) {
        var head = function (txt, color) {
            return '<div style="font-size:12px;font-weight:bold;color:' + (color || COLOR.blue) +
                ';text-align:center;margin-bottom:10px">' + txt + '</div>';
        };
        var boxStyle = function (id) {
            return 'id="' + id + '" style="opacity:0.4;transition:all .4s;border:1px solid var(--border);' +
                'border-radius:8px;padding:8px 10px;font-size:11px;color:var(--text-muted);text-align:center"';
        };
        var inner = '';

        if (key === 'plan') {
            inner = head('🗺️ 架构规划 · 把业务拆成 5 个服务，用事件连起来', COLOR.purple) +
                '<div style="display:flex;flex-direction:column;gap:8px;max-width:540px;margin:0 auto">' +
                '<div ' + boxStyle('bl-q1') + '>① 每种唯一资源各建一个服务：User/Ticket/Order/Charge</div>' +
                '<div ' + boxStyle('bl-q2') + '>② 数据库 per service —— 服务绝不直连别人的库</div>' +
                '<div ' + boxStyle('bl-q3') + '>③ 需要别人的数据 → 监听事件在本地维护副本</div>' +
                '<div ' + boxStyle('bl-q4') + '>④ 跨服务协作全走异步事件（发布方不认识订阅方）</div>' +
                '<div id="bl-verdict" style="opacity:0.4;transition:all .5s;border:1.5px dashed var(--border);' +
                'border-radius:8px;padding:10px;font-size:13px;font-weight:bold;text-align:center;color:var(--text-muted)">' +
                '蓝图：待规划</div>' +
                '</div>';
        } else if (key === 'auth') {
            inner = head('🔐 Auth 服务 · 注册登录 + 签发 JWT 装进 Cookie', COLOR.blue) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-r0') + '>校验邮箱<br>密码</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-r1') + '>密码哈希<br>加盐存储</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-r2') + '>签发<br>JWT</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-r3') + '>装进<br>Cookie</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-r4') + '>各服务<br>本地验签</div>' +
                '</div>' +
                '<div id="bl-loopback" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;' +
                'font-size:11px;color:var(--text-muted)">🔑 JWT_KEY 来自 K8s Secret，各服务共享同一密钥</div>';
        } else if (key === 'common') {
            inner = head('📚 common 包 · 抽象 Listener/Publisher，各服务安装复用', COLOR.blue) +
                '<div style="display:flex;gap:12px;justify-content:center;align-items:stretch">' +
                '<div style="flex:0 0 240px;border:1px solid var(--border);border-radius:10px;padding:10px;background:rgba(0,0,0,0.2)">' +
                '<div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:6px">@org/common</div>' +
                '<div ' + boxStyle('bl-tf-name') + '>Subjects 枚举（主题名）</div>' +
                '<div ' + boxStyle('bl-tf-desc') + ' >事件接口（subject↔data 绑定）</div>' +
                '<div ' + boxStyle('bl-tf-schema') + ' >Listener&lt;T&gt; 抽象类</div>' +
                '<div ' + boxStyle('bl-tf-exec') + ' >Publisher&lt;T&gt; + 错误类/中间件</div>' +
                '</div>' +
                '<div style="flex:0 0 auto;align-self:center;color:var(--text-muted)">→ npm install →</div>' +
                '<div id="bl-registry" style="flex:0 0 140px;align-self:center;opacity:0.4;transition:all .4s;' +
                'border:1.5px dashed var(--border);border-radius:10px;padding:14px 8px;text-align:center;font-size:11px;color:var(--text-muted)">各服务作为依赖安装<br>改一处全局更新</div>' +
                '</div>';
        } else if (key === 'tickets') {
            inner = head('🎫 Tickets 服务 · 创建门票并发布 ticket:created', COLOR.blue) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-tk0') + '>requireAuth<br>已登录</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-tk1') + '>校验<br>title/price</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-tk2') + '>存票<br>记 userId</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-tk3') + '>发布<br>ticket:created</div>' +
                '</div>' +
                '<div id="bl-tk-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;' +
                'font-size:11px;color:var(--text-muted)">事件 data 带 version，供下游乐观并发控制</div>';
        } else if (key === 'orders') {
            inner = head('🛒 Orders 服务 · 防超卖下单 + 设过期 + 发 order:created', COLOR.blue) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div ' + boxStyle('bl-od0') + '>查本地<br>ticket 副本</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-od1') + '>$in 查<br>是否被占</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-od2') + '>设 expiresAt<br>+15 分钟</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-od3') + '>发布<br>order:created</div>' +
                '</div>' +
                '<div id="bl-od-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;' +
                'font-size:11px;color:var(--text-muted)">已被未取消订单占用 → 拒绝下单，杜绝一票两卖</div>';
        } else if (key === 'expiration') {
            inner = head('⏰ Expiration 服务 · Bull(Redis) 延时队列到点过期', COLOR.yellow) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap">' +
                '<div id="bl-ex-evt" style="opacity:0.5;transition:all .4s;border:1px solid var(--blue);border-radius:8px;padding:8px;font-size:11px;color:var(--blue);text-align:center">收到<br>order:created</div>' +
                '<span style="color:var(--text-muted)">→ 算 delay →</span>' +
                '<div ' + boxStyle('bl-ex-q') + '>入 Bull 队列<br>带 delay</div>' +
                '<span style="color:var(--text-muted)">⏳ 倒计时</span>' +
                '<div ' + boxStyle('bl-ex-fire') + '>到点出队<br>process</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-ex-pub') + '>发布<br>expiration:complete</div>' +
                '</div>' +
                '<div id="bl-ex-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;' +
                'font-size:11px;color:var(--text-muted)">delay = expiresAt - now，任务到点才被处理</div>';
        } else if (key === 'payments') {
            inner = head('💳 Payments 服务 · 三道闸门 + Stripe 扣款 + 订单完成', COLOR.green) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap">' +
                '<div id="bl-pay-pkt" style="opacity:0.5;transition:all .4s;border:1px solid var(--blue);border-radius:50%;width:46px;height:46px;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--blue)">付款</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-pay1') + '>闸门①<br>订单存在</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-pay2') + '>闸门②<br>是本人</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-pay3') + '>闸门③<br>未取消</div>' +
                '<span style="color:var(--text-muted)">→</span>' +
                '<div ' + boxStyle('bl-pay4') + '>Stripe<br>charge</div>' +
                '</div>' +
                '<div id="bl-pay-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">扣款成功 → 发 payment:created → 订单置 Complete（终态）</div>';
        } else if (key === 'k8s') {
            inner = head('☸️ K8s 部署 · 每服务一套 Deployment+Service，Ingress 统一入口', COLOR.blue) +
                '<div style="max-width:500px;margin:0 auto">' +
                '<div id="bl-k1" style="opacity:0.4;transition:all .4s;border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:11px;color:var(--text-muted);text-align:center;margin-bottom:6px">① Deployment 声明副本，挂了自愈、升级滚动更新</div>' +
                '<div id="bl-k2" style="opacity:0.4;transition:all .4s;border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:11px;color:var(--text-muted);text-align:center;margin-bottom:6px">② ClusterIP Service 给漂移的 Pod 稳定入口，服务名互访</div>' +
                '<div id="bl-k3" style="opacity:0.4;transition:all .4s;border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:11px;color:var(--text-muted);text-align:center;margin-bottom:6px">③ Ingress-Nginx 按 path 把外部流量分发到各服务</div>' +
                '<div id="bl-k4" style="opacity:0.4;transition:all .4s;border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:11px;color:var(--text-muted);text-align:center">④ Skaffold 监听文件变更，改代码自动重建并同步进集群</div>' +
                '</div>';
        } else if (key === 'cicd') {
            inner = head('🚀 CI/CD 上线 · PR 测试门禁 → 滚动部署 → 域名上线', COLOR.green) +
                '<div style="display:flex;align-items:center;justify-content:center;gap:3px;flex-wrap:wrap;font-size:10px">' +
                '<div id="bl-seg0" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">📥 PR</div>' +
                '<span id="bl-arr0" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg1" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">🧪 跑测试</div>' +
                '<span id="bl-arr1" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg2" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">✅ 合并 main</div>' +
                '<span id="bl-arr2" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg3" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">🔨 构建推镜像</div>' +
                '<span id="bl-arr3" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg4" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">♻️ 滚动重启</div>' +
                '<span id="bl-arr4" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg5" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">🌐 DNS/域名</div>' +
                '<span id="bl-arr5" style="color:var(--text-muted)">→</span>' +
                '<div id="bl-seg6" style="opacity:0.45;transition:all .4s;border:1px solid var(--border);border-radius:6px;padding:6px 8px;color:var(--text-muted)">🎉 上线</div>' +
                '</div>' +
                '<div id="bl-assemble-note" style="opacity:0.4;transition:all .4s;text-align:center;margin-top:10px;font-size:11px;color:var(--text-muted)">从 PR 到公网上线：等待流水线跑通…</div>';
        }

        return '<div id="bl-work" style="margin-top:14px;border:1px solid var(--border);border-radius:12px;' +
            'padding:14px;background:rgba(0,0,0,0.2);min-height:160px">' + inner + '</div>';
    }

    function stageHTML(key) {
        return chassisHTML(key) + workspaceHTML(key);
    }

    // 代码面板 .code-body（逐行 .code-line#cl-N），复用 codeHL 机制
    function codeBodyHTML(key) {
        var total = LINES[key] || 1;
        var raw = '', lang = 'TypeScript';
        var data = (typeof window !== 'undefined' && window.CODE_DATA_BUILDLAB) ? window.CODE_DATA_BUILDLAB[key] : null;
        if (data && typeof data === 'object') { raw = data.code || ''; lang = data.lang || lang; }
        else if (typeof data === 'string') { raw = data; }

        var lines;
        if (raw && raw.length) {
            lines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
        } else {
            lines = [];
            for (var i = 1; i <= total; i++) {
                lines.push('// ' + key + ' · 代码第 ' + i + ' 行（接入 window.CODE_DATA_BUILDLAB 后显示真实源码）');
            }
        }
        var body = lines.map(function (line, idx) {
            var n = idx + 1;
            var lc = escapeHtml(line);
            if (lc === '') lc = '&nbsp;';
            return '<div class="code-line" id="cl-' + n + '"><span class="ln">' + n +
                '</span><span class="lc">' + lc + '</span></div>';
        }).join('');
        var st = stageOf(key);
        var title = st ? (st.icon + ' ' + st.title) : key;
        return '<div class="code-head" style="display:flex;justify-content:space-between;align-items:center;' +
            'padding:6px 10px;border-bottom:1px solid var(--border)">' +
            '<span class="code-title" style="font-size:12px;color:var(--text)">📄 建造代码 · ' + escapeHtml(title) +
            ' <small style="color:var(--text-dim)">' + escapeHtml(lang) + '</small></span></div>' +
            '<div class="code-body" id="bl-code-body" style="max-height:460px;overflow:auto;padding:6px 0">' + body + '</div>';
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  对外渲染：renderShell / render
     * ═══════════════════════════════════════════════════════════════════ */

    function renderShell() {
        return '' +
            '<div id="bl-root" style="display:flex;flex-direction:column;gap:12px;width:100%;color:var(--text)">' +
                timelineHTML(state.current) +
                '<div style="display:grid;grid-template-columns:1.35fr 1fr;gap:12px;align-items:start">' +
                    '<div id="bl-stage" style="min-height:340px;border:1px solid var(--border);border-radius:12px;' +
                        'padding:12px;background:rgba(0,0,0,0.15)">' + stageHTML(state.current) + '</div>' +
                    '<div id="bl-code" style="border:1px solid var(--border);border-radius:12px;overflow:hidden;' +
                        'background:rgba(0,0,0,0.25)">' + codeBodyHTML(state.current) + '</div>' +
                '</div>' +
                '<div id="bl-explain" style="max-height:140px;overflow:auto;border:1px solid var(--border);' +
                    'border-radius:10px;padding:8px 10px;background:rgba(0,0,0,0.2)"></div>' +
                '<div id="bl-controls" style="display:flex;gap:8px;align-items:center;justify-content:center;' +
                    'padding:8px;border:1px solid var(--border);border-radius:10px;background:rgba(0,0,0,0.2)">' +
                    '<button id="bl-prev" class="btn">⏮ 上一阶段</button>' +
                    '<button id="bl-play" class="btn primary">▶ 自动连播</button>' +
                    '<button id="bl-next" class="btn">下一阶段 ⏭</button>' +
                    '<button id="bl-reset" class="btn">🔄 重置</button>' +
                '</div>' +
            '</div>';
    }

    function render(stageKey) {
        var key = stageOf(stageKey) ? stageKey : state.current;
        return '' +
            '<div id="bl-stage" style="min-height:340px;border:1px solid var(--border);border-radius:12px;' +
                'padding:12px;background:rgba(0,0,0,0.15)">' + stageHTML(key) + '</div>' +
            '<div id="bl-code" style="border:1px solid var(--border);border-radius:12px;overflow:hidden;' +
                'background:rgba(0,0,0,0.25)">' + codeBodyHTML(key) + '</div>';
    }

    function paintStage(key) {
        var stage = byId('bl-stage');
        if (stage) stage.innerHTML = stageHTML(key);
        var code = byId('bl-code');
        if (code) code.innerHTML = codeBodyHTML(key);
        refreshTimeline();
    }

    function refreshTimeline() {
        for (var i = 0; i < STAGES.length; i++) {
            var s = STAGES[i];
            var node = nodeBtn(s.key);
            if (!node) continue;
            var on = s.key === state.current;
            var done = !!state.installed[s.key];
            node.style.borderColor = on ? COLOR.blue : (done ? COLOR.green : COLOR.border);
            node.style.color = on ? COLOR.blue : (done ? COLOR.green : COLOR.dim);
            node.style.background = on ? 'rgba(0,229,255,0.10)' : 'transparent';
        }
    }
    function nodeBtn(key) {
        if (typeof document === 'undefined' || !document.querySelector) return null;
        return document.querySelector('.bl-tl-node[data-stage="' + key + '"]');
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  九阶段建造动画（每个 ≥4 步，配 codeHL，行号 ≤ LINES[key]）
     *  约定：PLAYERS[key](done) 播完该阶段动画后调用 done（用于自动连播衔接）
     * ═══════════════════════════════════════════════════════════════════ */

    // 把核心服务标记为已建好（架构图上对应徽章绿色常亮）
    function markInstalled(pk) {
        if (!pk) return;
        state.installed[pk] = true;
        complete('bl-part-' + pk);
        css('bl-part-' + pk, { border: '1.5px solid ' + COLOR.green });
        var tag = byId('bl-part-' + pk + '-tag');
        if (tag) { tag.textContent = '已建 ✓'; tag.style.color = COLOR.green; }
    }
    // 点亮中央事件总线
    function litBus() {
        css('bl-bus', { borderColor: COLOR.green, color: COLOR.text, borderStyle: 'solid', boxShadow: '0 0 10px ' + COLOR.green });
    }

    var PLAYERS = {
        // ⓪ 架构规划：四条铁律逐条亮起 + 结论
        plan: function (done) {
            say('===== 🗺️ ⓪ 架构规划 · 把业务拆成 5 个服务，用事件连起来 =====', 'info');
            later(function () { say('① 每种唯一资源各建一个服务：User→auth、Ticket→tickets、Order→orders、Charge→payments', 'info'); hl([4, 9]); activate('bl-q1', COLOR.purple); }, 400);
            later(function () { say('② 数据库 per service：每个服务独占自己的库，绝不直连别人的数据库', 'info'); hl([10, 12]); activate('bl-q2', COLOR.purple); }, 1600);
            later(function () { say('③ 需要别人的数据 → 监听事件在本地维护副本，下单只读自己的库', 'info'); hl([13, 16]); activate('bl-q3', COLOR.blue); }, 2800);
            later(function () { say('④ 跨服务协作全走异步事件，发布方不认识订阅方，新增服务不改旧服务', 'info'); hl([17, 20]); activate('bl-q4', COLOR.blue); }, 4000);
            later(function () {
                say('✓ 蓝图就绪：5 服务 + NATS 事件总线，开始从零逐个搭建', 'success');
                hl([5, 9]);
                css('bl-verdict', { opacity: '1', border: '1.5px solid ' + COLOR.green, color: COLOR.green, boxShadow: '0 0 12px ' + COLOR.green });
                var v = byId('bl-verdict'); if (v) v.textContent = '蓝图：✅ 5 服务 + 事件总线 —— 开始搭建';
                litBus();
                state.installed.plan = true;
                refreshTimeline();
                if (done) done();
            }, 5200);
        },

        // ① Auth 服务：注册→哈希→签发 JWT→Cookie→各服务验签
        auth: function (done) {
            say('===== 🔐 ① Auth 服务 · 注册登录 + JWT/Cookie =====', 'info');
            later(function () { say('① 注册路由先校验邮箱格式与密码长度，邮箱唯一性检查', 'info'); hl([5, 11]); activate('bl-r0', COLOR.blue); }, 400);
            later(function () { say('② 密码绝不存明文：pre-save 钩子里自动加盐哈希后保存', 'info'); hl([13, 15]); activate('bl-r1', COLOR.blue); }, 1600);
            later(function () { say('③ 签发自包含 JWT，用 JWT_KEY 签名（密钥来自 K8s Secret 注入的环境变量）', 'info'); hl([17, 21]); activate('bl-r2', COLOR.yellow); }, 2800);
            later(function () { say('④ 把 JWT 放进 cookie-session，随后续请求自动回传', 'info'); hl([23, 24]); activate('bl-r3', COLOR.pink); }, 4000);
            later(function () { say('⑤ 各服务共享同一 JWT_KEY，本地验签即可识别用户，无需回 auth 查询', 'info'); hl([1, 3]); activate('bl-r4', COLOR.green); css('bl-loopback', { opacity: '1', color: COLOR.green, borderColor: COLOR.green }); }, 5200);
            later(function () {
                say('✓ Auth 服务建成：集市能认人了，第一个服务点亮', 'success');
                hl([26, 27]);
                markInstalled('auth');
                if (done) done();
            }, 6400);
        },

        // ② common 包：抽象件逐个亮 + 各服务安装
        common: function (done) {
            say('===== 📚 ② common 包 · 抽象 Listener/Publisher，各服务复用 =====', 'info');
            later(function () { say('① Subjects 枚举固定主题名字符串，杜绝魔法字符串', 'info'); hl([4, 9]); activate('bl-tf-name', COLOR.purple); }, 400);
            later(function () { say('② 事件接口把 subject 与 data 类型绑定，泛型确保发对主题、带对数据', 'info'); hl([11, 12]); activate('bl-tf-desc', COLOR.blue); }, 1600);
            later(function () { say('③ Listener<T> 抽象基类封装订阅/queue group/manual ack/durable 全套样板', 'info'); hl([14, 30]); activate('bl-tf-schema', COLOR.yellow); }, 2800);
            later(function () { say('④ 还有 Publisher<T>、错误类、中间件，全收进 common 包', 'info'); hl([1, 2]); activate('bl-tf-exec', COLOR.pink); }, 4000);
            later(function () { say('⑤ 发布到 NPM，各服务 npm install 引用，改一处全局更新', 'info'); hl([31, 33]); activate('bl-registry', COLOR.green); }, 5200);
            later(function () {
                say('✓ common 包建成：消除重复样板，子类只填差异部分', 'success');
                hl([16, 18]);
                markInstalled('common');
                if (done) done();
            }, 6400);
        },

        // ③ Tickets 服务：登录→校验→存票→发事件
        tickets: function (done) {
            say('===== 🎫 ③ Tickets 服务 · 门票 CRUD + 发 ticket:created =====', 'info');
            later(function () { say('① requireAuth 守门：未登录不能挂售门票', 'info'); hl([5, 5]); activate('bl-tk0', COLOR.blue); }, 400);
            later(function () { say('② express-validator 校验 title 非空、price > 0', 'info'); hl([6, 8]); activate('bl-tk1', COLOR.blue); }, 1500);
            later(function () { say('③ 存票并把创建者 id 记到票上（归属，后续改价要校验票主）', 'info'); hl([11, 16]); activate('bl-tk2', COLOR.yellow); }, 2600);
            later(function () { say('④ 发布 ticket:created，data 带 version 供下游乐观并发控制', 'info'); hl([18, 26]); activate('bl-tk3', COLOR.green); }, 3800);
            later(function () {
                say('✓ Tickets 服务建成：门票变更通过事件广播，orders 等服务订阅维护副本', 'success');
                hl([18, 25]);
                css('bl-tk-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                litBus();
                markInstalled('tickets');
                if (done) done();
            }, 5000);
        },

        // ④ Orders 服务：查副本→$in 防超卖→设过期→发事件
        orders: function (done) {
            say('===== 🛒 ④ Orders 服务 · 防超卖下单 + 设过期 + 发 order:created =====', 'info');
            later(function () { say('① 从本地 ticket 副本查票（监听 ticket 事件维护，不直连 tickets 服务）', 'info'); hl([6, 8]); activate('bl-od0', COLOR.blue); }, 400);
            later(function () { say('② 防超卖：$in 状态查询这张票是否已被「未取消」的订单占用', 'warn'); hl([10, 13]); activate('bl-od1', COLOR.yellow); }, 1600);
            later(function () { say('③ 未被占用 → 以此刻 +15 分钟算出 expiresAt 支付窗口', 'info'); hl([16, 24]); activate('bl-od2', COLOR.purple); }, 2800);
            later(function () { say('④ 发布 order:created，带 expiresAt 时间锚点，expiration 服务据此安排取消', 'info'); hl([27, 33]); activate('bl-od3', COLOR.green); }, 4000);
            later(function () {
                say('✓ Orders 服务建成：本地副本解耦 + $in 防超卖 + 过期锚点，下单闭环', 'success');
                hl([10, 13]);
                css('bl-od-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                litBus();
                markInstalled('orders');
                if (done) done();
            }, 5200);
        },

        // ⑤ Expiration 服务：收事件→入队→倒计时→出队→发完成事件
        expiration: function (done) {
            say('===== ⏰ ⑤ Expiration 服务 · Bull 延时队列到点过期 =====', 'info');
            later(function () { say('① OrderCreated 监听器收到订单，取出 expiresAt 时间锚点', 'info'); hl([25, 29]); activate('bl-ex-evt', COLOR.blue); }, 400);
            later(function () { say('② 计算 delay = expiresAt - now，把 {orderId} 入 Bull 队列并设 delay', 'info'); hl([30, 33]); activate('bl-ex-q', COLOR.yellow); }, 1600);
            later(function () { say('③ Bull(基于 Redis) 持有任务倒计时，到点才出队 —— 不是普通 FIFO', 'info'); hl([3, 8]); activate('bl-ex-fire', COLOR.purple); }, 2800);
            later(function () { say('④ 延时结束触发 process 处理器，发布 expiration:complete', 'info'); hl([10, 14]); activate('bl-ex-pub', COLOR.green); }, 4000);
            later(function () {
                say('✓ Expiration 服务建成：把订单剩余等待时间转成队列延时，到点精确触发', 'success');
                hl([10, 14]);
                css('bl-ex-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                litBus();
                markInstalled('expiration');
                if (done) done();
            }, 5200);
        },

        // ⑥ Payments 服务：三道闸门 + Stripe 扣款 + 完成事件
        payments: function (done) {
            say('===== 💳 ⑥ Payments 服务 · 三道闸门 + Stripe 扣款 + 订单完成 =====', 'info');
            later(function () { say('付款请求进入，先过三道闸门再扣款', 'info'); hl([3, 9]); activate('bl-pay-pkt', COLOR.blue); }, 400);
            later(function () { say('① 闸门①：订单必须存在（本地副本，监听 order 事件维护），否则 404', 'info'); hl([11, 13]); complete('bl-pay1'); }, 1500);
            later(function () { say('② 闸门②：订单必须属于当前用户，防替他人付款，否则 401', 'info'); hl([15, 16]); complete('bl-pay2'); }, 2600);
            later(function () { say('③ 闸门③：订单不能已被取消，否则 400', 'info'); hl([18, 21]); complete('bl-pay3'); }, 3700);
            later(function () { say('④ 三关全过 → 用一次性 token 向 Stripe 扣款（真实卡号不经过本服务器）', 'info'); hl([23, 28]); activate('bl-pay4', COLOR.green); }, 4800);
            later(function () {
                say('✓ Payments 服务建成：扣款成功发 payment:created，订单置 Complete（终态，不再被过期取消）', 'success');
                hl([33, 35]);
                css('bl-pay-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                litBus();
                markInstalled('payments');
                if (done) done();
            }, 6000);
        },

        // ⑦ K8s 部署：四条要点逐条亮，六服务全部进集群
        k8s: function (done) {
            say('===== ☸️ ⑦ K8s 部署 · Deployment/Service/Ingress/Skaffold =====', 'info');
            CORE_PARTS.forEach(function (p) { markInstalled(p.pk); });
            litBus();
            later(function () { say('① 每个服务一套 Deployment：声明副本数，Pod 挂了自愈，升级滚动更新零停机', 'info'); hl([1, 12]); complete('bl-k1'); }, 500);
            later(function () { say('② 配 ClusterIP Service：给会漂移的 Pod 稳定入口，服务间用服务名互访', 'info'); hl([26, 36]); complete('bl-k2'); }, 1700);
            later(function () { say('③ Ingress-Nginx 按 path 把外部流量分发：/api/orders 到 orders-srv:3000', 'info'); hl([37, 37]); complete('bl-k3'); }, 2900);
            later(function () { say('④ 本地用 Skaffold 监听文件变更，自动重建并同步进集群', 'info'); hl([14, 22]); complete('bl-k4'); }, 4100);
            later(function () {
                say('✓ 全部服务跑进 K8s 集群：声明式编排 + 服务发现 + 统一入口', 'success');
                hl([18, 24]);
                state.installed.k8s = true;
                refreshTimeline();
                if (done) done();
            }, 5300);
        },

        // ⑧ CI/CD 上线：流水线七段逐段点亮
        cicd: function (done) {
            say('===== 🚀 ⑧ CI/CD 上线 · PR 门禁 → 滚动部署 → 域名上线 =====', 'info');
            var segs = ['bl-seg0', 'bl-seg1', 'bl-seg2', 'bl-seg3', 'bl-seg4', 'bl-seg5', 'bl-seg6'];
            function lightSeg(i, color) {
                css(segs[i], { opacity: '1', borderColor: color, color: COLOR.text, boxShadow: '0 0 10px ' + color });
                if (i > 0) css('bl-arr' + (i - 1), { color: color });
            }
            later(function () { say('① 开发者推分支、开 PR（dev → main）', 'info'); hl([1, 5]); lightSeg(0, COLOR.blue); }, 500);
            later(function () { say('② on pull_request 触发 GitHub Actions 跑该服务测试（红绿门禁）', 'info'); hl([6, 12]); lightSeg(1, COLOR.yellow); }, 1500);
            later(function () { say('③ 测试全绿才允许合并进 main（paths 选择性触发，改谁测谁）', 'info'); hl([7, 7]); lightSeg(2, COLOR.green); }, 2500);
            later(function () { say('④ 合并 main 触发部署：docker build 构建镜像并推送到镜像仓库', 'info'); hl([13, 17]); lightSeg(3, COLOR.blue); }, 3500);
            later(function () { say('⑤ 连上托管集群，kubectl rollout restart 滚动重启对应 Deployment 拉新镜像', 'info'); hl([18, 23]); lightSeg(4, COLOR.pink); }, 4500);
            later(function () { say('⑥ 买域名 → DNS 指向集群 LoadBalancer → Ingress 配真实 host', 'info'); hl([24, 24]); lightSeg(5, COLOR.purple); }, 5500);
            later(function () {
                say('🎉 上线成功：从 PR 到公网，整套票务微服务系统对外开门营业', 'success');
                hl([22, 24]);
                lightSeg(6, COLOR.green);
                css('bl-assemble-note', { opacity: '1', color: COLOR.green, borderColor: COLOR.green });
                var n = byId('bl-assemble-note'); if (n) n.textContent = '✅ 全链路跑通：测试门禁 → 滚动部署 → 域名上线';
                state.installed.cicd = true;
                refreshTimeline();
                if (done) done();
            }, 6700);
        }
    };

    // 播放某阶段动画；playNext 决定播完是否自动衔接下一阶段
    function playStage(key, playNext) {
        var player = PLAYERS[key];
        if (!player) { if (playNext) advanceOrStop(); return; }
        player(function () {
            if (state.playing && playNext) {
                later(function () { advanceOrStop(); }, 900);
            } else if (!playNext) {
                setRunning(false);
            }
        });
    }

    function advanceOrStop() {
        var idx = indexOf(state.current);
        if (idx < 0) idx = 0;
        if (idx >= STAGES.length - 1) {
            state.playing = false;
            setRunning(false);
            updatePlayBtn();
            say('🎉 九阶段建造流水线全部完成：一套票务微服务系统已亲手搭成', 'success');
            return;
        }
        var nextKey = STAGES[idx + 1].key;
        state.current = nextKey;
        clearTimers();
        hlClear();
        paintStage(nextKey);
        playStage(nextKey, true);
    }

    function updatePlayBtn() {
        var btn = byId('bl-play');
        if (btn) btn.textContent = state.playing ? '⏸ 暂停连播' : '▶ 自动连播';
    }

    /* ═══════════════════════════════════════════════════════════════════
     *  对外控制：goToStage / play / pause / reset / current
     * ═══════════════════════════════════════════════════════════════════ */

    function goToStage(stageKey) {
        if (!stageOf(stageKey)) return;
        clearTimers();
        hlClear();
        setRunning(true);
        state.current = stageKey;
        paintStage(stageKey);
        playStage(stageKey, state.playing);
    }

    function play() {
        state.playing = true;
        updatePlayBtn();
        clearTimers();
        hlClear();
        setRunning(true);
        paintStage(state.current);
        playStage(state.current, true);
    }

    function pause() {
        state.playing = false;
        setRunning(false);
        clearTimers();
        updatePlayBtn();
        say('⏸ 已暂停自动连播', 'warn');
    }

    function reset() {
        state.playing = false;
        state.current = STAGES[0].key;
        state.installed = {};
        clearTimers();
        hlClear();
        setRunning(false);
        clearExplain();
        var root = byId('bl-root');
        if (root) root.outerHTML = renderShell();
        bindControls();
        updatePlayBtn();
        say('🔄 已重置到 ⓪ 架构规划', 'info');
    }

    function current() {
        return state.current;
    }

    /* ───────────────────────── 事件绑定 ───────────────────────── */
    function bindControls() {
        var prev = byId('bl-prev');
        if (prev) prev.onclick = function () {
            state.playing = false; updatePlayBtn();
            var idx = indexOf(state.current);
            if (idx > 0) goToStage(STAGES[idx - 1].key);
        };
        var next = byId('bl-next');
        if (next) next.onclick = function () {
            state.playing = false; updatePlayBtn();
            var idx = indexOf(state.current);
            if (idx < STAGES.length - 1) goToStage(STAGES[idx + 1].key);
        };
        var playBtn = byId('bl-play');
        if (playBtn) playBtn.onclick = function () {
            if (state.playing) { pause(); } else { play(); }
        };
        var resetBtn = byId('bl-reset');
        if (resetBtn) resetBtn.onclick = function () { reset(); };

        if (typeof document !== 'undefined' && document.querySelectorAll) {
            var nodes = document.querySelectorAll('.bl-tl-node');
            for (var i = 0; i < nodes.length; i++) {
                (function (node) {
                    node.onclick = function () {
                        state.playing = false; updatePlayBtn();
                        var k = node.getAttribute('data-stage');
                        if (k) goToStage(k);
                    };
                })(nodes[i]);
            }
        }
    }

    /* ───────────────────────── 打开入口 ───────────────────────── */
    function openBuildLab() {
        var host = byId('buildlab-body') || byId('buildlab-modal') || byId('bl-host');
        if (host && host.id === 'buildlab-modal' && host.querySelector) {
            var mb = host.querySelector('.modal-body');
            if (mb) host = mb;
        }
        if (host) {
            host.innerHTML = renderShell();
            bindControls();
        }
        var modal = byId('buildlab-modal');
        if (modal && modal.classList) modal.classList.add('show');
        state.playing = false;
        state.current = STAGES[0].key;
        state.installed = {};
        refreshTimeline();
        return state.current;
    }

    /* ───────────────────────── 导出 ───────────────────────── */
    if (typeof window !== 'undefined') {
        window.BuildLab = {
            stages: STAGES,
            lineCounts: LINES,
            renderShell: renderShell,
            render: render,
            goToStage: goToStage,
            bindControls: bindControls,
            play: play,
            pause: pause,
            reset: reset,
            current: current
        };
        window.openBuildLab = openBuildLab;
    }
})();
