/**
 * 参考代码 / 配置 · 模块8 负载均衡（lb）
 *
 * 内容来源：h:\后端\TXT\06\002 Layer 4 vs Layer 7 Load Balancers.en.txt
 *   及 nginx upstream 各调度算法（round_robin / weight / least_conn / ip_hash）的标准实现。
 * key 必须与 data.js 中 lb.topics 的 key 完全一致（round-robin / weighted / least-conn / hash）。
 * 每段代码的物理行号与对应动画函数的步骤对齐，供 simulators-8-lb.js 里 codeHL(行号) 点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.lb = {
    // 行级动画对齐：① 初始化后端列表+下标 ② 下标循环取模 ③ 选中并转发、负载+1
    "round-robin": `// 轮询 round_robin：按顺序依次分配请求到每台后端
// nginx: upstream backend { server s1; server s2; server s3; }
function roundRobin(rate) {
  const servers = [s1, s2, s3];       // 后端服务器列表
  let idx = -1;                       // 上次选中的下标
  setInterval(() => {                 // 每隔 1000/rate 收到一个请求
    idx = (idx + 1) % servers.length; // 下标循环递增，到末尾回环到 0
    const target = servers[idx];      // 选中下一台服务器
    target.dispatch(request);         // 把请求转发给它
    target.load += 1;                 // 该服务器负载 +1
  }, 1000 / rate);
}`,

    // 行级动画对齐：① 定义权重序列(3:2:1) ② 按序列取出下标、游标前移 ③ 选中转发、负载+1
    "weighted": `// 加权轮询 weighted：按服务器权重比例分配请求
// nginx: upstream { server s1 weight=3; server s2 weight=2; server s3 weight=1; }
function weighted(rate) {
  const servers = [s1, s2, s3];
  const seq = [0, 0, 0, 1, 1, 2];     // 权重 3:2:1 展开成的调度序列
  let i = 0;                          // 序列游标
  setInterval(() => {                 // 每个请求到达
    const idx = seq[i % seq.length];  // 按权重序列取出服务器下标
    i++;                              // 游标前移
    const target = servers[idx];      // 选中该服务器
    target.dispatch(request);         // 转发请求
    target.load += 1;                 // 负载 +1
  }, 1000 / rate);
}`,

    // 行级动画对齐：① 后端维护 conn 计数 ② 遍历找最少连接 ③ 选中、连接+1 ④ 转发 ⑤ 结束释放连接
    "least-conn": `// 最少连接 least_conn：选当前连接数最少的后端
// nginx: upstream backend { least_conn; server s1; server s2; server s3; }
function leastConn(rate) {
  const servers = [s1, s2, s3];       // 每台后端维护 conn 计数
  setInterval(() => {                 // 每个请求到达
    let min = 0;                      // 假设第 0 台连接最少
    servers.forEach((s, i) => {       // 遍历比较所有后端
      if (s.conn < servers[min].conn) min = i; // 找到更空闲的
    });
    const target = servers[min];      // 选中连接数最少的服务器
    target.conn++;                    // 新建连接，计数 +1
    target.dispatch(request);         // 转发请求
    onClose(() => target.conn--);     // 请求结束时连接释放，计数 -1
  }, 1000 / rate);
}`,

    // 行级动画对齐：① 后端列表 ② 取请求特征+算哈希 ③ 取模映射固定后端 ④ 转发保持会话、负载+1
    "hash": `// 一致性哈希 ip_hash：按请求特征哈希，固定路由到同一后端
// nginx: upstream backend { ip_hash; server s1; server s2; server s3; }
function hash(rate) {
  const servers = [s1, s2, s3];       // 后端服务器列表
  setInterval(() => {                 // 每个请求到达
    const key = request.userId;       // 取请求特征（用户 ID / 源 IP）
    const h = hashCode(key);          // 计算哈希值
    const idx = h % servers.length;   // 取模映射到某台服务器
    const target = servers[idx];      // 同一 key 总落到同一台
    target.dispatch(request);         // 转发请求，保持会话
    target.load += 1;                 // 负载 +1
  }, 1000 / rate);
}`
};
