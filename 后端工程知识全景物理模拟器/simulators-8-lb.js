/**
 * 模块8 · 负载均衡 —— 主面板模拟器
 *
 * 由单文件 simulators.js 按模块拆分而来；Simulators 容器在 simulators-common.js 定义。
 * 约定：定时器用 State.setTimeout/State.setInterval；DOM 访问用 if($(...)) 防御；
 *       结尾必须 State.setRunning(模块ID, false)。
 */

function updateLBServers(servers) {
    const { $ } = Utils;
    servers.forEach((s, i) => {
        const el = $(`lb-srv-${i+1}`);
        if (el) {
            el.querySelector('.srv-fill').style.width = `${s.load}%`;
            el.querySelector('.srv-load').textContent = `${s.load}%`;
        }
    });
}

// 轮询
Simulators.roundRobin = function(rate) {
    const { explain, State } = Utils;
    const servers = [{load:0}, {load:0}, {load:0}];
    let idx = -1, total = 0;
    
    explain('===== 轮询算法 =====', 'info');
    explain('按顺序依次分配请求到每台服务器', 'info');
    codeHL([4,5,6]);
    
    const interval = State.setInterval(() => {
        if (++total > 15) {
            clearInterval(interval);
            const avg = servers.reduce((a,s) => a + s.load, 0) / 3;
            const variance = servers.reduce((a,s) => a + Math.pow(s.load - avg, 2), 0) / 3;
            explain(`✓ 完成！总共 ${total-1} 个请求，负载方差: ${variance.toFixed(2)}`, 'success');
            explain('特点：分配均匀，但不考虑服务器性能差异', 'success');
            State.setRunning('lb', false);
            return;
        }
        idx = (idx + 1) % 3;
        codeHL(7);
        servers[idx].load = Math.min(100, servers[idx].load + 12);
        codeHL([8,9,10]);
        explain(`请求 ${total} → Server ${idx + 1}（按顺序）`, 'info');
        updateLBServers(servers);
    }, 1000 / rate);
};

// 加权轮询
Simulators.weighted = function(rate) {
    const { explain, State } = Utils;
    explain('===== 加权轮询算法 =====', 'info');
    explain('Server1权重3, Server2权重2, Server3权重1', 'info');
    explain('高配服务器分配更多请求', 'info');
    
    const servers = [{load:0}, {load:0}, {load:0}];
    const sequence = [0, 0, 0, 1, 1, 2]; // 加权序列
    let total = 0, seq = 0;
    codeHL([4,5,6]);
    
    const interval = State.setInterval(() => {
        if (++total > 15) {
            clearInterval(interval);
            explain(`✓ 完成！请求按权重 3:2:1 分配`, 'success');
            State.setRunning('lb', false);
            return;
        }
        const idx = sequence[seq % sequence.length];
        seq++;
        codeHL([8,9]);
        servers[idx].load = Math.min(100, servers[idx].load + 12);
        codeHL([10,11,12]);
        explain(`请求 ${total} → Server ${idx + 1}（权重${[3,2,1][idx]}）`, 'info');
        updateLBServers(servers);
    }, 1000 / rate);
};

// 最少连接
Simulators.leastConn = function(rate) {
    const { explain, State } = Utils;
    const servers = [{load:0, conn:0}, {load:0, conn:0}, {load:0, conn:0}];
    let total = 0;
    
    explain('===== 最少连接算法 =====', 'info');
    explain('动态选择当前连接数最少的服务器', 'info');
    codeHL([4,5]);
    
    const interval = State.setInterval(() => {
        if (++total > 15) {
            clearInterval(interval);
            explain('✓ 完成！动态平衡，适合长连接服务', 'success');
            State.setRunning('lb', false);
            return;
        }
        let minIdx = 0;
        servers.forEach((s, i) => { if (s.conn < servers[minIdx].conn) minIdx = i; });
        codeHL([6,7,8,9]);
        servers[minIdx].conn++;
        servers[minIdx].load = Math.min(100, servers[minIdx].load + 10);
        codeHL([10,11,12]);
        // 模拟连接释放
        servers.forEach(s => { if (Math.random() > 0.6 && s.conn > 0) s.conn--; });
        codeHL(13);
        
        explain(`请求 ${total} → Server ${minIdx + 1}（连接数: ${servers[minIdx].conn}）`, 'info');
        updateLBServers(servers);
    }, 1000 / rate);
};

// 一致性哈希
Simulators.hash = function(rate) {
    const { explain, State } = Utils;
    const servers = [{load:0}, {load:0}, {load:0}];
    let total = 0;
    
    explain('===== 一致性哈希算法 =====', 'info');
    explain('hash(用户ID) % 服务器数 → 路由', 'info');
    explain('同一用户的请求总是路由到同一服务器', 'success');
    codeHL([4,5]);
    
    const interval = State.setInterval(() => {
        if (++total > 15) {
            clearInterval(interval);
            explain('✓ 完成！会话保持、缓存命中率高', 'success');
            State.setRunning('lb', false);
            return;
        }
        const userId = Math.floor(Math.random() * 5) + 1;
        const idx = userId % 3;
        codeHL([6,7,8]);
        servers[idx].load = Math.min(100, servers[idx].load + 10);
        codeHL([9,10,11]);
        explain(`请求 ${total}（用户${userId}） → Server ${idx + 1}`, 'info');
        updateLBServers(servers);
    }, 1000 / rate);
};



// ==================== 第4章：HTTPS 通信组合 ====================
