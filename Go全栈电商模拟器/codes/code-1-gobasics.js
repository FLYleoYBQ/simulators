/**
 * 模块一 · Go 语言基础 —— 参考代码（Go）
 *
 * 结构：window.CODE_DATA.gobasics[知识点key] = { lang, code }
 * key 必须与 data.js 中 KNOWLEDGE_DATA.gobasics.topics 的键一致。
 * 模块一为补充·初级内容，用最小可运行片段讲清每个 Go 语法点。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.gobasics = {
    "go-var-type": { lang: "go", code: `package main

import "fmt"

func main() {
    var a int            // 显式声明，未赋值取零值 0
    var s string         // 字符串零值是 ""
    var ok bool          // 布尔零值是 false
    var p *int           // 指针零值是 nil

    b := 42              // 短声明，自动推断为 int
    name := "widget"     // 自动推断为 string

    fmt.Println(a, s, ok, p)   // 0  false <nil>
    fmt.Println(b, name)       // 42 widget
}` },

    "go-func": { lang: "go", code: `package main

import (
    "errors"
    "fmt"
)

// 多返回值：惯用 (结果, error) 同时返回数据与错误
func divide(a, b int) (int, error) {
    if b == 0 {
        return 0, errors.New("除数不能为零")
    }
    return a / b, nil
}

func main() {
    result, err := divide(10, 2)
    if err != nil {
        fmt.Println("出错:", err)
        return
    }
    fmt.Println("结果:", result)   // 结果: 5
}` },

    "go-struct": { lang: "go", code: `package main

import "fmt"

// 结构体：把多个字段打包成自定义类型，常用作数据模型
type Widget struct {
    ID          int
    Name        string
    Price       int      // 以分为单位
    Description string
}

func main() {
    w := Widget{
        ID:    1,
        Name:  "Widget",
        Price: 1000,       // 10.00 元
    }
    w.Description = "可爱的小部件"   // 用点运算符访问字段
    fmt.Printf("%+v\\n", w)
}` },

    "go-slice": { lang: "go", code: `package main

import "fmt"

func main() {
    // 切片：基于底层数组的动态序列
    var widgets []string         // 零值是 nil，len=0 cap=0
    widgets = append(widgets, "A")   // 追加元素
    widgets = append(widgets, "B", "C")

    fmt.Println(widgets)              // [A B C]
    fmt.Println(len(widgets))         // 长度 3
    fmt.Println(widgets[1])           // 下标访问 B

    // 切片操作：取子序列 [1,3)
    sub := widgets[1:3]
    fmt.Println(sub)                  // [B C]
}` },

    "go-map": { lang: "go", code: `package main

import "fmt"

func main() {
    // map：键值对集合，O(1) 查找
    prices := make(map[string]int)
    prices["widget"] = 1000
    prices["gadget"] = 2500

    // 取值时第二个返回值表示键是否存在
    p, ok := prices["widget"]
    if ok {
        fmt.Println("价格:", p)       // 价格: 1000
    }

    delete(prices, "gadget")          // 删除键
    fmt.Println(len(prices))          // 1
}` },

    "go-pointer": { lang: "go", code: `package main

import "fmt"

// 用指针接收者，避免拷贝并能修改原值
func raisePrice(w *Widget, delta int) {
    w.Price += delta
}

type Widget struct {
    Name  string
    Price int
}

func main() {
    w := Widget{Name: "Widget", Price: 1000}
    p := &w                 // & 取地址
    fmt.Println((*p).Price) // * 解引用，1000

    raisePrice(&w, 500)     // 传地址，函数内改动影响原值
    fmt.Println(w.Price)    // 1500
}` },

    "go-interface": { lang: "go", code: `package main

import "fmt"

// 接口：方法集合，任何实现了这些方法的类型都隐式满足
type Notifier interface {
    Notify(msg string) error
}

type EmailNotifier struct{ To string }

// EmailNotifier 实现了 Notify，因此隐式满足 Notifier
func (e EmailNotifier) Notify(msg string) error {
    fmt.Printf("发邮件给 %s: %s\\n", e.To, msg)
    return nil
}

func send(n Notifier, msg string) {
    n.Notify(msg)           // 面向接口，不关心具体类型
}

func main() {
    send(EmailNotifier{To: "a@b.com"}, "订单已支付")
}` },

    "go-method": { lang: "go", code: `package main

import "fmt"

// application 持有共享依赖，handler 挂为它的方法
type application struct {
    version string
}

// 带接收者 (app *application) 的方法
func (app *application) Home() string {
    return "首页 v" + app.version
}

func (app *application) About() string {
    return "关于页 v" + app.version
}

func main() {
    app := &application{version: "1.0"}
    fmt.Println(app.Home())    // 首页 v1.0
    fmt.Println(app.About())   // 关于页 v1.0
}` },

    "go-error": { lang: "go", code: `package main

import (
    "fmt"
    "strconv"
)

func parsePrice(s string) (int, error) {
    n, err := strconv.Atoi(s)
    if err != nil {
        // 包装错误并向上传递
        return 0, fmt.Errorf("无效价格 %q: %w", s, err)
    }
    return n, nil
}

func main() {
    if _, err := parsePrice("abc"); err != nil {
        fmt.Println(err)        // 显式检查并处理错误
    }
    n, _ := parsePrice("1000")
    fmt.Println("价格:", n)
}` },

    "go-goroutine": { lang: "go", code: `package main

import "fmt"

func main() {
    // channel 在 goroutine 间安全传递数据
    results := make(chan string)

    // go 关键字启动一个并发执行的 goroutine
    go func() {
        // 模拟耗时任务（发邮件 / 生成发票）
        results <- "发票已生成"
    }()

    // 从 channel 接收，会阻塞直到有数据
    msg := <-results
    fmt.Println(msg)            // 发票已生成
}` },

    "go-module": { lang: "go", code: `# 初始化模块，生成 go.mod
go mod init myapp

# go.mod 记录模块名与依赖
# module myapp
# go 1.21

# 添加第三方依赖（如 chi 路由）
go get github.com/go-chi/chi/v5

# 整理依赖：移除未用、补全缺失，并写入 go.sum
go mod tidy

# 编译并运行
go run ./cmd/web` }
};
