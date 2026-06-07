/**
 * 参考代码 / 配置 · 模块6 代理与负载均衡（proxy）
 *
 * 内容来源：h:\后端\TXT\06（001 Proxy vs Reverse Proxy / 002 Layer 4 vs Layer 7 / 003 WebSocket Proxying）。
 * key 必须与 data.js 中 proxy.topics 的 key 完全一致。
 * 每段代码的物理行号与对应动画函数的步骤对齐，供 simulators-6-proxy.js 里 codeHL(行号) 点亮。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.proxy = {
    // 正向 vs 反向代理：正向代表客户端访问外部，反向代表服务端接收请求并转发到后端集群
    "forward-reverse": `# —— 正向代理：代表客户端访问外部，客户端主动配置 ——
server {
  listen 3128;                    # 客户端把请求发到代理端口
  location / {
    proxy_pass http://$http_host; # 代理代表客户端访问外部，外部只看到代理 IP
  }
}
# —— 反向代理：代表服务端，客户端只看到代理 ——
upstream backend {                # 后端集群（隐藏在代理之后）
  server 10.0.0.1:8080;           # 后端1
  server 10.0.0.2:8080;           # 后端2
}
server {
  listen 443 ssl;                 # 客户端以为这就是最终服务器
  location / {
    proxy_pass http://backend;    # 反向代理转发到后端集群（负载均衡）
  }
}`,

    // L4 vs L7：L4 只看 IP+端口直接转发（stream），L7 解析 URL/Header 智能路由（http）
    "l4-l7": `# —— L4：传输层，只看 IP+端口，直接转发（快） ——
stream {
  upstream tcp_backend {            # L4 后端池
    server 10.0.0.1:80;
  }
  server {
    listen 80;                      # 不解析内容，按连接转发
    proxy_pass tcp_backend;         # 整条 TCP 连接绑定到一个后端
  }
}
# —— L7：应用层，解析 URL/Header，智能路由（灵活） ——
http {
  server {
    listen 80;
    location /api/ { proxy_pass http://api_backend; }    # 按路径路由
    location /static/ { proxy_pass http://cdn_backend; } # 静态走 CDN
  }
}`,

    // WebSocket 代理：处理 Upgrade 握手，透传头部，升级为 101 隧道并调大超时
    "ws-proxying": `# WebSocket 反向代理（Nginx 配置示意）
map $http_upgrade $connection_upgrade {  # 根据 Upgrade 头决定 Connection
  default upgrade;
  ''      close;
}
upstream ws_backend {
  server 10.0.0.3:8080;                  # WebSocket 后端
}
server {
  listen 443 ssl;
  location /ws {                         # ① 客户端发起 Upgrade 握手
    proxy_pass http://ws_backend;        #    代理转发到 WS 后端
    proxy_http_version 1.1;              # ② 必须用 HTTP/1.1 才支持 Upgrade
    proxy_set_header Upgrade $http_upgrade;          # 透传 Upgrade 头
    proxy_set_header Connection $connection_upgrade; # 升级为 101 隧道
    proxy_read_timeout 3600s;            # ③ 调大超时，避免长连接被切断
  }
}`
};
