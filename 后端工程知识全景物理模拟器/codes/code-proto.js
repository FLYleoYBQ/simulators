/**
 * 参考代码 / 配置 · 模块2 协议栈（proto）
 *
 * 内容来源：h:\后端\TXT\03（002 协议属性 ~ 014 WebRTC：OSI / IP / UDP / TCP / TLS / HTTP1.1 / WebSocket / HTTP2 / HTTP3 / gRPC / WebRTC）。
 * key 必须与 data.js 中 proto.topics 的 key 完全一致。
 * 每段代码的物理行号与对应动画函数（simulators-2-proto.js）的步骤对齐，供 codeHL(行号) 点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.proto = {
    // 协议5大属性：动画逐个点亮 数据格式/传输模式/寻址/可靠性/流向
    "proto-prop": `// 协议5大属性：选型前先评估这5个维度
const protocolProfile = {
  // ① 数据格式：JSON 易读但慢，Protobuf 紧凑高效，XML 已淘汰
  dataFormat: 'binary | text',
  // ② 传输模式：UDP 保留消息边界，TCP 是连续字节流需自行分割
  transferMode: 'message | byte-stream',
  // ③ 寻址：IP 找机器，端口找进程，DNS 解析域名，URL 定位资源
  addressing: 'IP / port / DNS / URL',
  // ④ 可靠性：TCP 自动重传，UDP 不保证送达
  reliability: 'reliable | best-effort',
  // ⑤ 流向：HTTP 半双工请求-响应，WebSocket 全双工
  direction: 'half-duplex | full-duplex'
};
// 选对协议 = 权衡这5个维度
function chooseProtocol(need) {
  return match(need, protocolProfile);
}`,

    // OSI 七层：动画自上而下逐层封装（应用→物理），收端逆向解封装
    "osi": `// OSI 七层模型：数据自上而下逐层封装，每层加自己的头部
function encapsulate(data) {
  let pdu = data;
  pdu = app.addHeader(pdu);       // 应用层：HTTP/FTP 生成原始数据
  pdu = present.encrypt(pdu);     // 表示层：加密、压缩、格式转换
  pdu = session.begin(pdu);       // 会话层：建立/管理/终止会话
  pdu = transport.addPort(pdu);   // 传输层：TCP/UDP 加端口与可靠性
  pdu = network.addIP(pdu);       // 网络层：IP 加源/目的地址并路由
  pdu = dataLink.toFrame(pdu);    // 数据链路层：MAC 地址、帧封装
  pdu = physical.toSignal(pdu);   // 物理层：转为电信号发送
  return pdu;
}
// 接收端逆向解封装，逐层向上还原
function decapsulate(signal) {
  return reverseLayers(signal);
}`,

    // IP：动画从源出发 TTL=64，逐跳路由器 TTL-1，到达目的地
    "ip": `// IP 协议：无连接的尽力而为寻址与路由
function routePacket(data) {
  let pkt = {
    src: '10.0.0.1',      // 源地址
    dst: '192.168.1.1',   // 目的地址
    ttl: 64,              // 生存时间，防止无限循环
    payload: data
  };
  // 每经过一个路由器：查路由表 → 转发 → TTL 减 1
  while (pkt.dst !== currentHost) {
    pkt = router.lookupAndForward(pkt);
    pkt.ttl -= 1;
    if (pkt.ttl === 0) return drop(pkt); // TTL 耗尽即丢弃
  }
  return deliver(pkt); // 到达目的地
}
// IPv4 32位地址已耗尽，IPv6 128位几乎无限`,

    // UDP：动画发送数据报，部分丢失且不重传；头部仅8字节
    "udp": `// UDP：无连接、不可靠、头部仅 8 字节
function udpSend(msg, dst) {
  const segment = {
    srcPort: 5000,          // 源端口 2 字节
    dstPort: 53,            // 目的端口 2 字节
    length: 8 + msg.length, // 长度 2 字节
    checksum: crc(msg),     // 校验和 2 字节
    data: msg
  };
  socket.write(dst, segment); // 直接发送，无需握手
  // 不确认、不重传、不保证顺序
  // 丢了就丢了，可靠性交给应用层
}
// 适用：DNS、视频直播、游戏、QUIC
function onReceive(segment) {
  return deliver(segment.data); // 到了就用，没到不管
}`,

    // TCP：动画三次握手(SYN→SYN-ACK→ACK)建连，再带序列号传数据
    "tcp": `// TCP：面向连接、可靠、有序，三次握手建立连接
function tcpConnect() {
  send({ flag: 'SYN', seq: 1000 });          // ① 客户端发 SYN
  const reply = recv();                       // ② 服务端回 SYN-ACK
  send({ flag: 'ACK', ack: reply.seq + 1 });  // ③ 客户端发 ACK
  state = 'ESTABLISHED';                       // 连接建立
}
// 数据传输：每段带序列号，对端回 ACK 确认
function tcpSend(bytes) {
  for (const seg of split(bytes)) {
    send(seg);
    if (!waitAck(seg.seq)) retransmit(seg); // 超时重传
  }
}
// 代价：握手延迟、20 字节头部、连接状态占内存
// 收益：可靠、有序、流量控制与拥塞控制`,

    // TLS：动画 ClientHello→ServerHello+证书→密钥协商→加密通道
    "tls": `// TLS：握手协商密钥，建立加密通道
function tlsHandshake() {
  // ① ClientHello：TLS 版本、密码套件列表、随机数
  send({ type: 'ClientHello', versions, cipherSuites, random });
  // ② ServerHello + 证书 + KeyShare
  const s = recv(); // 含证书链与服务端 KeyShare
  verifyCertificate(s.cert);
  // ③ 双方用 KeyShare 计算同一份会话密钥
  const key = deriveSharedKey(s.keyShare);
  send({ type: 'Finished' });
  // 进入加密通道，用 AES-256-GCM 传输数据
  return new SecureChannel(key);
}
// TLS 1.3：1-RTT 握手，会话恢复可 0-RTT`,

    // HTTP/1.1：动画演示单连接串行请求-响应（队头阻塞）
    "http1": `// HTTP/1.1：文本协议，持久连接，但有队头阻塞
// 单条连接上请求必须串行：发一个，等响应，再发下一个
function http1Fetch(paths) {
  const conn = openKeepAlive();
  const results = [];
  for (const path of paths) {
    conn.write('GET ' + path + ' HTTP/1.1');
    const res = conn.readResponse(); // 阻塞：必须等本次 200 回来
    results.push(res);
  }
  return results; // 5 个请求串行 ≈ 累加每次往返
}
// 解决方案：HTTP/2 多路复用，多个请求并行`,

    // WebSocket：动画 HTTP Upgrade 握手→101 切换→全双工双向消息
    "websocket": `// WebSocket：基于 HTTP Upgrade 握手，升级为全双工长连接
function wsConnect() {
  // ① 客户端发起 HTTP Upgrade 请求
  send('GET /ws HTTP/1.1');
  send('Upgrade: websocket');
  send('Connection: Upgrade');
  // ② 服务端同意切换协议
  const res = recv(); // 101 Switching Protocols
  if (res.status !== 101) throw new Error('升级失败');
  // 升级成功，双方进入 WebSocket 帧通信
  const ws = new WebSocket(socket);
  // ③ 任意一方可随时发送消息（全双工）
  ws.onmessage = e => consume(e.data);
  ws.send('你好');            // 客户端主动发
  server.push('订单 1234');   // 服务端也能主动发
  return ws;
}`,

    // HTTP/2：动画单连接多 Stream 并行发送/接收（无队头阻塞）
    "http2": `// HTTP/2：二进制分帧 + 多路复用，单连接多 Stream 并行
function http2Fetch(paths) {
  const conn = openH2(); // 一条 TCP 连接
  // 每个请求分配独立 streamId（奇数），几乎同时发出
  paths.forEach((path, i) => {
    const streamId = i * 2 + 1;
    conn.sendHeaders(streamId, { path: path }); // HPACK 头部压缩
  });
  // 响应帧交错到达，按 streamId 归位，无需排队
  conn.onFrame(frame => {
    streams[frame.streamId].push(frame);
  });
  // 注意：仍基于 TCP，丢包会阻塞同连接所有 Stream
}`,

    // HTTP/3：动画 QUIC 独立 Stream，单流丢包仅自己重传不连累其他
    "http3": `// HTTP/3：基于 QUIC（UDP），传输层即独立 Stream
function http3Fetch(paths) {
  const conn = openQuic(); // QUIC over UDP，1-RTT/0-RTT 握手
  // 每个 Stream 独立，互不影响
  paths.forEach((path, i) => {
    quicStream(i).send('GET ' + path);
  });
  // 某个 Stream 丢包，只重传它自己，不阻塞其他 Stream
  conn.onLoss(streamId => {
    quicStream(streamId).retransmit(); // 丢包隔离
  });
  // 其他 Stream 照常返回 200，不受影响
  conn.onData((streamId, res) => deliver(streamId, res));
  // 连接迁移：切换网络（WiFi/蜂窝）连接不中断
}`,

    // gRPC：动画依次演示 一元/服务端流/客户端流/双向流 4 种模式
    "grpc": `// gRPC：基于 HTTP/2 + Protobuf 的 RPC，支持 4 种调用模式
service Greeter {
  // ① 一元：1 请求 -> 1 响应（传统 RPC）
  rpc SayHello(Request) returns (Reply);
  // ② 服务端流：1 请求 -> N 响应（如视频流）
  rpc ListFeed(Request) returns (stream Reply);
  // ③ 客户端流：N 请求 -> 1 响应（如文件上传）
  rpc Upload(stream Chunk) returns (Summary);
  // ④ 双向流：N 请求 <-> N 响应（如实时聊天）
  rpc Chat(stream Msg) returns (stream Msg);
}
// 消息用 Protobuf 二进制编码，紧凑高效
message Request { string name = 1; }
// 多路复用、强类型契约 = 现代微服务利器`,

    // WebRTC：动画 信令交换SDP→STUN穿透→P2P媒体流(SRTP)，失败走TURN
    "webrtc": `// WebRTC：浏览器 P2P 实时音视频，UDP + SRTP 加密
async function webrtcCall() {
  const pc = new RTCPeerConnection({ iceServers });
  // ① 通过信令服务器交换 SDP（媒体能力协商）
  const offer = await pc.createOffer();
  signaling.send(offer);                 // 发送 Offer
  const answer = await signaling.recv();  // 收到 Answer
  // ② STUN 发现自己的公网地址（NAT 穿透）
  pc.onicecandidate = e => signaling.send(e.candidate);
  // ③ 候选连通后，P2P 直连传输媒体流（SRTP 加密）
  pc.ontrack = e => video.play(e.streams[0]);
  pc.addTrack(localCamera);
  // 降级：NAT 穿透失败 -> 用 TURN 服务器中继转发
  return pc;
}`
};
