/**
 * 参考代码 / 配置 · 模块3 安全模型（sec）
 *
 * 内容来源：h:\后端\TXT\03\007 TLS.en.txt 与 009 HTTPS, TLS, Keys and Certificates.en.txt
 *           （TLS 1.3 握手 / 证书链校验 / 对称与非对称加密及混合加密）。
 * key 必须与 data.js 中 sec.topics 的 key 完全一致：tls-handshake / certificate / encryption。
 * 每段代码的物理行号与对应动画函数的步骤对齐，供 simulators-3-sec.js 里 codeHL(行号) 点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.sec = {
    // 行级动画对齐：① Client Hello ② Server Hello+证书 ③ ECDHE 算共享密钥 ④ 进入加密通信 ⑤ 1-RTT 完成
    "tls-handshake": `// TLS 1.3 握手：1-RTT 完成密钥协商与身份认证
async function tlsHandshake() {
  // ① Client Hello：携带加密套件、随机数、KeyShare(公钥参数)
  const clientHello = {
    cipherSuites: ['TLS_AES_256_GCM_SHA384'],
    random: randomBytes(32),
    keyShare: ecdheClientPublic
  };
  send(clientHello);
  // ② Server Hello + Certificate：选套件、回证书与服务端 KeyShare
  const { certificate, keyShare } = recv();
  // ③ Key Exchange：双方用 ECDHE 各自算出相同的共享密钥
  const sharedKey = ecdhe(clientPrivate, keyShare);
  // ④ 派生会话密钥并进入加密通信
  const sessionKey = deriveKey(sharedKey);
  return encryptedChannel(sessionKey);
}`,

    // 行级动画对齐：① 收到证书链 ② 有效期 ③ 中间CA验签 ④ 根CA验签 ⑤ 域名匹配 ⑥ 吊销状态 → 信任库
    "certificate": `// 数字证书验证：沿证书链逐级校验直到受信根 CA
function verifyCertificate(chain, hostname) {
  const [leaf, intermediate, root] = chain;
  // 检查证书有效期（notBefore ~ notAfter）
  if (Date.now() > leaf.notAfter) return 'expired';
  // 用中间 CA 公钥验证服务端证书签名
  if (!verifySig(leaf, intermediate.publicKey)) return 'bad-leaf';
  // 用根 CA 公钥验证中间 CA 证书签名
  if (!verifySig(intermediate, root.publicKey)) return 'bad-chain';
  // 检查证书域名(SAN)是否匹配访问的主机名
  if (!matchHost(leaf.san, hostname)) return 'host-mismatch';
  // 查询吊销状态（OCSP / CRL）
  if (ocspStatus(leaf) === 'revoked') return 'revoked';
  // 根证书在本地信任库中，链可信
  return trustStore.has(root) ? 'trusted' : 'untrusted';
}`,

    // 行级动画对齐：① 对称加密 ② 速度快/密钥分发 ③ 非对称公私钥 ④ 速度慢 ⑤ 混合加密交换会话密钥
    "encryption": `// 对称加密 vs 非对称加密，以及实际采用的混合加密
// —— 对称加密：加解密用同一把密钥 ——
const key = randomKey(256);
const cipher = aesEncrypt(plaintext, key);
const text = aesDecrypt(cipher, key);
// —— 非对称加密：公钥加密，私钥解密 ——
const { publicKey, privateKey } = rsaGenerate(2048);
const sealed = rsaEncrypt(sessionKey, publicKey);
const opened = rsaDecrypt(sealed, privateKey);
// —— 混合加密：兼顾安全与速度 ——
function hybrid() {
  const sk = randomKey(256);
  const enc = rsaEncrypt(sk, serverPublicKey);
  send(enc);
  return aesEncrypt(data, sk);
}`
};
