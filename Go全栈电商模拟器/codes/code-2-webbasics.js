/**
 * 模块二 · Web 应用基础 —— 参考代码
 *
 * 结构：window.CODE_DATA.webbasics[知识点key] = { lang, code }
 * key 必须与 data.js 中 KNOWLEDGE_DATA.webbasics.topics 的键一致。
 * 内容提炼自课程字幕（GOTXT/02 环境搭建、GOTXT/03 web 应用），不凭空发挥。
 *
 * 行号约定：code 字符串第 1 行为第 1 行（紧跟反引号），
 *           simulators-2-webbasics.js 的 codeHL(行号) 与此严格对应。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.webbasics = {
    "dev-env": { lang: "go", code: `# 1) 安装 Go：访问 go.dev 下载对应系统版本，安装后验证
go version              # 输出 go version go1.22.4（或更新版本）

# 2) 安装 IDE：VS Code（code.visualstudio.com），并安装扩展
#    - 官方 Go 扩展（搜索 go，选 Go Team at Google 出品的 Go）
#    - 命令面板执行 Go: Install/Update Tools 安装全部工具
#    - 安装 gotmpl 扩展，为 .gohtml 模板提供语法高亮

# 3) 注册免费 Stripe 账号：stripe.com → Start now（处理信用卡交易）

# 4) 安装 make 构建工具（课程用它编写 build/start 脚本）
brew install make          # macOS（需先装 Homebrew）
choco install make         # Windows（需先装 Chocolatey，管理员权限）

# 5) 安装数据库 MariaDB（MySQL 的直接替代品）
brew install mariadb       # macOS
brew services start mariadb
choco install mariadb      # Windows（PowerShell 管理员，装后需重启）
mysql -u root              # 默认用户 root 且无密码，可直接连接

# 6) 安装数据库图形客户端
#    - macOS：App Store 搜索 SQLPro（免费）
#    - Windows：HeidiSQL（官网下载）` },

    "http-server": { lang: "go", code: `package main

import (
    "flag"
    "fmt"
    "log"
    "net/http"
    "os"
    "time"
)

const version = "1.0.0" // 应用版本号

// config 保存应用配置（端口、运行环境、Stripe 密钥等）
type config struct {
    port int
    env  string
    stripe struct {
        secret string
        key    string
    }
}

// application 作为各 handler 的接收者，持有共享依赖
type application struct {
    config   config
    infoLog  *log.Logger
    errorLog *log.Logger
    version  string
}

// serve 构建并启动一个带超时配置的 http.Server
func (app *application) serve() error {
    srv := &http.Server{
        Addr:         fmt.Sprintf(":%d", app.config.port),
        Handler:      app.routes(),
        IdleTimeout:  30 * time.Second,
        ReadTimeout:  10 * time.Second,
        WriteTimeout: 5 * time.Second,
    }
    app.infoLog.Printf("启动 HTTP 服务，监听端口 %d", app.config.port)
    return srv.ListenAndServe() // 阻塞监听，出错才返回
}

func main() {
    var cfg config
    // 从命令行 flag 读取端口与环境，默认 4000 / development
    flag.IntVar(&cfg.port, "port", 4000, "服务监听端口")
    flag.StringVar(&cfg.env, "env", "development", "运行环境 development|production")
    flag.Parse()

    // Stripe 密钥从环境变量读取，避免 ps 命令泄露
    cfg.stripe.key = os.Getenv("STRIPE_KEY")
    cfg.stripe.secret = os.Getenv("STRIPE_SECRET")

    infoLog := log.New(os.Stdout, "INFO\\t", log.Ldate|log.Ltime)
    errorLog := log.New(os.Stdout, "ERROR\\t", log.Ldate|log.Ltime|log.Lshortfile)

    app := &application{
        config:   cfg,
        infoLog:  infoLog,
        errorLog: errorLog,
        version:  version,
    }

    // 启动服务器，失败则记录致命错误并退出
    if err := app.serve(); err != nil {
        errorLog.Fatal(err)
    }
}` },

    "routing": { lang: "go", code: `package main

import (
    "fmt"
    "html/template"
    "net/http"

    "github.com/go-chi/chi/v5"
)

// routes 用 chi 路由器把 URL 路径注册到对应 handler
func (app *application) routes() http.Handler {
    mux := chi.NewRouter()
    // GET /virtual-terminal → VirtualTerminal 处理函数
    mux.Get("/virtual-terminal", app.VirtualTerminal)
    return mux
}

// VirtualTerminal 渲染虚拟终端页面
func (app *application) VirtualTerminal(w http.ResponseWriter, r *http.Request) {
    // 调用统一的 render 函数渲染名为 terminal 的模板
    if err := app.renderTemplate(w, r, "terminal", &templateData{}); err != nil {
        app.errorLog.Println(err)
    }
}

// renderTemplate 是所有页面的统一渲染入口
func (app *application) renderTemplate(w http.ResponseWriter, r *http.Request,
    page string, td *templateData, partials ...string) error {

    var t *template.Template
    var err error
    // 拼出模板文件名：templates/<page>.page.gohtml
    templateToRender := fmt.Sprintf("templates/%s.page.gohtml", page)

    // 生产环境且缓存命中才复用，开发环境总是重新解析
    _, inMap := app.templateCache[templateToRender]
    if app.config.env == "production" && inMap {
        t = app.templateCache[templateToRender]
    } else {
        t, err = app.parseTemplate(partials, page, templateToRender)
        if err != nil {
            return err
        }
    }

    // 把模板渲染结果写入 ResponseWriter
    if err = t.Execute(w, td); err != nil {
        app.errorLog.Println(err)
        return err
    }
    return nil
}` },

    "templates": { lang: "go", code: `package main

import (
    "embed"
    "fmt"
    "html/template"
    "strings"
)

// 用 go:embed 把整个 templates 目录编译进最终的二进制文件
//go:embed templates
var templateFS embed.FS

// 可传给模板的自定义函数表（暂为空，后续放 formatCurrency 等）
var functions = template.FuncMap{}

// parseTemplate 解析「base 布局 + 可选 partials + 具体页面」为一个模板
func (app *application) parseTemplate(partials []string, page, templateToRender string) (*template.Template, error) {
    var t *template.Template
    var err error

    // 把每个 partial 名转成 templates/<name>.partial.gohtml
    if len(partials) > 0 {
        for i, x := range partials {
            partials[i] = fmt.Sprintf("templates/%s.partial.gohtml", x)
        }
    }

    // 解析顺序：base 布局在前，页面文件在后
    if len(partials) > 0 {
        t, err = template.New(fmt.Sprintf("%s.page.gohtml", page)).Funcs(functions).
            ParseFS(templateFS, "templates/base.layout.gohtml",
                strings.Join(partials, ","), templateToRender)
    } else {
        t, err = template.New(fmt.Sprintf("%s.page.gohtml", page)).Funcs(functions).
            ParseFS(templateFS, "templates/base.layout.gohtml", templateToRender)
    }
    if err != nil {
        app.errorLog.Println(err)
        return nil, err
    }

    // 解析成功后存入缓存，下次直接复用
    app.templateCache[templateToRender] = t
    return t, nil
}

// templates/terminal.page.gohtml 大致结构：
//   {{template "base" .}}
//   {{define "title"}}Virtual Terminal{{end}}
//   {{define "content"}}<h2>Virtual Terminal</h2>{{end}}` },

    "forms": { lang: "html", code: `{{define "content"}}
<h2 class="mt-3 text-center">Virtual Terminal</h2>
<hr>

<!-- 支付表单：method=post，提交到 /payment-succeeded -->
<form action="/payment-succeeded" method="post"
    name="charge_form" id="charge_form"
    class="d-block needs-validation charge-form"
    autocomplete="off" novalidate="">

    <!-- 收款金额 -->
    <div class="mb-3">
        <label for="amount" class="form-label">Amount</label>
        <input type="text" class="form-control" id="amount"
            name="amount" required autocomplete="amount-new">
    </div>

    <!-- 持卡人姓名 -->
    <div class="mb-3">
        <label for="cardholder-name" class="form-label">Cardholder Name</label>
        <input type="text" class="form-control" id="cardholder-name"
            name="cardholder_name" required autocomplete="cardholder-name-new">
    </div>

    <!-- 持卡人邮箱 -->
    <div class="mb-3">
        <label for="cardholder-email" class="form-label">Cardholder Email</label>
        <input type="email" class="form-control" id="cardholder-email"
            name="cardholder_email" required autocomplete="cardholder-email-new">
    </div>

    <!-- 卡号输入框由 Stripe 注入，卡号永不经过自己服务器 -->
    <div class="mb-3">
        <label for="card-element" class="form-label">Credit Card</label>
        <div id="card-element" class="form-control"></div>
        <div class="alert-danger text-center" id="card-errors" role="alert"></div>
        <div class="alert-success text-center" id="card-success" role="alert"></div>
    </div>

    <hr>
    <!-- 用链接伪装按钮，先做校验再扣款 -->
    <a id="pay-button" href="javascript:void(0)" class="btn btn-primary"
        onclick="val()">Charge Card</a>
</form>

<!-- 引入 stripe.js，由它安全采集卡号 -->
<script src="https://js.stripe.com/v3/"></script>
{{end}}` },

    "makefile": { lang: "go", code: `## Makefile：用一条 make 命令编译并启动前后端

# Stripe 测试密钥（secret 以 sk_ 开头，key 以 pk_ 开头）
STRIPE_SECRET=sk_test_xxxxxxxx
STRIPE_KEY=pk_test_xxxxxxxx

# 端口：前端 4000，后端 API 4001
GO_STRIPE_PORT=4000
API_PORT=4001

## build_front：编译前端，产物输出到 dist/gostripe
build_front:
\t@echo "Building front end..."
\tgo build -o dist/gostripe ./cmd/web

## build_back：编译后端 API，产物输出到 dist/gostripe_api
build_back:
\t@echo "Building back end..."
\tgo build -o dist/gostripe_api ./cmd/api

## start：先后启动前端和后端
start: start_front start_back

## start_front：先编译再后台启动前端，注入 Stripe 密钥与端口
start_front: build_front
\t@echo "Starting front end..."
\t@env STRIPE_KEY=\${STRIPE_KEY} STRIPE_SECRET=\${STRIPE_SECRET} \\
\t\t./dist/gostripe -port=\${GO_STRIPE_PORT} &

## start_back：先编译再后台启动后端 API
start_back: build_back
\t@echo "Starting back end..."
\t@env STRIPE_KEY=\${STRIPE_KEY} STRIPE_SECRET=\${STRIPE_SECRET} \\
\t\t./dist/gostripe_api -port=\${API_PORT} &

## stop：停止前后端进程
stop:
\t@echo "Stopping..."
\t@-pkill -SIGTERM -f "gostripe -port=\${GO_STRIPE_PORT}"
\t@-pkill -SIGTERM -f "gostripe_api -port=\${API_PORT}"

## clean：清理所有编译产物
clean:
\t@echo "Cleaning..."
\t@go clean
\t@rm -rf dist` }
};
