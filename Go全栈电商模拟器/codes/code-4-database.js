/**
 * 模块四 · 数据库与模型 —— 参考代码（Go）
 *
 * 结构：window.CODE_DATA.database[知识点key] = { lang, code }
 * key 必须与 data.js 中 KNOWLEDGE_DATA.database.topics 的键一致。
 * 内容均提炼自第 4 章字幕真实写法：database/sql 连接池、struct 模型、
 * DBModel + context 超时、ExecContext + LastInsertId 插入、handler 串联下单链路。
 *
 * ⚠ 行号契约：simulators-4-database.js 里的 codeHL(行号) 严格对应下面各段代码的物理行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.database = {
    "db-connect": { lang: "go", code: `// ===== internal/driver/driver.go =====
package driver

import (
    "database/sql"
    "fmt"
    "time"

    _ "github.com/go-sql-driver/mysql" // 空导入：仅注册 MySQL/MariaDB 驱动
)

// OpenDB 根据 DSN（连接字符串）打开数据库连接池，返回 *sql.DB 与可能的错误
func OpenDB(dsn string) (*sql.DB, error) {
    // ① sql.Open 只是准备连接池，并不会立即建立真实连接
    db, err := sql.Open("mysql", dsn)
    if err != nil {
        return nil, err
    }

    // ② 配置连接池：最大打开连接数、空闲连接数、连接最长存活时间
    db.SetMaxOpenConns(10)
    db.SetMaxIdleConns(5)
    db.SetConnMaxLifetime(5 * time.Minute)

    // ③ Ping 才真正向数据库发起一次连接，验证是否可用
    if err = db.Ping(); err != nil {
        fmt.Println(err)
        return nil, err
    }

    // ④ 一切正常，返回连接池（应用全程复用同一个池）
    return db, nil
}

// ===== cmd/web/main.go =====
func main() {
    var cfg config

    // ⑤ 从命令行 flag 读取 DSN，并给开发环境一个默认值
    flag.StringVar(&cfg.db.dsn, "dsn",
        "trevor:secret@tcp(localhost:3306)/widgets?parseTime=true&tls=false",
        "数据库连接字符串 DSN")
    flag.Parse()

    // ⑥ 用 DSN 连接数据库；连不上就 Fatal 终止，没有库不必继续
    conn, err := driver.OpenDB(cfg.db.dsn)
    if err != nil {
        log.Fatal(err)
    }
    // ⑦ defer 确保应用退出时关闭连接池，释放资源
    defer conn.Close()
}` },

    "models": { lang: "go", code: `package models

import (
    "database/sql"
    "time"
)

// ===== 对应数据库表（由 soda 迁移创建）=====
// widgets      (id, name, description, inventory_level, price, image, created_at, updated_at)
// orders       (id, widget_id, transaction_id, customer_id, status_id, quantity, amount, ...)
// transactions (id, amount, currency, last_four, bank_return_code, transaction_status_id, ...)
// customers    (id, first_name, last_name, email, created_at, updated_at)

// Widget 是待售商品，struct 字段与 widgets 表一一对应
type Widget struct {
    ID             int       \`json:"id"\`
    Name           string    \`json:"name"\`
    Description    string    \`json:"description"\`
    InventoryLevel int       \`json:"inventory_level"\`
    Price          int       \`json:"price"\` // 以分为单位
    Image          string    \`json:"image"\`
    CreatedAt      time.Time \`json:"-"\`
    UpdatedAt      time.Time \`json:"-"\`
}

// Order 是一笔订单，靠 TransactionID / CustomerID 关联交易与客户
type Order struct {
    ID            int       \`json:"id"\`
    WidgetID      int       \`json:"widget_id"\`
    TransactionID int       \`json:"transaction_id"\`
    CustomerID    int       \`json:"customer_id"\`
    StatusID      int       \`json:"status_id"\`
    Quantity      int       \`json:"quantity"\`
    Amount        int       \`json:"amount"\`
    CreatedAt     time.Time \`json:"-"\`
    UpdatedAt     time.Time \`json:"-"\`
}

// Transaction 是一笔信用卡交易，状态会随生命周期变化
type Transaction struct {
    ID                  int       \`json:"id"\`
    Amount              int       \`json:"amount"\`
    Currency            string    \`json:"currency"\`
    LastFour            string    \`json:"last_four"\`
    BankReturnCode      string    \`json:"bank_return_code"\`
    TransactionStatusID int       \`json:"transaction_status_id"\`
    CreatedAt           time.Time \`json:"-"\`
    UpdatedAt           time.Time \`json:"-"\`
}

// Customer 只保留姓名与邮箱（绝不存储敏感卡号）
type Customer struct {
    ID        int       \`json:"id"\`
    FirstName string    \`json:"first_name"\`
    LastName  string    \`json:"last_name"\`
    Email     string    \`json:"email"\`
    CreatedAt time.Time \`json:"-"\`
    UpdatedAt time.Time \`json:"-"\`
}

// DBModel 是连接池的包装器，所有查询方法都挂在它上面
type DBModel struct {
    DB *sql.DB
}

// Models 把各类模型聚合在一起，交给 application 持有
type Models struct {
    DB DBModel
}` },

    "crud-context": { lang: "go", code: `package models

import (
    "context"
    "time"
)

// GetWidget 按 ID 查询单个 widget，全程用 context 控制查询超时
func (m *DBModel) GetWidget(id int) (Widget, error) {
    // ① 每次访问数据库都带一个 3 秒超时的 context
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    var widget Widget

    // ② 用反引号多行书写 SQL，? 是 MySQL/MariaDB 的占位符
    query := \`
        select
            id, name, description, inventory_level, price,
            coalesce(image, ''),
            created_at, updated_at
        from
            widgets
        where
            id = ?\`

    // ③ QueryRowContext 带着 ctx 执行查询，id 替换占位符 ?
    row := m.DB.QueryRowContext(ctx, query, id)

    // ④ Scan 把这一行各列依次扫描进 widget 的字段（传地址）
    err := row.Scan(
        &widget.ID,
        &widget.Name,
        &widget.Description,
        &widget.InventoryLevel,
        &widget.Price,
        &widget.Image,
        &widget.CreatedAt,
        &widget.UpdatedAt,
    )
    if err != nil {
        return widget, err
    }

    // ⑤ 查询成功，返回填好字段的 widget
    return widget, nil
}` },

    "insert-txn-order": { lang: "go", code: `package models

import (
    "context"
    "time"
)

// InsertTransaction 插入一笔交易 txn，返回新记录的自增 ID
func (m *DBModel) InsertTransaction(txn Transaction) (int, error) {
    // ① 写操作同样用带超时的 context 保护
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    // ② 准备 INSERT 语句：7 个字段对应 7 个占位符 ?
    stmt := \`
        insert into transactions
            (amount, currency, last_four, bank_return_code,
             transaction_status_id, created_at, updated_at)
        values (?, ?, ?, ?, ?, ?, ?)\`

    // ③ ExecContext 执行写入，按顺序填入各字段的值
    result, err := m.DB.ExecContext(ctx, stmt,
        txn.Amount,
        txn.Currency,
        txn.LastFour,
        txn.BankReturnCode,
        txn.TransactionStatusID,
        time.Now(),
        time.Now(),
    )
    if err != nil {
        return 0, err
    }

    // ④ LastInsertId 取回数据库刚生成的自增主键
    id, err := result.LastInsertId()
    if err != nil {
        return 0, err
    }

    // ⑤ int64 转成 int 返回
    return int(id), nil
}

// InsertOrder 插入一笔订单 order，返回新记录的自增 ID
func (m *DBModel) InsertOrder(order Order) (int, error) {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    // ⑥ 订单 8 个字段：靠 transaction_id / customer_id 关联交易与客户
    stmt := \`
        insert into orders
            (widget_id, transaction_id, customer_id, status_id,
             quantity, amount, created_at, updated_at)
        values (?, ?, ?, ?, ?, ?, ?, ?)\`

    result, err := m.DB.ExecContext(ctx, stmt,
        order.WidgetID,
        order.TransactionID,
        order.CustomerID,
        order.StatusID,
        order.Quantity,
        order.Amount,
        time.Now(),
        time.Now(),
    )
    if err != nil {
        return 0, err
    }

    id, err := result.LastInsertId()
    if err != nil {
        return 0, err
    }
    return int(id), nil
}` },

    "save-customer": { lang: "go", code: `package main

import (
    "net/http"
    "strconv"
    "time"

    "myapp/internal/models"
)

// PaymentSucceeded 在扣款成功后，把 customer → transaction → order 依次落库
func (app *application) PaymentSucceeded(w http.ResponseWriter, r *http.Request) {
    if err := r.ParseForm(); err != nil {
        app.errorLog.Println(err)
        return
    }

    // ① 从表单与 Stripe 回填字段中取出所需信息
    firstName := r.Form.Get("first_name")
    lastName := r.Form.Get("last_name")
    email := r.Form.Get("email")
    lastFour := r.Form.Get("last_four")
    paymentIntent := r.Form.Get("payment_intent")
    widgetID, _ := strconv.Atoi(r.Form.Get("product_id"))
    amount, _ := strconv.Atoi(r.Form.Get("payment_amount"))

    // ② 先存客户，拿到新生成的 customer_id
    customerID, err := app.SaveCustomer(firstName, lastName, email)
    if err != nil {
        app.errorLog.Println(err)
        return
    }

    // ③ 再存交易，拿到 transaction_id（订单稍后用它来关联）
    txn := models.Transaction{
        Amount:              amount,
        Currency:            "cad",
        LastFour:            lastFour,
        BankReturnCode:      paymentIntent,
        TransactionStatusID: 2, // 2 = cleared 已清算
    }
    txnID, err := app.SaveTransaction(txn)
    if err != nil {
        app.errorLog.Println(err)
        return
    }

    // ④ 最后存订单，把 widget / transaction / customer 三个 ID 串起来
    order := models.Order{
        WidgetID:      widgetID,
        TransactionID: txnID,
        CustomerID:    customerID,
        StatusID:      1, // 1 = cleared
        Quantity:      1,
        Amount:        amount,
        CreatedAt:     time.Now(),
        UpdatedAt:     time.Now(),
    }
    if _, err := app.SaveOrder(order); err != nil {
        app.errorLog.Println(err)
        return
    }
    // ⑤ 真实项目此处应写 session 再 302 重定向，避免刷新重复扣款
}

// SaveCustomer 组装 Customer 并写库，返回新 ID。
// 独立成函数，便于将来追加「发通知邮件 / 写审计日志」等逻辑。
func (app *application) SaveCustomer(firstName, lastName, email string) (int, error) {
    customer := models.Customer{
        FirstName: firstName,
        LastName:  lastName,
        Email:     email,
    }
    id, err := app.DB.InsertCustomer(customer)
    if err != nil {
        return 0, err
    }
    return id, nil
}

// SaveTransaction 写入交易并返回 ID
func (app *application) SaveTransaction(txn models.Transaction) (int, error) {
    return app.DB.InsertTransaction(txn)
}

// SaveOrder 写入订单并返回 ID
func (app *application) SaveOrder(order models.Order) (int, error) {
    return app.DB.InsertOrder(order)
}` }
};
