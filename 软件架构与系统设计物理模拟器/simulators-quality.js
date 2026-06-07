/**
 * 质量属性模块模拟器 (quality)
 * 5 个知识点的完整可视化动画
 */
(function (S) {

    // ==================== 001: 性能指标 ====================

    S.performanceMetrics = function () {
        var U = Utils;
        var $ = U.$, explain = U.explain, State = U.State, flyBall = U.flyBall;

        explain('===== 🚀 性能指标 =====', 'info');
        explain('响应时间 = 处理时间 + 等待时间。用百分位(P50/P95/P99)衡量而非平均值。', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:16px;width:100%">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:12px;text-align:center">请求-响应管道：响应时间 = 等待时间 + 处理时间</div>
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:16px">
                        <div style="text-align:center;min-width:60px">
                            <div style="font-size:24px">💻</div>
                            <div style="font-size:10px;color:var(--text-dim)">客户端</div>
                        </div>
                        <div id="perf-pipe-req" style="flex:1;position:relative;height:28px;background:rgba(0,0,0,0.3);border-radius:4px">
                            <span style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);font-size:9px;color:var(--text-muted)">请求 →</span>
                        </div>
                        <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
                            <div id="perf-queue" style="padding:6px 12px;background:rgba(234,179,8,0.1);border:1px solid var(--yellow);border-radius:6px;font-size:10px;color:var(--yellow);transition:all 0.4s">
                                📥 排队等待
                            </div>
                            <div id="perf-process" style="padding:6px 12px;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:6px;font-size:10px;color:var(--blue);transition:all 0.4s">
                                ⚙️ 处理中
                            </div>
                        </div>
                        <div id="perf-pipe-res" style="flex:1;position:relative;height:28px;background:rgba(0,0,0,0.3);border-radius:4px">
                            <span style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);font-size:9px;color:var(--text-muted)">← 响应</span>
                        </div>
                        <div style="text-align:center;min-width:60px">
                            <div style="font-size:24px">🖥️</div>
                            <div style="font-size:10px;color:var(--text-dim)">服务器</div>
                        </div>
                    </div>
                    <div style="font-size:10px;color:var(--text-muted);text-align:center;margin-bottom:14px">百分位延迟分布</div>
                    <div id="perf-bars" style="display:flex;align-items:flex-end;justify-content:center;gap:20px;height:100px;padding:0 20px">
                        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:1">
                            <div id="pbar-50" style="width:100%;background:var(--green);border-radius:4px 4px 0 0;transition:height 1s;height:0"></div>
                            <div style="font-size:10px;color:var(--green);font-family:var(--mono)">P50</div>
                            <div id="pval-50" style="font-size:9px;color:var(--text-muted);font-family:var(--mono)">--</div>
                        </div>
                        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:1">
                            <div id="pbar-95" style="width:100%;background:var(--yellow);border-radius:4px 4px 0 0;transition:height 1s;height:0"></div>
                            <div style="font-size:10px;color:var(--yellow);font-family:var(--mono)">P95</div>
                            <div id="pval-95" style="font-size:9px;color:var(--text-muted);font-family:var(--mono)">--</div>
                        </div>
                        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex:1">
                            <div id="pbar-99" style="width:100%;background:var(--red);border-radius:4px 4px 0 0;transition:height 1s;height:0"></div>
                            <div style="font-size:10px;color:var(--red);font-family:var(--mono)">P99</div>
                            <div id="pval-99" style="font-size:9px;color:var(--text-muted);font-family:var(--mono)">--</div>
                        </div>
                    </div>
                    <div id="perf-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center">
                        ⏳ 准备发送请求...
                    </div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 客户端发送请求 → 请求进入服务器队列排队等待。', 'info');
            codeHL(4);
            flyBall($('perf-pipe-req'), { dir: 'l2r', label: 'REQ', color: 'var(--blue)', dur: '1s' });
            if ($('perf-status')) $('perf-status').textContent = '📤 请求已发送...';
        }, 600);

        State.setTimeout(function () {
            explain('② 等待时间：请求在队列中排队，受并发量和资源争用影响。', 'info');
            codeHL(7);
            if ($('perf-queue')) {
                $('perf-queue').style.boxShadow = '0 0 16px rgba(234,179,8,0.5)';
                $('perf-queue').style.background = 'rgba(234,179,8,0.25)';
            }
            if ($('perf-status')) $('perf-status').textContent = '📥 请求排队中... 等待时间累积';
        }, 2000);

        State.setTimeout(function () {
            explain('③ 处理时间：CPU/IO 实际执行业务逻辑，这是响应时间的另一部分。', 'info');
            codeHL(6);
            if ($('perf-queue')) { $('perf-queue').style.boxShadow = 'none'; $('perf-queue').style.background = 'rgba(234,179,8,0.1)'; }
            if ($('perf-process')) {
                $('perf-process').style.boxShadow = '0 0 16px rgba(0,229,255,0.5)';
                $('perf-process').style.background = 'rgba(0,229,255,0.25)';
            }
            if ($('perf-status')) $('perf-status').textContent = '⚙️ 服务器处理中... CPU 计算 + 数据库查询';
        }, 3600);

        State.setTimeout(function () {
            explain('④ 处理完成，响应返回客户端。总响应时间 = 50ms等待 + 120ms处理 = 170ms。', 'info');
            codeHL(5);
            if ($('perf-process')) { $('perf-process').style.boxShadow = 'none'; $('perf-process').style.background = 'rgba(0,229,255,0.1)'; }
            flyBall($('perf-pipe-res'), { dir: 'r2l', label: 'RES', color: 'var(--green)', dur: '1s' });
            if ($('perf-status')) $('perf-status').textContent = '📥 响应已返回！总延迟 170ms';
        }, 5200);

        State.setTimeout(function () {
            explain('⑤ 百分位分布：P50=45ms(中位数)、P95=320ms(长尾)、P99=1200ms(尾延迟)。', 'warn');
            codeHL([22, 25]);
            if ($('pbar-50')) $('pbar-50').style.height = '30px';
            if ($('pval-50')) $('pval-50').textContent = '45ms';
            if ($('pbar-95')) $('pbar-95').style.height = '60px';
            if ($('pval-95')) $('pval-95').textContent = '320ms';
            if ($('pbar-99')) $('pbar-99').style.height = '90px';
            if ($('pval-99')) $('pval-99').textContent = '1200ms';
            if ($('perf-status')) $('perf-status').innerHTML = '⚠️ <span style="color:var(--red)">P99 尾延迟 1200ms</span> — 1% 用户体验极差，平均值掩盖了真相！';
        }, 6800);

        State.setTimeout(function () {
            explain('✅ 总结：用百分位而非平均值衡量性能，P99 尾延迟才是系统瓶颈真相。', 'success');
            codeHL(26);
            State.setRunning('quality', false);
        }, 8800);
    };

    // ==================== 002: 可扩展性三维度 ====================

    S.scalabilityDimensions = function () {
        var U = Utils;
        var $ = U.$, explain = U.explain, State = U.State, flyBall = U.flyBall;

        explain('===== 📈 可扩展性三维度 =====', 'info');
        explain('垂直扩展(升级硬件)、水平扩展(增加实例)、团队扩展(拆分代码库)三个正交维度。', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:16px;width:100%">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:12px;text-align:center">三种扩展维度对比</div>
                    <div style="display:flex;gap:10px;flex-wrap:wrap">
                        <div id="dim-vert" style="flex:1;min-width:140px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:12px;transition:all 0.5s">
                            <div style="font-size:11px;color:var(--blue);font-weight:bold;margin-bottom:8px">📐 垂直扩展 (Scale Up)</div>
                            <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
                                <div id="vert-srv" style="padding:8px 16px;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:6px;text-align:center;transition:all 0.6s">
                                    <div style="font-size:18px">🖥️</div>
                                    <div style="font-size:9px;color:var(--text-dim)">单台服务器</div>
                                    <div id="vert-spec" style="font-size:9px;color:var(--blue);font-family:var(--mono)">4C/8G</div>
                                </div>
                            </div>
                        </div>
                        <div id="dim-horiz" style="flex:1;min-width:140px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:12px;transition:all 0.5s">
                            <div style="font-size:11px;color:var(--purple);font-weight:bold;margin-bottom:8px">📏 水平扩展 (Scale Out)</div>
                            <div id="horiz-srvs" style="display:flex;flex-direction:column;align-items:center;gap:4px">
                                <div id="lb-node" style="padding:4px 10px;background:rgba(168,85,247,0.15);border:1px solid var(--purple);border-radius:4px;font-size:9px;color:var(--purple);opacity:0;transition:all 0.4s">⚖️ 负载均衡</div>
                                <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center" id="horiz-cluster">
                                    <div style="padding:6px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:4px;text-align:center;font-size:14px">🖥️</div>
                                </div>
                            </div>
                        </div>
                        <div id="dim-team" style="flex:1;min-width:140px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;padding:12px;transition:all 0.5s">
                            <div style="font-size:11px;color:var(--green);font-weight:bold;margin-bottom:8px">👥 团队扩展 (Team Scale)</div>
                            <div id="team-area" style="display:flex;flex-direction:column;align-items:center;gap:6px">
                                <div id="monolith" style="padding:8px 16px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:6px;text-align:center;transition:all 0.5s">
                                    <div style="font-size:14px">📦</div>
                                    <div style="font-size:9px;color:var(--text-dim)">单体代码库</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div id="scale-status" style="margin-top:12px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center">
                        ⏳ 准备演示三种扩展方式...
                    </div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 垂直扩展：升级单台服务器的 CPU/RAM，简单但有物理上限。', 'info');
            codeHL(5);
            if ($('dim-vert')) { $('dim-vert').style.borderColor = 'var(--blue)'; $('dim-vert').style.boxShadow = '0 0 16px rgba(0,229,255,0.3)'; }
            if ($('vert-srv')) {
                $('vert-srv').style.transform = 'scale(1.15)';
                $('vert-srv').style.boxShadow = '0 0 16px rgba(0,229,255,0.4)';
            }
            if ($('vert-spec')) $('vert-spec').textContent = '16C/64G';
            if ($('scale-status')) $('scale-status').textContent = '📐 垂直扩展：4C/8G → 16C/64G (单机升级)';
        }, 800);

        State.setTimeout(function () {
            if ($('vert-srv')) { $('vert-srv').style.transform = 'scale(1.3)'; }
            if ($('vert-spec')) $('vert-spec').textContent = '64C/256G';
            if ($('scale-status')) $('scale-status').innerHTML = '📐 垂直扩展：16C/64G → 64C/256G — <span style="color:var(--yellow)">但硬件有上限！</span>';
        }, 2200);

        State.setTimeout(function () {
            explain('② 水平扩展：增加服务器实例，通过负载均衡分配流量，理论上无上限。', 'info');
            codeHL(11);
            if ($('dim-vert')) { $('dim-vert').style.borderColor = 'var(--border)'; $('dim-vert').style.boxShadow = 'none'; }
            if ($('dim-horiz')) { $('dim-horiz').style.borderColor = 'var(--purple)'; $('dim-horiz').style.boxShadow = '0 0 16px rgba(168,85,247,0.3)'; }
            if ($('lb-node')) $('lb-node').style.opacity = '1';
            if ($('horiz-cluster')) {
                $('horiz-cluster').innerHTML = `
                    <div style="padding:6px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:4px;text-align:center;font-size:14px;animation:bounceIn 0.3s ease-out">🖥️</div>
                    <div style="padding:6px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:4px;text-align:center;font-size:14px;animation:bounceIn 0.3s ease-out 0.1s both">🖥️</div>
                    <div style="padding:6px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:4px;text-align:center;font-size:14px;animation:bounceIn 0.3s ease-out 0.2s both">🖥️</div>`;
            }
            if ($('scale-status')) $('scale-status').textContent = '📏 水平扩展：1台 → 3台 + 负载均衡器';
        }, 3800);

        State.setTimeout(function () {
            if ($('dim-horiz')) {
                flyBall($('dim-horiz'), { dir: 'l2r', label: '⚡', color: 'var(--purple)', dur: '0.8s', top: '60%' });
            }
        }, 4600);

        State.setTimeout(function () {
            explain('③ 团队扩展：将单体拆分为独立服务，不同团队各自负责，独立开发部署。', 'info');
            codeHL(18);
            if ($('dim-horiz')) { $('dim-horiz').style.borderColor = 'var(--border)'; $('dim-horiz').style.boxShadow = 'none'; }
            if ($('dim-team')) { $('dim-team').style.borderColor = 'var(--green)'; $('dim-team').style.boxShadow = '0 0 16px rgba(34,197,94,0.3)'; }
            if ($('team-area')) {
                $('team-area').innerHTML = `
                    <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">
                        <div style="padding:6px 10px;background:rgba(0,229,255,0.1);border:1px solid var(--blue);border-radius:4px;text-align:center;animation:bounceIn 0.3s ease-out">
                            <div style="font-size:12px">👤</div>
                            <div style="font-size:8px;color:var(--blue)">用户服务</div>
                        </div>
                        <div style="padding:6px 10px;background:rgba(168,85,247,0.1);border:1px solid var(--purple);border-radius:4px;text-align:center;animation:bounceIn 0.3s ease-out 0.1s both">
                            <div style="font-size:12px">🛒</div>
                            <div style="font-size:8px;color:var(--purple)">订单服务</div>
                        </div>
                        <div style="padding:6px 10px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:4px;text-align:center;animation:bounceIn 0.3s ease-out 0.2s both">
                            <div style="font-size:12px">💳</div>
                            <div style="font-size:8px;color:var(--green)">支付服务</div>
                        </div>
                    </div>`;
            }
            if ($('scale-status')) $('scale-status').textContent = '👥 团队扩展：单体 → 用户/订单/支付 三个独立服务';
        }, 5800);

        State.setTimeout(function () {
            explain('④ 三维度对比：垂直(简单/有上限) vs 水平(复杂/无上限) vs 团队(组织解耦)。', 'info');
            codeHL([8, 16]);
            if ($('dim-team')) { $('dim-team').style.boxShadow = 'none'; }
            if ($('scale-status')) {
                $('scale-status').innerHTML = `
                    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;font-size:10px">
                        <span style="color:var(--blue)">📐 垂直：简单但有天花板</span>
                        <span style="color:var(--purple)">📏 水平：复杂但可无限扩展</span>
                        <span style="color:var(--green)">👥 团队：组织层面的解耦</span>
                    </div>`;
            }
        }, 7600);

        State.setTimeout(function () {
            explain('✅ 总结：三种扩展维度正交互补，实际系统通常组合使用。', 'success');
            codeHL([25, 26]);
            State.setRunning('quality', false);
        }, 9200);
    };

    // ==================== 003: 可用性(Nines) ====================

    S.availabilityNines = function () {
        var U = Utils;
        var $ = U.$, explain = U.explain, State = U.State, flyBall = U.flyBall;

        explain('===== 🟢 可用性(Nines) =====', 'info');
        explain('可用性 = MTBF / (MTBF + MTTR)，行业标准以"几个9"衡量。', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:16px;width:100%">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:12px;text-align:center">可用性等级阶梯 — 每多一个9，难度指数增长</div>
                    <div id="nines-ladder" style="display:flex;flex-direction:column;gap:6px">
                        <div id="nine-4" style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(0,0,0,0.2);border-radius:6px;border-left:3px solid var(--border);opacity:0.4;transition:all 0.5s">
                            <span style="font-size:14px">🏆</span>
                            <span style="font-family:var(--mono);font-size:12px;color:var(--blue);min-width:70px">99.99%</span>
                            <span style="font-size:10px;color:var(--text)">四个9</span>
                            <span style="font-size:10px;color:var(--red);margin-left:auto">年宕机 52min | 月宕机 4.3min</span>
                        </div>
                        <div id="nine-3" style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(0,0,0,0.2);border-radius:6px;border-left:3px solid var(--border);opacity:0.4;transition:all 0.5s">
                            <span style="font-size:14px">🥇</span>
                            <span style="font-family:var(--mono);font-size:12px;color:var(--green);min-width:70px">99.9%</span>
                            <span style="font-size:10px;color:var(--text)">三个9</span>
                            <span style="font-size:10px;color:var(--yellow);margin-left:auto">年宕机 8.7h | 月宕机 43min</span>
                        </div>
                        <div id="nine-2" style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(0,0,0,0.2);border-radius:6px;border-left:3px solid var(--border);opacity:0.4;transition:all 0.5s">
                            <span style="font-size:14px">🥈</span>
                            <span style="font-family:var(--mono);font-size:12px;color:var(--yellow);min-width:70px">99%</span>
                            <span style="font-size:10px;color:var(--text)">两个9</span>
                            <span style="font-size:10px;color:var(--text-dim);margin-left:auto">年宕机 3.65天 | 月宕机 7.3h</span>
                        </div>
                        <div id="nine-1" style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(0,0,0,0.2);border-radius:6px;border-left:3px solid var(--border);opacity:0.4;transition:all 0.5s">
                            <span style="font-size:14px">🥉</span>
                            <span style="font-family:var(--mono);font-size:12px;color:var(--text-dim);min-width:70px">90%</span>
                            <span style="font-size:10px;color:var(--text)">一个9</span>
                            <span style="font-size:10px;color:var(--text-dim);margin-left:auto">年宕机 36.5天 | 月宕机 3天</span>
                        </div>
                    </div>
                    <div style="margin-top:12px;padding:8px 12px;background:rgba(0,0,0,0.3);border-radius:6px">
                        <div style="font-size:10px;color:var(--text-muted);text-align:center;margin-bottom:6px">MTBF / MTTR 公式</div>
                        <div style="text-align:center;font-family:var(--mono);font-size:11px;color:var(--blue)">
                            可用性 = MTBF / (MTBF + MTTR)
                        </div>
                        <div style="display:flex;justify-content:center;gap:20px;margin-top:6px;font-size:9px;color:var(--text-dim)">
                            <span>MTBF = 平均故障间隔</span>
                            <span>MTTR = 平均恢复时间</span>
                        </div>
                    </div>
                    <div id="server-lifecycle" style="margin-top:12px;display:flex;align-items:center;gap:6px;justify-content:center">
                        <div id="srv-state" style="padding:8px 16px;border-radius:8px;font-size:12px;text-align:center;transition:all 0.4s;background:rgba(34,197,94,0.15);border:1px solid var(--green)">
                            <div style="font-size:20px">🖥️</div>
                            <div id="srv-label" style="font-size:10px;color:var(--green)">运行中</div>
                        </div>
                        <div id="srv-pipe" style="position:relative;width:80px;height:24px;background:rgba(0,0,0,0.3);border-radius:4px"></div>
                        <div id="srv-hc" style="padding:6px 10px;border-radius:6px;font-size:10px;background:rgba(0,0,0,0.2);border:1px solid var(--border);transition:all 0.4s">
                            ❤️ 健康检查
                        </div>
                    </div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 一个9(90%)：年宕机 36.5 天，只有玩具项目能接受。', 'info');
            codeHL(15);
            if ($('nine-1')) { $('nine-1').style.opacity = '1'; $('nine-1').style.borderLeftColor = 'var(--text-dim)'; }
        }, 700);

        State.setTimeout(function () {
            explain('② 两个9(99%)：年宕机 3.65 天，基本可用但不可靠。', 'info');
            codeHL(16);
            if ($('nine-2')) { $('nine-2').style.opacity = '1'; $('nine-2').style.borderLeftColor = 'var(--yellow)'; }
        }, 2000);

        State.setTimeout(function () {
            explain('③ 三个9(99.9%)：行业基线标准，年宕机仅 8.7 小时，需要冗余设计。', 'info');
            codeHL(17);
            if ($('nine-3')) { $('nine-3').style.opacity = '1'; $('nine-3').style.borderLeftColor = 'var(--green)'; $('nine-3').style.background = 'rgba(34,197,94,0.08)'; }
        }, 3200);

        State.setTimeout(function () {
            explain('④ 四个9(99.99%)：年宕机仅 52 分钟，需要自动故障转移和多活架构。', 'info');
            codeHL(18);
            if ($('nine-4')) { $('nine-4').style.opacity = '1'; $('nine-4').style.borderLeftColor = 'var(--blue)'; $('nine-4').style.background = 'rgba(0,229,255,0.08)'; }
        }, 4400);

        State.setTimeout(function () {
            explain('⑤ 故障-恢复循环演示：服务器运行(绿) → 故障(红) → 恢复(绿)。', 'warn');
            codeHL(9);
            if ($('srv-state')) {
                $('srv-state').style.background = 'rgba(239,68,68,0.25)';
                $('srv-state').style.borderColor = 'var(--red)';
            }
            if ($('srv-label')) { $('srv-label').textContent = '❌ 故障!'; $('srv-label').style.color = 'var(--red)'; }
            flyBall($('srv-pipe'), { dir: 'l2r', label: '🚨', color: 'var(--red)', dur: '0.8s', textColor: '#fff' });
        }, 5800);

        State.setTimeout(function () {
            if ($('srv-hc')) {
                $('srv-hc').style.borderColor = 'var(--red)';
                $('srv-hc').style.background = 'rgba(239,68,68,0.15)';
            }
        }, 6600);

        State.setTimeout(function () {
            if ($('srv-state')) {
                $('srv-state').style.background = 'rgba(34,197,94,0.15)';
                $('srv-state').style.borderColor = 'var(--green)';
            }
            if ($('srv-label')) { $('srv-label').textContent = '✅ 已恢复'; $('srv-label').style.color = 'var(--green)'; }
            if ($('srv-hc')) { $('srv-hc').style.borderColor = 'var(--green)'; $('srv-hc').style.background = 'rgba(34,197,94,0.1)'; }
            flyBall($('srv-pipe'), { dir: 'r2l', label: '💚', color: 'var(--green)', dur: '0.8s', textColor: '#000' });
        }, 7600);

        State.setTimeout(function () {
            explain('✅ 总结：每多一个9，实现难度和成本指数增长。关键是缩短 MTTR（恢复时间）。', 'success');
            codeHL([12, 19]);
            State.setRunning('quality', false);
        }, 9200);
    };

    // ==================== 004: 容错与高可用 ====================

    S.faultTolerance = function () {
        var U = Utils;
        var $ = U.$, explain = U.explain, State = U.State, flyBall = U.flyBall;

        explain('===== 🛡️ 容错与高可用 =====', 'info');
        explain('三大策略：故障预防(冗余) → 故障检测(健康检查) → 故障恢复(回滚/切换)。', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:16px;width:100%">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:12px;text-align:center">容错三大策略 + 冗余模式演示</div>
                    <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">
                        <div id="ft-prevent" style="flex:1;min-width:100px;padding:10px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.5s">
                            <div style="font-size:18px">🛡️</div>
                            <div style="font-size:11px;color:var(--blue);margin-top:4px">故障预防</div>
                            <div style="font-size:9px;color:var(--text-muted)">冗余部署</div>
                        </div>
                        <div id="ft-detect" style="flex:1;min-width:100px;padding:10px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.5s">
                            <div style="font-size:18px">🔍</div>
                            <div style="font-size:11px;color:var(--yellow);margin-top:4px">故障检测</div>
                            <div style="font-size:9px;color:var(--text-muted)">健康检查</div>
                        </div>
                        <div id="ft-recover" style="flex:1;min-width:100px;padding:10px;background:rgba(0,0,0,0.3);border:1px solid var(--border);border-radius:8px;text-align:center;opacity:0.4;transition:all 0.5s">
                            <div style="font-size:18px">🔄</div>
                            <div style="font-size:11px;color:var(--green);margin-top:4px">故障恢复</div>
                            <div style="font-size:9px;color:var(--text-muted)">切换/回滚</div>
                        </div>
                    </div>
                    <div style="display:flex;gap:12px;margin-bottom:10px;flex-wrap:wrap">
                        <div style="flex:1;min-width:160px">
                            <div style="font-size:10px;color:var(--blue);margin-bottom:6px;text-align:center">Active-Active 双活</div>
                            <div style="display:flex;gap:6px;justify-content:center">
                                <div id="aa-node1" style="padding:8px 12px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:6px;text-align:center;transition:all 0.4s">
                                    <div style="font-size:16px">🖥️</div>
                                    <div style="font-size:8px;color:var(--green)">Active-1</div>
                                </div>
                                <div id="aa-node2" style="padding:8px 12px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:6px;text-align:center;transition:all 0.4s">
                                    <div style="font-size:16px">🖥️</div>
                                    <div style="font-size:8px;color:var(--green)">Active-2</div>
                                </div>
                            </div>
                        </div>
                        <div style="flex:1;min-width:160px">
                            <div style="font-size:10px;color:var(--purple);margin-bottom:6px;text-align:center">Active-Passive 主备</div>
                            <div style="display:flex;gap:6px;justify-content:center">
                                <div id="ap-primary" style="padding:8px 12px;background:rgba(34,197,94,0.1);border:1px solid var(--green);border-radius:6px;text-align:center;transition:all 0.4s">
                                    <div style="font-size:16px">🖥️</div>
                                    <div id="ap-p-label" style="font-size:8px;color:var(--green)">Primary ✅</div>
                                </div>
                                <div id="ap-pipe" style="position:relative;width:40px;height:20px;background:rgba(0,0,0,0.3);border-radius:4px;align-self:center"></div>
                                <div id="ap-standby" style="padding:8px 12px;background:rgba(0,0,0,0.2);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.4s">
                                    <div style="font-size:16px">🖥️</div>
                                    <div id="ap-s-label" style="font-size:8px;color:var(--text-muted)">Standby 💤</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div id="ft-status" style="padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center">
                        ⏳ 准备演示容错流程...
                    </div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① 故障预防：通过冗余部署（双活/主备）从一开始就减少单点故障。', 'info');
            codeHL([10, 12]);
            if ($('ft-prevent')) { $('ft-prevent').style.opacity = '1'; $('ft-prevent').style.borderColor = 'var(--blue)'; $('ft-prevent').style.boxShadow = '0 0 12px rgba(0,229,255,0.3)'; }
            if ($('ft-status')) $('ft-status').textContent = '🛡️ 故障预防：冗余节点已部署';
        }, 800);

        State.setTimeout(function () {
            explain('② 主节点故障！健康检查探针检测到 Primary 无响应。', 'error');
            codeHL(16);
            if ($('ft-prevent')) { $('ft-prevent').style.boxShadow = 'none'; }
            if ($('ft-detect')) { $('ft-detect').style.opacity = '1'; $('ft-detect').style.borderColor = 'var(--yellow)'; $('ft-detect').style.boxShadow = '0 0 12px rgba(234,179,8,0.3)'; }
            if ($('ap-primary')) {
                $('ap-primary').style.background = 'rgba(239,68,68,0.2)';
                $('ap-primary').style.borderColor = 'var(--red)';
            }
            if ($('ap-p-label')) { $('ap-p-label').textContent = 'Primary ❌'; $('ap-p-label').style.color = 'var(--red)'; }
            if ($('ft-status')) $('ft-status').innerHTML = '🚨 <span style="color:var(--red)">故障检测：Primary 心跳丢失！</span>';
        }, 2600);

        State.setTimeout(function () {
            explain('③ 健康检查探针(Heartbeat)发现故障 → 触发自动故障转移流程。', 'warn');
            codeHL([19, 21]);
            flyBall($('ap-pipe'), { dir: 'l2r', label: '🔍', color: 'var(--yellow)', dur: '0.8s', textColor: '#000' });
        }, 4000);

        State.setTimeout(function () {
            explain('④ 故障恢复：流量自动切换到 Standby 节点，Standby 升级为新 Primary。', 'info');
            codeHL([25, 26]);
            if ($('ft-detect')) { $('ft-detect').style.boxShadow = 'none'; }
            if ($('ft-recover')) { $('ft-recover').style.opacity = '1'; $('ft-recover').style.borderColor = 'var(--green)'; $('ft-recover').style.boxShadow = '0 0 12px rgba(34,197,94,0.3)'; }
            if ($('ap-standby')) {
                $('ap-standby').style.background = 'rgba(34,197,94,0.15)';
                $('ap-standby').style.borderColor = 'var(--green)';
            }
            if ($('ap-s-label')) { $('ap-s-label').textContent = 'New Primary ✅'; $('ap-s-label').style.color = 'var(--green)'; }
            flyBall($('ap-pipe'), { dir: 'r2l', label: '✅', color: 'var(--green)', dur: '0.8s', textColor: '#000' });
            if ($('ft-status')) $('ft-status').innerHTML = '🔄 <span style="color:var(--green)">Standby → New Primary，服务恢复!</span>';
        }, 5600);

        State.setTimeout(function () {
            explain('⑤ 旧 Primary 修复后，可作为新的 Standby 加入集群，等待下次故障转移。', 'info');
            codeHL([27, 28]);
            if ($('ap-primary')) {
                $('ap-primary').style.background = 'rgba(0,0,0,0.2)';
                $('ap-primary').style.borderColor = 'var(--border)';
            }
            if ($('ap-p-label')) { $('ap-p-label').textContent = 'New Standby 💤'; $('ap-p-label').style.color = 'var(--text-muted)'; }
            if ($('ft-status')) $('ft-status').textContent = '♻️ 旧 Primary 已修复 → 降级为 Standby';
        }, 7400);

        State.setTimeout(function () {
            explain('✅ 总结：预防→检测→恢复，三步闭环构建容错系统。RTO 越短，用户感知越小。', 'success');
            codeHL(30);
            State.setRunning('quality', false);
        }, 9200);
    };

    // ==================== 005: SLA/SLO/SLI ====================

    S.slaSloSli = function () {
        var U = Utils;
        var $ = U.$, explain = U.explain, State = U.State, flyBall = U.flyBall;

        explain('===== 📊 SLA · SLO · SLI =====', 'info');
        explain('SLA 是法律合同，SLO 是目标值，SLI 是实际度量指标。三者自顶向下。', 'info');

        if ($('dynamic-visual')) {
            $('dynamic-visual').innerHTML = `
                <div style="padding:16px;width:100%">
                    <div style="font-size:11px;color:var(--text-dim);margin-bottom:12px;text-align:center">三层金字塔：SLA → SLO → SLI</div>
                    <div style="display:flex;flex-direction:column;align-items:center;gap:6px;margin-bottom:16px">
                        <div id="pyr-sla" style="padding:10px 40px;background:rgba(239,68,68,0.08);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.5s;opacity:0.4">
                            <div style="font-size:16px">📜</div>
                            <div style="font-size:12px;color:var(--red);font-weight:bold">SLA (法律合同)</div>
                            <div style="font-size:9px;color:var(--text-muted)">违反 → 赔偿/罚金</div>
                        </div>
                        <div id="pyr-slo" style="padding:10px 60px;background:rgba(234,179,8,0.08);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.5s;opacity:0.4">
                            <div style="font-size:16px">🎯</div>
                            <div style="font-size:12px;color:var(--yellow);font-weight:bold">SLO (内部目标)</div>
                            <div style="font-size:9px;color:var(--text-muted)">比 SLA 更严格的目标值</div>
                        </div>
                        <div id="pyr-sli" style="padding:10px 80px;background:rgba(34,197,94,0.08);border:1px solid var(--border);border-radius:6px;text-align:center;transition:all 0.5s;opacity:0.4">
                            <div style="font-size:16px">📏</div>
                            <div style="font-size:12px;color:var(--green);font-weight:bold">SLI (实际度量)</div>
                            <div style="font-size:9px;color:var(--text-muted)">监控系统采集的实时数据</div>
                        </div>
                    </div>
                    <div style="background:rgba(0,0,0,0.3);border-radius:8px;padding:12px">
                        <div style="font-size:10px;color:var(--text-muted);margin-bottom:8px;text-align:center">SLI 实时仪表 vs SLO 目标线</div>
                        <div style="position:relative;height:24px;background:rgba(255,255,255,0.05);border-radius:12px;overflow:hidden">
                            <div id="slo-line" style="position:absolute;left:75%;top:0;bottom:0;width:2px;background:var(--yellow);z-index:2;transition:all 0.3s">
                                <span style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);font-size:8px;color:var(--yellow);white-space:nowrap">SLO 99.5%</span>
                            </div>
                            <div id="sli-bar" style="height:100%;width:85%;background:linear-gradient(90deg,var(--green),var(--green));border-radius:12px;transition:all 0.8s"></div>
                        </div>
                        <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:9px;color:var(--text-muted)">
                            <span>0%</span>
                            <span id="sli-val" style="color:var(--green);font-family:var(--mono)">SLI: 99.8%</span>
                            <span>100%</span>
                        </div>
                    </div>
                    <div id="sla-alert" style="margin-top:10px;padding:8px;background:rgba(0,0,0,0.3);border-radius:6px;font-size:11px;color:var(--text-dim);text-align:center">
                        ⏳ 准备演示 SLA/SLO/SLI 关系...
                    </div>
                </div>`;
        }

        State.setTimeout(function () {
            explain('① SLA（服务级别协议）：与客户签订的法律合同，违反需赔偿。例：可用性≥99.5%。', 'info');
            codeHL([4, 7]);
            if ($('pyr-sla')) { $('pyr-sla').style.opacity = '1'; $('pyr-sla').style.borderColor = 'var(--red)'; }
            if ($('sla-alert')) $('sla-alert').textContent = '📜 SLA 已签订：可用性 ≥ 99.5%，违反则赔偿月费 10%';
        }, 800);

        State.setTimeout(function () {
            explain('② SLO（服务级别目标）：内部设定的比 SLA 更严格的目标，作为安全裕度。', 'info');
            codeHL([10, 12]);
            if ($('pyr-slo')) { $('pyr-slo').style.opacity = '1'; $('pyr-slo').style.borderColor = 'var(--yellow)'; }
            if ($('sla-alert')) $('sla-alert').textContent = '🎯 SLO 内部目标：可用性 ≥ 99.9%（比 SLA 更严格）';
        }, 2400);

        State.setTimeout(function () {
            explain('③ SLI（服务级别指标）：监控系统采集的实际度量值，当前 SLI=99.8%。', 'info');
            codeHL([16, 19]);
            if ($('pyr-sli')) { $('pyr-sli').style.opacity = '1'; $('pyr-sli').style.borderColor = 'var(--green)'; }
            if ($('sla-alert')) $('sla-alert').innerHTML = '<span style="color:var(--green)">✅ SLI 99.8% > SLO 99.5%</span> — 一切正常';
        }, 3800);

        State.setTimeout(function () {
            explain('④ ⚠️ 服务降级！SLI 持续下降 → 接近 SLO 阈值！触发告警。', 'warn');
            codeHL([25, 26]);
            if ($('sli-bar')) {
                $('sli-bar').style.width = '76%';
                $('sli-bar').style.background = 'linear-gradient(90deg,var(--green),var(--yellow))';
            }
            if ($('sli-val')) { $('sli-val').textContent = 'SLI: 99.52%'; $('sli-val').style.color = 'var(--yellow)'; }
            if ($('sla-alert')) {
                $('sla-alert').style.borderLeft = '3px solid var(--yellow)';
                $('sla-alert').innerHTML = '⚠️ <span style="color:var(--yellow)">SLI 99.52% 接近 SLO 99.5%！</span> — 触发预警告警！';
            }
        }, 5400);

        State.setTimeout(function () {
            explain('⑤ 🚨 SLI 跌破 SLO！自动扩展触发 → 新实例上线 → SLI 恢复。', 'error');
            codeHL(27);
            if ($('sli-bar')) {
                $('sli-bar').style.width = '72%';
                $('sli-bar').style.background = 'linear-gradient(90deg,var(--yellow),var(--red))';
            }
            if ($('sli-val')) { $('sli-val').textContent = 'SLI: 99.3% ❌'; $('sli-val').style.color = 'var(--red)'; }
            if ($('sla-alert')) {
                $('sla-alert').style.borderLeftColor = 'var(--red)';
                $('sla-alert').innerHTML = '🚨 <span style="color:var(--red)">SLI 99.3% < SLO 99.5%！</span> — 自动扩展触发中...';
            }
        }, 7000);

        State.setTimeout(function () {
            if ($('sli-bar')) {
                $('sli-bar').style.width = '86%';
                $('sli-bar').style.background = 'linear-gradient(90deg,var(--green),var(--green))';
            }
            if ($('sli-val')) { $('sli-val').textContent = 'SLI: 99.85% ✅'; $('sli-val').style.color = 'var(--green)'; }
            if ($('sla-alert')) {
                $('sla-alert').style.borderLeftColor = 'var(--green)';
                $('sla-alert').innerHTML = '✅ <span style="color:var(--green)">自动扩展成功 → SLI 恢复至 99.85%</span> — SLA 未违反';
            }
        }, 8800);

        State.setTimeout(function () {
            explain('✅ 总结：SLA(合同) > SLO(目标) > SLI(度量)。SLO 留安全裕度，SLI 触发自动化响应。', 'success');
            codeHL([2, 20]);
            State.setRunning('quality', false);
        }, 10400);
    };

})(window.Simulators || (window.Simulators = {}));
