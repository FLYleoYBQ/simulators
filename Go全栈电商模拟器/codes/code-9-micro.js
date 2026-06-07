/**
 * 模块九 · 微服务与进阶 —— 参考代码（Go）
 *
 * 结构：window.CODE_DATA.micro[知识点key] = { lang, code }
 * key 必须与 data.js 中 KNOWLEDGE_DATA.micro.topics 的键一致。
 * 内容均提炼自第 14-16 章字幕真实写法：独立 main/端口的发票微服务、接收 JSON、
 * 用 go-fpdf 按模板生成 PDF 发票、主应用 HTTP 调用微服务、internal/validator 校验包、
 * gRPC/SOA 概念对比（第 16 章为概念课，代码为 .proto 与服务骨架示意）。
 *
 * ⚠ 行号契约：simulators-9-micro.js 里的 codeHL(行号) 严格对应下面各段代码的物理行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.micro = {
    "microservice-concept": { lang: "go", code: `// ===== cmd/micro/invoice/invoice.go =====
// 微服务 = 只做一件事、且做好的小应用，不关心其它部分的架构（类 Unix 哲学）。
// 它是「面向服务架构 SOA」的一种变体：独立 main、独立端口、与主应用松耦合。
package main

import (
    "flag"
    "fmt"
    "log"
    "net/http"
    "os"
    "time"
)

// ① 独立版本号：这是一个自成一体、可单独编译启动的小应用
const version = "1.0.0"

// ② config 比主 API 精简得多：不读环境变量、不连数据库、也没有支付密钥
type config struct {
    port     int    // 监听端口
    env      string // 本例其实用不到（要么开要么关）
    frontend string // 邮件里要放前端链接，所以保留
}

// ③ application 同样精简：只持有日志，没有 DB（很多微服务用库，本例不用）
type application struct {
    config   config
    infoLog  *log.Logger
    errorLog *log.Logger
    version  string
}

func main() {
    var cfg config

    // ④ 端口默认 5000：微服务通常只在内网/防火墙后被调用，不暴露公网
    flag.IntVar(&cfg.port, "port", 5000, "微服务监听端口")
    flag.Parse()

    infoLog := log.New(os.Stdout, "INFO\\t", log.Ldate|log.Ltime)
    errorLog := log.New(os.Stdout, "ERROR\\t", log.Ldate|log.Ltime|log.Lshortfile)

    app := &application{
        config:   cfg,
        infoLog:  infoLog,
        errorLog: errorLog,
        version:  version,
    }

    // ⑤ 启动时自动创建存放发票的目录（无须手动建）
    app.CreateDirIfNotExist("./invoices")

    if err := app.serve(); err != nil {
        log.Fatal(err)
    }
}

// serve 启动这个发票微服务（独立于主应用运行）
func (app *application) serve() error {
    srv := &http.Server{
        Addr:         fmt.Sprintf(":%d", app.config.port),
        Handler:      app.routes(),
        IdleTimeout:  30 * time.Second,
        ReadTimeout:  10 * time.Second,
        WriteTimeout: 5 * time.Second,
    }
    app.infoLog.Println("Starting invoice microservice on port", app.config.port)
    return srv.ListenAndServe()
}` },

    "microservice-build": { lang: "go", code: `// ===== cmd/micro/invoice/invoice-routes.go =====
package main

import (
    "net/http"

    "github.com/go-chi/chi/v5"
    "github.com/go-chi/cors"
)

// routes 只注册一个路由：接收发票数据并生成+寄送
func (app *application) routes() http.Handler {
    mux := chi.NewRouter()

    // CORS 规则（与主应用一致即可）
    mux.Use(cors.Handler(cors.Options{
        AllowedOrigins: []string{"https://*", "http://*"},
        AllowedMethods: []string{"GET", "POST", "OPTIONS"},
    }))

    // ① 最终是 POST：接收 JSON 订单 → 生成 PDF → 发邮件
    mux.Post("/invoice/create-and-send", app.CreateAndSendInvoice)

    return mux
}

// ===== cmd/micro/invoice/invoice-handlers.go =====

// ② 自定义 Order 类型：刻意不复用 models 包，保持微服务松耦合、零外部依赖
type Order struct {
    ID        int       \`json:"id"\`
    Quantity  int       \`json:"quantity"\`
    Amount    int       \`json:"amount"\`
    Product   string    \`json:"product"\`
    FirstName string    \`json:"first_name"\`
    LastName  string    \`json:"last_name"\`
    Email     string    \`json:"email"\`
    CreatedAt time.Time \`json:"created_at"\`
}

// CreateAndSendInvoice 接收 JSON 订单：读取 → （生成 PDF / 寄送）→ 回 JSON 响应
func (app *application) CreateAndSendInvoice(w http.ResponseWriter, r *http.Request) {
    // ③ 声明一个 Order 变量，准备承接请求体里的 JSON
    var order Order

    // ④ 用复制过来的 helper（readJSON）把请求体解码进 order
    err := app.readJSON(w, r, &order)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    // …此处接着：生成 PDF 发票、创建并发送带附件的邮件（见后续知识点）…

    // ⑤ 组装响应结构体：error 标志 + 文字 message
    var resp struct {
        Error   bool   \`json:"error"\`
        Message string \`json:"message"\`
    }
    resp.Error = false
    resp.Message = fmt.Sprintf("Invoice %d.pdf created and sent to %s", order.ID, order.Email)

    // ⑥ 用 writeJSON 写回 201 Created 与响应体
    app.writeJSON(w, http.StatusCreated, resp)
}` },

    "pdf-invoice": { lang: "go", code: `// ===== cmd/micro/invoice/invoice-handlers.go =====
// 用社区维护的 fork（github.com/phpdave11/gofpdf）创建 PDF，
// 再用 contrib/gofpdi 把事先做好的空白发票模板「印」上去，只在上面写少量内容。
package main

import (
    "fmt"

    "github.com/phpdave11/gofpdf"
    "github.com/phpdave11/gofpdf/contrib/gofpdi"
)

// createInvoicePDF 按订单生成一页 PDF 发票并写到磁盘
func (app *application) createInvoicePDF(order Order) error {
    // ① 新建 PDF：纵向 P、单位毫米 mm、纸张 Letter、无自定义字体目录
    pdf := gofpdf.New("P", "mm", "Letter", "")
    pdf.SetMargins(10, 13, 10)
    pdf.SetAutoPageBreak(true, 0)

    // ② 导入事先准备好的空白发票模板（必须放在项目根级 ./pdf-templates/）
    importer := gofpdi.NewImporter()
    t := importer.ImportPage(pdf, "./pdf-templates/invoice.pdf", 1, "/MediaBox")

    // ③ 加一页，并把导入的模板铺满整页作为底图
    pdf.AddPage()
    importer.UseImportedTemplate(pdf, t, 0, 0, 215.9, 0)

    // ④ 用毫米坐标(x,y)精确定位，写「收件人」姓名（Times 字体 11 号）
    pdf.SetY(50)
    pdf.SetX(10)
    pdf.SetFont("Times", "", 11)
    pdf.CellFormat(97, 8, fmt.Sprintf("Attention: %s %s", order.FirstName, order.LastName), "", 0, "L", false, 0, "")
    pdf.Ln(5)
    pdf.CellFormat(97, 8, order.Email, "", 0, "L", false, 0, "")
    pdf.Ln(5)
    pdf.CellFormat(97, 8, order.CreatedAt.Format("2006-01-02"), "", 0, "L", false, 0, "")

    // ⑤ 填发票表格：产品名 / 数量 / 单价（金额以分存，÷100 转成元）
    pdf.SetX(58)
    pdf.SetY(93)
    pdf.CellFormat(155, 8, order.Product, "", 0, "L", false, 0, "")
    pdf.SetX(166)
    pdf.CellFormat(20, 8, fmt.Sprintf("%d", order.Quantity), "", 0, "C", false, 0, "")
    pdf.SetX(185)
    pdf.CellFormat(20, 8, fmt.Sprintf("$%.2f", float32(order.Amount)/100.0), "", 0, "R", false, 0, "")

    // ⑥ 输出到 ./invoices/<订单号>.pdf 并自动关闭文件句柄
    invoicePath := fmt.Sprintf("./invoices/%d.pdf", order.ID)
    err := pdf.OutputFileAndClose(invoicePath)
    if err != nil {
        return err
    }
    return nil
}

// ===== cmd/micro/invoice/helpers.go =====
// CreateDirIfNotExist 启动时调用：发票目录不存在则自动创建
func (app *application) CreateDirIfNotExist(path string) error {
    const mode = 0755
    if _, err := os.Stat(path); os.IsNotExist(err) {
        err := os.MkdirAll(path, mode)
        if err != nil {
            app.errorLog.Println(err)
            return err
        }
    }
    return nil
}` },

    "service-call": { lang: "go", code: `// ===== cmd/web/handlers.go（主应用·前端）=====
// Widget 售出后，在 PaymentSucceeded 里组装发票数据，HTTP 调用发票微服务。
package main

import (
    "bytes"
    "encoding/json"
    "net/http"
    "time"
)

// ① 主应用里也定义一份与微服务一致的 Invoice 类型（字段/JSON 标签对齐）
type Invoice struct {
    ID        int       \`json:"id"\`
    Quantity  int       \`json:"quantity"\`
    Amount    int       \`json:"amount"\`
    Product   string    \`json:"product"\`
    FirstName string    \`json:"first_name"\`
    LastName  string    \`json:"last_name"\`
    Email     string    \`json:"email"\`
    CreatedAt time.Time \`json:"created_at"\`
}

// 在 PaymentSucceeded 末尾（写 session 之前）组装并调用微服务：
//   orderID, err := app.SaveOrder(order)   // 取回真正的自增订单号
//   inv := Invoice{
//       ID:        orderID,
//       Amount:    order.Amount,
//       Product:   "Widget",
//       Quantity:  order.Quantity,
//       FirstName: txnData.FirstName,
//       LastName:  txnData.LastName,
//       Email:     txnData.Email,
//       CreatedAt: time.Now(),
//   }
//   err = app.callInvoiceMicro(inv)

// callInvoiceMicro 把发票数据发给独立的发票微服务
func (app *application) callInvoiceMicro(inv Invoice) error {
    // ② 微服务地址：演示中先硬编码（生产应改为环境变量/命令行参数）
    url := "http://localhost:5000/invoice/create-and-send"

    // ③ 把 Go 结构体序列化成 JSON 文本（MarshalIndent 便于排错查看）
    out, err := json.MarshalIndent(inv, "", "\\t")
    if err != nil {
        return err
    }

    // ④ 构造 POST 请求，请求体用 bytes.NewBuffer 包装 JSON 字节
    request, err := http.NewRequest("POST", url, bytes.NewBuffer(out))
    if err != nil {
        return err
    }
    request.Header.Set("Content-Type", "application/json")

    // ⑤ 用 http.Client 真正发出调用（一次跨服务的网络请求）
    client := &http.Client{}
    response, err := client.Do(request)
    if err != nil {
        return err
    }
    defer response.Body.Close()

    // ⑥ 读取并记录微服务返回的响应
    app.infoLog.Println(response.Body)
    return nil
}

// ===== cmd/micro/invoice/mailer.go（微服务侧·寄送附件）=====
// 微服务收到数据并生成 PDF 后，发一封带 PDF 附件的邮件：
//   attachments := []string{fmt.Sprintf("./invoices/%d.pdf", order.ID)}
//   err = app.SendMail("info@widgets.com", order.Email, "Your invoice", "invoice", attachments, nil)
// SendMail 内部在挂完正文模板后追加附件：
//   if len(attachments) > 0 {
//       for _, x := range attachments {
//           email.AddAttachment(x) // 把 PDF 作为附件加入邮件
//       }
//   }` },

    "validation": { lang: "go", code: `// ===== internal/validator/validator.go =====
// 服务端校验：客户端校验之外再加一道，是好实践。做成 internal 包供整个代码库复用。
package validator

// ① Validator 只有一个字段：收集「字段名 → 错误信息」的 map
type Validator struct {
    Errors map[string]string
}

// ② New 返回一个带空 Errors map 的新校验器实例
func New() *Validator {
    return &Validator{
        Errors: make(map[string]string),
    }
}

// ③ Valid 表示「当前没有任何错误」——Errors 为空即通过
func (v *Validator) Valid() bool {
    return len(v.Errors) == 0
}

// ④ AddError 往 map 里加一条错误；同一个字段已有错误则不覆盖
func (v *Validator) AddError(key, message string) {
    if _, exists := v.Errors[key]; !exists {
        v.Errors[key] = message
    }
}

// ⑤ Check 是核心便捷方法：条件 ok 为 false 时才记一条错误
//    一行就能表达「某条件不满足 → 报错」，语法极简却很强大
func (v *Validator) Check(ok bool, key, message string) {
    if !ok {
        v.AddError(key, message)
    }
}

// ===== cmd/api/handlers.go：在后端用校验包（CreateCustomerAndSubscribeToPlan）=====
//   // 校验数据
//   v := validator.New()
//   v.Check(len(data.FirstName) > 1, "first_name", "must be at least 2 characters")
//   // 还可继续追加：v.Check(data.LastName != "", "last_name", "must not be empty")
//   if !v.Valid() {
//       app.failedValidation(w, r, v.Errors) // 校验失败 → 把错误回写前端
//       return
//   }

// ===== cmd/api/helpers.go：校验失败时统一的响应 =====
// failedValidation 把字段错误打包成 422 JSON 返回前端
func (app *application) failedValidation(w http.ResponseWriter, r *http.Request, errors map[string]string) {
    var payload struct {
        Error   bool              \`json:"error"\`
        Message string            \`json:"message"\`
        Errors  map[string]string \`json:"errors"\`
    }
    payload.Error = true
    payload.Message = "failed validation"
    payload.Errors = errors

    // ⑥ 用 422 Unprocessable Entity 这一最贴切的状态码回写
    app.writeJSON(w, http.StatusUnprocessableEntity, payload)
}` },

    "grpc-soa": { lang: "go", code: `// ===== 第 16 章为概念课：对比 REST/JSON 与 gRPC，并提及 SOA 与优雅关停 =====
//
// 现状（REST + JSON）的低效之处：
//   主应用里数据本已是 Go 结构体 → 序列化成 JSON 文本 → 网络发给微服务
//   → 微服务再把 JSON 反序列化回 Go 能用的结构 → 才开始干活。
// 中间「Go→文本→Go」这趟来回其实是额外开销。gRPC 用二进制 protobuf 直接传，更高效。
//
// ---------- 1) gRPC 用 .proto 先定义服务与消息（invoice.proto）----------
//
// syntax = "proto3";
// package invoice;
// option go_package = "./invoicepb";
//
// // service：声明远程可调用的方法（等价于 REST 的一个端点，但强类型）
// service InvoiceService {
//   rpc CreateAndSend(Order) returns (InvoiceReply);
// }
//
// // message：跨语言的数据结构，编译后生成各语言的 stub（go/C++/Java/Python…）
// message Order {
//   int32  id         = 1;
//   int32  quantity   = 2;
//   int32  amount     = 3;
//   string product    = 4;
//   string first_name = 5;
//   string last_name  = 6;
//   string email      = 7;
// }
// message InvoiceReply {
//   bool   error   = 1;
//   string message = 2;
// }
//
// 用 protoc 生成 stub：protoc --go_out=. --go-grpc_out=. invoice.proto

// ---------- 2) gRPC 服务端骨架（Go 侧实现生成的接口）----------
package main

import (
    "context"
    "net"

    "google.golang.org/grpc"
    "myapp/invoicepb" // protoc 生成的包
)

// invoiceServer 实现 .proto 里 service 声明的方法
type invoiceServer struct {
    invoicepb.UnimplementedInvoiceServiceServer
}

// ① 方法签名由 proto 生成：直接拿到强类型 *Order，无需手动解析 JSON
func (s *invoiceServer) CreateAndSend(ctx context.Context, order *invoicepb.Order) (*invoicepb.InvoiceReply, error) {
    // …生成 PDF、寄送邮件（与 REST 版逻辑相同，只是少了 JSON 编解码）…
    return &invoicepb.InvoiceReply{Error: false, Message: "ok"}, nil
}

func main() {
    // ② 监听 TCP 端口，注册服务并启动 gRPC 服务器
    lis, _ := net.Listen("tcp", ":5001")
    grpcServer := grpc.NewServer()
    invoicepb.RegisterInvoiceServiceServer(grpcServer, &invoiceServer{})
    _ = grpcServer.Serve(lis)
}

// ---------- 3) 进阶展望：优雅关停（signals & traps）----------
// 微服务会起 goroutine 异步发邮件；若维护时直接杀进程，正在发的邮件会丢。
// 可监听 SIGTERM/SIGINT，先等所有 worker goroutine 跑完任务，再退出程序：
//   c := make(chan os.Signal, 1)
//   signal.Notify(c, syscall.SIGINT, syscall.SIGTERM)
//   <-c                 // 收到信号
//   // …通知 worker 停止、等待其完成、再优雅退出…` }
};
