/**
 * 参考代码 / 握手时序 · 模块4 HTTPS 组合（https）
 *
 * 内容来源：h:\后端\TXT\04（002 TLS 1.2 / 003 TLS 1.3 / 004 QUIC / 005 TFO / 006 0-RTT / 007 QUIC 0-RTT）。
 * key 必须与 data.js 中 https.topics 的 key 完全一致。
 * 每段代码的物理行号与 simulators-4-https.js 里对应函数的握手步骤对齐，供 codeHL(行号) 点亮。
 * 约定：客户端 client、服务端 server，每个握手报文/数据交换一行，与时序动画一一对应。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.https = {
    // 行级对齐：① SYN ② SYN-ACK ③ ACK ④ ClientHello ⑤ ServerHello+Cert ⑥ KeyExchange ⑦ Finished ⑧ 数据
    "tls12-tcp": `// HTTPS over TCP + TLS 1.2：TCP 1-RTT + TLS 2-RTT = 3-RTT 才能传数据
function httpsTls12() {
  client.send({ tcp: 'SYN' });                       // ① 三次握手：SYN
  server.send({ tcp: 'SYN-ACK' });                   // ② SYN-ACK
  client.send({ tcp: 'ACK' });                       // ③ ACK，TCP 连接建立
  client.send({ tls: 'ClientHello', ciphers, sni }); // ④ 支持的密码套件/扩展
  server.send({ tls: 'ServerHello', cert, params }); // ⑤ 选定套件 + 证书 + 服务端公开参数
  client.verify(cert);                               //    校验证书有效性
  client.send({ tls: 'ClientKeyExchange', pub });    // ⑥ 客户端公开参数
  const key = deriveSharedKey();                     //    双方各自算出对称密钥
  server.send({ tls: 'Finished' });                  // ⑦ Finished，TLS 握手完成
  client.send(encrypt(key, 'GET / HTTP/1.1'));       // ⑧ 用对称密钥加密数据
}`,

    // 行级对齐：① SYN ② SYN-ACK ③ ACK+ClientHello ④ ServerHello+Cert+Finished ⑤ Finished+数据
    "tls13-tcp": `// HTTPS over TCP + TLS 1.3：握手压缩到 1-RTT，合计 2-RTT
function httpsTls13() {
  client.send({ tcp: 'SYN' });                       // ① 三次握手：SYN
  server.send({ tcp: 'SYN-ACK' });                   // ② SYN-ACK
  client.send({                                      // ③ ACK 同时捎带 ClientHello
    tcp: 'ACK', tls: 'ClientHello',
    keyShare: ecdheParams, ciphers                   //    直接给出 ECDHE 公开参数
  });
  server.send({                                      // ④ 一次返回完成服务端握手
    tls: ['ServerHello', 'Certificate', 'Finished'],
    keyShare: ecdheParams
  });
  const key = deriveSharedKey();                     //    双方得出对称密钥
  client.send(encrypt(key, 'Finished + GET /'));     // ⑤ Finished + 加密数据
}`,

    // 行级对齐：① Initial(连接+ClientHello) ② Initial+Handshake ③ 1-RTT 数据
    "https-quic": `// HTTPS over QUIC (HTTP/3)：传输层即集成 TLS 1.3，1-RTT 完成
function httpsQuic() {
  client.send({                                      // ① Initial 包：建连 + TLS 同时发起
    quic: 'Initial', tls: 'ClientHello',
    keyShare: ecdheParams
  });
  server.send({                                      // ② Initial + Handshake 一并返回
    quic: ['Initial', 'Handshake'],
    tls: ['ServerHello', 'Certificate', 'Finished']
  });
  const key = deriveSharedKey();                     //    连接与加密同时就绪
  client.send(encrypt(key, 'GET / HTTP/3'));         // ③ 1-RTT 即可发加密数据
}`,

    // 行级对齐：① SYN+Cookie+ClientHello ② SYN-ACK+ServerHello+Cert ③ ACK+数据
    "tfo-tls13": `// HTTPS over TFO + TLS 1.3：SYN 即携带数据，1-RTT
function tfoTls13() {
  // 前提：之前连接过，本地已缓存 TFO Cookie
  client.send({                                      // ① SYN 直接携带 Cookie 与握手
    tcp: 'SYN', tfoCookie: cookie,
    tls: 'ClientHello', keyShare: ecdheParams
  });
  server.accept(cookie);                             //    校验 Cookie，免去重新建连
  server.send({                                      // ② SYN-ACK 捎带服务端握手
    tcp: 'SYN-ACK',
    tls: ['ServerHello', 'Certificate']
  });
  const key = deriveSharedKey();
  client.send({ tcp: 'ACK', data: encrypt(key, 'GET /') }); // ③ ACK + 加密数据
}`,

    // 行级对齐：① SYN ② SYN-ACK ③ ACK+ClientHello+0RTT数据 ④ ServerHello+响应
    "tls13-0rtt": `// HTTPS over TCP + TLS 1.3 + 0-RTT：用 PSK 重连，握手即发数据
function tls130rtt() {
  // 前提：上次连接留下 PSK（会话票据）
  client.send({ tcp: 'SYN' });                       // ① 三次握手：SYN
  server.send({ tcp: 'SYN-ACK' });                   // ② SYN-ACK
  client.send({                                      // ③ ACK + ClientHello + 0-RTT 数据
    tcp: 'ACK',
    tls: 'ClientHello', preSharedKey: psk,
    earlyData: encrypt(psk, 'GET /')                 //    用 PSK 立即加密 GET
  });
  server.send({                                      // ④ ServerHello + 直接返回响应
    tls: 'ServerHello',
    data: encrypt(psk, '200 OK')
  });
}`,

    // 行级对齐：① Initial+0RTT数据同发 ② Handshake+加密响应
    "quic-0rtt": `// HTTPS over QUIC + 0-RTT：极致首字节，握手与数据同发
function quic0rtt() {
  // 前提：上次连接缓存了 PSK（会话票据）
  client.send({                                      // ① Initial + 0-RTT 数据同发
    quic: 'Initial',
    tls: 'ClientHello', preSharedKey: psk,
    earlyData: encrypt(psk, 'GET / HTTP/3')          //    用 PSK 立即加密 GET
  });
  server.accept(psk);                                //    批准 PSK，解密 early data
  server.send({                                      // ② Handshake + 加密响应
    quic: 'Handshake',
    data: encrypt(psk, '200 OK')
  });
}`
};
