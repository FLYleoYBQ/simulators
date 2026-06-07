/**
 * 模块七 · 流处理 (stream) —— 参考面板内容
 *
 * 结构：window.CODE_DATA.stream[key]
 * key 必须与 data.js 中 KNOWLEDGE_DATA.stream.topics 的键一致。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.stream = {
    // —— 翻滚窗口：固定大小、不重叠、每事件只属一窗的聚合 ——
    'tumbling-window': `# ===== 翻滚窗口 Tumbling Window =====
# 把无限事件流切成「固定大小、首尾相接、互不重叠」的时间桶
# 每个事件只落入唯一一个窗口；窗口到期即聚合并输出单个结果

WINDOW_SIZE = 10s              # 固定窗口时长（如 10 秒）
buffer = []                    # 消费者在内存中缓冲当前窗口的事件
windowEnd = now() + WINDOW_SIZE

# 持续消费事件流（消费者负责缓冲，消息代理不感知窗口概念）
on event(e):
    if e.time < windowEnd:
        buffer.push(e)         # 仍属当前窗口 → 加入缓冲
    else:
        # 到达窗口边界 → 聚合并产出一个结果事件
        result = aggregate(buffer)   # 求和 / 平均 / 摘要，视业务而定
        emit(result)                 # 发往下游 / 写库 / 仪表盘 / 告警
        buffer = [e]                 # 旧窗口数据丢弃，开新等长窗口
        windowEnd += WINDOW_SIZE     # 推进到下一个窗口边界

# 示例：传感器每 10 秒输出一次平均温度
# 可选 trimmed mean：丢掉最高 10% 与最低 10% 再求均值，过滤坏点
# 优点：实现最简单、内存开销小、每事件只处理一次、边界清晰
# 缺点：结果粒度受窗口大小限制；跨窗口的趋势/模式会被边界切断`,

    // —— 跳跃窗口：窗口大小 + 步进 hop + 重叠，同一事件可属多窗 ——
    'hopping-window': `# ===== 跳跃窗口 Hopping Window =====
# 窗口时长固定，但相邻窗口按「步进 hop（advance interval）」前移
# 当 hop < 窗口大小 → 窗口相互重叠 → 同一事件可属于多个窗口

WINDOW_SIZE = 60s          # 窗口时长（如 1 分钟）
HOP = 10s                  # 步进 / 前进间隔，独立于窗口大小
windows = []               # 同时存在多个活动窗口

# 每隔一个 hop 就新开一个窗口
every HOP:
    windows.push(newWindow(start=now(), end=now()+WINDOW_SIZE))

# 事件到达：放入所有覆盖它的活动窗口（重叠区会重复处理）
on event(e):
    for w in windows:
        if w.start <= e.time < w.end:
            w.buffer.push(e)

# 第一个窗口满后，此后每隔一个 hop 关闭最老窗口并聚合
on window_close(w):
    emit(aggregate(w.buffer))    # 输出频率 = HOP，与窗口大小无关

# 特例：HOP == WINDOW_SIZE → 退化为翻滚窗口
# 特例：HOP  > WINDOW_SIZE → 窗口间留有间隙（采样、丢弃中间数据）
# 示例：股票 1 分钟均价，每 10 秒刷新一次 → 近实时趋势仪表盘
# 优点：结果更新频繁、适合交互式仪表盘、能更早发现变化
# 缺点：多窗口并存内存更高；同一事件被多次处理，CPU/网络开销大`,

    // —— 滑动窗口：每来一个事件就以它为起点开新窗口（事件驱动）——
    'sliding-window': `# ===== 滑动窗口 Sliding Window =====
# 窗口大小固定，但「每来一个事件」就以该事件为起点开一个新窗口
# 步进间隔是动态的、对齐到事件到达，而非固定时钟点

WINDOW_SIZE = 60s              # 窗口时长（如 1 分钟）
windows = []                   # 活动窗口数量 ∝ 事件数量

# 每个新事件都触发一个新窗口（事件密集→窗口多，稀疏→窗口少）
on event(e):
    windows.push(newWindow(start=e.time, end=e.time + WINDOW_SIZE))
    for w in windows:
        if w.start <= e.time < w.end:
            w.buffer.push(e)

# 当某窗口最早的事件即将滑出时长范围 → 聚合、输出、关闭该窗口
on first_event_expires(w):
    result = aggregate(w.buffer)
    emit(result)               # 例：检查 60s 内交易数是否 > 阈值
    close(w)

# 示例：欺诈检测 —— 1 分钟内同卡交易 > 10 次 → 冻结账户并告警
# 对比：翻滚/跳跃可能把跨边界的连续异常切开而漏检
# 示例：API 限流 —— 同源请求超额 → 返回 429 Too Many Requests
# 优点：步进永远尽量小，实时监控与模式检测最佳，不漏跨边界模式
# 缺点：窗口数与事件量正相关，高峰期内存与计算开销最高`,

    // —— 会话窗口：不活跃超时关闭，永远 per-key（每用户一窗）——
    'session-window': `# ===== 会话窗口 Session Window =====
# 窗口大小动态伸缩，由「持续活动」决定；不活跃超过阈值即关闭
# 永远 per-key（每用户/设备ID/来源各一窗），同 key 同时只有一个活动窗口

GAP = 5s                       # 不活跃超时阈值（inactivity threshold）
sessions = {}                  # key -> 该 key 当前会话窗口

# 事件到达：按 key 找到或新建会话，并刷新其超时计时
on event(e):
    s = sessions[e.key]
    if s == null or e.time - s.lastEventTime > GAP:
        s = newSession(start=e.time)     # 新会话（或上一会话已超时）
        sessions[e.key] = s
    s.buffer.push(e)
    s.lastEventTime = e.time             # 活动持续 → 窗口随之扩展

# 超时检查：距上次活动超过 GAP → 关闭会话并汇总
on tick():
    for key, s in sessions:
        if now() - s.lastEventTime > GAP:
            emit(summarize(s.buffer))    # 时长 = 末事件 - 首事件
            delete sessions[key]

# 示例：在线教育 —— 追踪每个用户从登录到离开的整段学习会话
# 难点：阈值太短→会话被过早切断；太长→窗口久占内存
# 扩展：按 key 分片到多个消费者实例，监控内存/CPU 动态增减实例
# 优点：按活动而非固定时间分组；每事件只属一窗，不重复计算`,

    // —— 时间语义：事件时间 vs 处理时间 + 宽限期/水位线 决策清单 ——
    'stream-time': `# ===== 时间语义与迟到事件 Time & Late Arrival =====
# 每个事件有三种时间戳：
#   event time      事件真正发生的时间（在 payload 内）
#   arrival time    到达消费者的时间（>= event time，受网络/负载影响）
#   processing time 代码真正处理的时间（通常 ≈ arrival time）

# 决策：用哪个时间把事件分配到窗口？—— 取决于用例
if 只需实时反应(监控/告警/限流) or 时间戳不可信(端上时钟漂移/离线缓冲):
    use arrival_time          # 不关心事件何时发生
else 需要准确关联/排序(股票均价/用户行为分析):
    use event_time            # 乱序/迟到也按真实发生时间归窗

# 处理「迟到事件」（event time 属于已关窗口但到得晚）三策略：
# 策略1 丢弃 discard：最简单，但会持续丢掉很多事件
# 策略2 宽限期 grace period：
on window_due(w):
    wait(GRACE)               # 到点不立即关，先等一段宽限期
    # 宽限期内、event time 落在该窗口的迟到事件仍并入
    emit(aggregate(w)); close(w)   # 宽限期过后才真正关闭
# 策略3 水位线 watermark：
on event(e):
    maxEventTime = max(maxEventTime, e.time)
    if maxEventTime - WATERMARK <= w.end:
        add e to matching window     # 旧窗口仍开，迟到事件归正确窗口
    else:
        emit(aggregate(w)); close(w) # 关旧窗，新事件进新窗
# 权衡：宽限期延迟可控但可能仍丢事件；水位线不丢但关窗时间不可预估`
};
