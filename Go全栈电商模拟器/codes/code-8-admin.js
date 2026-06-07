/**
 * 模块八 · 后台管理与运营 —— 参考代码（Go / JS / SQL）
 *
 * 结构：window.CODE_DATA.admin[知识点key] = { lang, code }
 * key 必须与 data.js 中 KNOWLEDGE_DATA.admin.topics 的键一致：
 *   sales-list / sale-detail / refund / cancel-subscription /
 *   pagination / user-crud / websocket
 *
 * 内容均提炼自第 9-13 章字幕真实写法：
 *   - 销售列表 JOIN 查询（orders + widgets + transactions + customers）
 *   - GetOrderByID 单笔详情、cards 包 Refund / CancelSubscription 调 Stripe
 *   - LIMIT/OFFSET 分页、用户 CRUD、gorilla/websocket 实时踢出被删用户
 *
 * ⚠ 行号契约：simulators-8-admin.js 里的 codeHL(行号) 严格对应下面各段代码的物理行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.admin = {
    "sales-list": { lang: "go", code: `// ===== ① internal/models/models.go：给 Order 增加关联字段 =====
// Order 额外持有 Widget / Transaction / Customer，承接 JOIN 查询结果
type Order struct {
    ID            int         \`json:"id"\`
    WidgetID      int         \`json:"widget_id"\`
    TransactionID int         \`json:"transaction_id"\`
    CustomerID    int         \`json:"customer_id"\`
    StatusID      int         \`json:"status_id"\`
    Quantity      int         \`json:"quantity"\`
    Amount        int         \`json:"amount"\`
    Widget        Widget      \`json:"widget"\`      // 关联：卖的是哪个商品
    Transaction   Transaction \`json:"transaction"\` // 关联：对应哪笔交易
    Customer      Customer    \`json:"customer"\`    // 关联：买家是谁
}

// ===== ② GetAllOrders：left join 拼起 orders/widgets/transactions/customers =====
func (m *DBModel) GetAllOrders() ([]*Order, error) {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    var orders []*Order

    // 三个 left join 把 4 张表拼到一起；where 过滤掉订阅，只要一次性销售
    query := \`
        select
            o.id, o.widget_id, o.transaction_id, o.customer_id,
            o.status_id, o.quantity, o.amount, o.created_at, o.updated_at,
            w.id, w.name,
            t.id, t.amount, t.currency, t.last_four,
            t.expiry_month, t.expiry_year, t.payment_intent, t.bank_return_code,
            c.id, c.first_name, c.last_name, c.email
        from orders o
            left join widgets w on (o.widget_id = w.id)
            left join transactions t on (o.transaction_id = t.id)
            left join customers c on (o.customer_id = c.id)
        where w.is_recurring = 0
        order by o.created_at desc\`

    rows, err := m.DB.QueryContext(ctx, query)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    // 逐行 Scan 进临时 Order，再 append 进结果切片
    for rows.Next() {
        var o Order
        err = rows.Scan(
            &o.ID, &o.WidgetID, &o.TransactionID, &o.CustomerID,
            &o.StatusID, &o.Quantity, &o.Amount, &o.CreatedAt, &o.UpdatedAt,
            &o.Widget.ID, &o.Widget.Name,
            &o.Transaction.ID, &o.Transaction.Amount, &o.Transaction.Currency, &o.Transaction.LastFour,
            &o.Transaction.ExpiryMonth, &o.Transaction.ExpiryYear, &o.Transaction.PaymentIntent, &o.Transaction.BankReturnCode,
            &o.Customer.ID, &o.Customer.FirstName, &o.Customer.LastName, &o.Customer.Email,
        )
        if err != nil {
            return nil, err
        }
        orders = append(orders, &o)
    }
    return orders, nil
}

// ===== ③ cmd/api/handlers-api.go：AllSales 处理器返回 JSON =====
func (app *application) AllSales(w http.ResponseWriter, r *http.Request) {
    allSales, err := app.DB.GetAllOrders()
    if err != nil {
        app.badRequest(w, r, err)
        return
    }
    app.writeJSON(w, http.StatusOK, allSales)
}

// ===== ④ cmd/api/api-routes.go：注册受保护路由（仅管理员）=====
mux.Post("/api/admin/all-sales", app.AllSales)

// ===== ⑤ all-sales.page.gohtml：前端 fetch 调用并渲染 <table> =====
let token = localStorage.getItem("token")
let tbody = document.getElementById("sales-table").getElementsByTagName("tbody")[0]
const requestOptions = {
    method: "post",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
    },
}
fetch("{{.API}}/api/admin/all-sales", requestOptions)
    .then(response => response.json())
    .then(function (data) {
        data.forEach(function (i) {
            let newRow = tbody.insertRow()
            let newCell = newRow.insertCell()
            // 交易号做成链接，点开跳单笔详情
            newCell.innerHTML = '<a href="/admin/sales/' + i.id + '">Order ' + i.id + '</a>'
            newCell = newRow.insertCell()
            let item = document.createTextNode(i.customer.last_name + ", " + i.customer.first_name)
            newCell.appendChild(item)
            newCell = newRow.insertCell()
            newCell.appendChild(document.createTextNode(i.widget.name))
            newCell = newRow.insertCell()
            newCell.appendChild(document.createTextNode(i.transaction.amount))
        })
    })` },

    "sale-detail": { lang: "go", code: `// ===== ① cmd/api/api-routes.go：按 id 取单笔订单的路由 =====
mux.Post("/api/admin/get-sale/{id}", app.GetSale)

// ===== ② internal/models/models.go：GetOrderByID 只取一行 =====
func (m *DBModel) GetOrderByID(id int) (Order, error) {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    var o Order

    // 与列表查询同样的 JOIN，但把 where 换成按主键定位单笔
    query := \`
        select
            o.id, o.widget_id, o.transaction_id, o.customer_id,
            o.status_id, o.quantity, o.amount, o.created_at, o.updated_at,
            w.id, w.name,
            t.id, t.amount, t.currency, t.last_four,
            t.expiry_month, t.expiry_year, t.payment_intent, t.bank_return_code,
            c.id, c.first_name, c.last_name, c.email
        from orders o
            left join widgets w on (o.widget_id = w.id)
            left join transactions t on (o.transaction_id = t.id)
            left join customers c on (o.customer_id = c.id)
        where o.id = ?\`

    // 只查一行：用 QueryRowContext 直接 Scan，不需要 rows.Next 循环
    row := m.DB.QueryRowContext(ctx, query, id)
    err := row.Scan(
        &o.ID, &o.WidgetID, &o.TransactionID, &o.CustomerID,
        &o.StatusID, &o.Quantity, &o.Amount, &o.CreatedAt, &o.UpdatedAt,
        &o.Widget.ID, &o.Widget.Name,
        &o.Transaction.ID, &o.Transaction.Amount, &o.Transaction.Currency, &o.Transaction.LastFour,
        &o.Transaction.ExpiryMonth, &o.Transaction.ExpiryYear, &o.Transaction.PaymentIntent, &o.Transaction.BankReturnCode,
        &o.Customer.ID, &o.Customer.FirstName, &o.Customer.LastName, &o.Customer.Email,
    )
    if err != nil {
        return o, err
    }
    return o, nil
}

// ===== ③ cmd/api/handlers-api.go：GetSale 处理器 =====
func (app *application) GetSale(w http.ResponseWriter, r *http.Request) {
    // 用 chi 的 URLParam 从 URL 里取出 id 并转成 int
    id := chi.URLParam(r, "id")
    orderID, _ := strconv.Atoi(id)

    order, err := app.DB.GetOrderByID(orderID)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }
    app.writeJSON(w, http.StatusOK, order)
}

// ===== ④ cmd/web/handlers.go：ShowSale / ShowSubscription 复用同一模板 =====
// 用 stringMap 把标题、取消按钮地址作为数据传给同一个 sale 模板，避免复制整页
func (app *application) ShowSale(w http.ResponseWriter, r *http.Request) {
    stringMap := make(map[string]string)
    stringMap["title"] = "Sale"
    stringMap["cancel"] = "/admin/all-sales" // 一次性销售：返回销售列表
    app.renderTemplate(w, r, "sale", &templateData{StringMap: stringMap})
}

func (app *application) ShowSubscription(w http.ResponseWriter, r *http.Request) {
    stringMap := make(map[string]string)
    stringMap["title"] = "Subscription"
    stringMap["cancel"] = "/admin/all-subscriptions" // 订阅：返回订阅列表
    app.renderTemplate(w, r, "sale", &templateData{StringMap: stringMap})
}

// ===== ⑤ sale.page.gohtml：从 URL 取 id → fetch 单笔 → 回填页面 =====
let id = window.location.pathname.split("/").pop()  // 取 URL 末段当 id
fetch("{{.API}}/api/admin/get-sale/" + id, requestOptions)
    .then(response => response.json())
    .then(function (data) {
        if (data) {
            document.getElementById("order-no").innerHTML = data.id
            document.getElementById("customer").innerHTML =
                data.customer.first_name + " " + data.customer.last_name
            document.getElementById("product").innerHTML = data.widget.name
            document.getElementById("quantity").innerHTML = data.quantity
            // 金额以分存储，用 formatCurrency 换算成 $x.xx
            document.getElementById("amount").innerHTML = formatCurrency(data.transaction.amount)
        }
    })` },

    "refund": { lang: "go", code: `// ===== ① internal/cards/cards.go：给 cards 包加 Refund 方法 =====
// 调用 Stripe 退款，参数为支付意图 PaymentIntent 与退款金额（分）
func (c *Card) Refund(pi string, amount int) error {
    // 每次和 Stripe 打交道都要先设置私密密钥
    stripe.Key = c.Secret

    // Stripe 要求金额是 int64，先把传入的 int 转换好
    amountToRefund := int64(amount)

    // 组装退款参数：金额 + 要退的支付意图（都用地址）
    refundParams := &stripe.RefundParams{
        Amount:        &amountToRefund,
        PaymentIntent: &pi,
    }

    // 调 refund.New 发起退款；首个返回值（退款对象）这里用不到，忽略
    _, err := refund.New(refundParams)
    if err != nil {
        return err
    }
    return nil
}

// ===== ② cmd/api/handlers-api.go：RefundCharge 处理器 =====
func (app *application) RefundCharge(w http.ResponseWriter, r *http.Request) {
    // 前端会传来一段 JSON：订单 id、支付意图、金额、货币
    var chargeToRefund struct {
        ID            int    \`json:"id"\`
        PaymentIntent string \`json:"pi"\`
        Amount        int    \`json:"amount"\`
        Currency      string \`json:"currency"\`
    }

    err := app.readJSON(w, r, &chargeToRefund)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    // 用配置里的密钥初始化 cards 包
    card := cards.Card{
        Secret:   app.config.stripe.secret,
        Key:      app.config.stripe.key,
        Currency: chargeToRefund.Currency,
    }

    // 调上面的 Refund 方法真正退款
    err = card.Refund(chargeToRefund.PaymentIntent, chargeToRefund.Amount)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    // ③ 退款成功后把订单状态改为 refunded（状态 2）
    err = app.DB.UpdateOrderStatus(chargeToRefund.ID, 2)
    if err != nil {
        // 钱已退，但库没改成功，给一个有意义的提示
        app.badRequest(w, r, errors.New("the charge was refunded, but the database could not be updated"))
        return
    }

    var resp struct {
        Error   bool   \`json:"error"\`
        Message string \`json:"message"\`
    }
    resp.Error = false
    resp.Message = "Charge refunded"
    app.writeJSON(w, http.StatusOK, resp)
}

// ===== ④ internal/models/models.go：UpdateOrderStatus 改状态 =====
func (m *DBModel) UpdateOrderStatus(id, statusID int) error {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    stmt := \`update orders set status_id = ? where id = ?\`
    _, err := m.DB.ExecContext(ctx, stmt, statusID, id)
    if err != nil {
        return err
    }
    return nil
}

// ===== ⑤ cmd/api/api-routes.go：退款路由（受保护）=====
mux.Post("/api/admin/refund", app.RefundCharge)` },

    "cancel-subscription": { lang: "go", code: `// ===== ① internal/cards/cards.go：给 cards 包加 CancelSubscription 方法 =====
// 用保存下来的 subscription id 调 Stripe 取消订阅
func (c *Card) CancelSubscription(subID string) error {
    // 同样先设置私密密钥
    stripe.Key = c.Secret

    // 只设一个参数：本期结束后取消（不立即停，已付费用周期照常）
    params := &stripe.SubscriptionParams{
        CancelAtPeriodEnd: stripe.Bool(true),
    }

    // sub.Update 提交取消请求；首个返回值用不到，只关心错误
    _, err := sub.Update(subID, params)
    if err != nil {
        return err
    }
    return nil
}

// ===== ② cmd/api/handlers-api.go：CancelSubscription 处理器 =====
func (app *application) CancelSubscription(w http.ResponseWriter, r *http.Request) {
    // 前端传来的 JSON：订单 id、订阅标识（存在 pi 字段里）、货币
    var subToCancel struct {
        ID            int    \`json:"id"\`
        PaymentIntent string \`json:"pi"\`
        Currency      string \`json:"currency"\`
    }

    err := app.readJSON(w, r, &subToCancel)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    // 初始化 cards 包
    card := cards.Card{
        Secret:   app.config.stripe.secret,
        Key:      app.config.stripe.key,
        Currency: subToCancel.Currency,
    }

    // 调上面的方法取消订阅，订阅 id 存在 PaymentIntent 字段
    err = card.CancelSubscription(subToCancel.PaymentIntent)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    // ③ 取消成功后把订单状态改为 cancelled（状态 3）
    err = app.DB.UpdateOrderStatus(subToCancel.ID, 3)
    if err != nil {
        app.badRequest(w, r, errors.New("the subscription was cancelled, but the database could not be updated"))
        return
    }

    var resp struct {
        Error   bool   \`json:"error"\`
        Message string \`json:"message"\`
    }
    resp.Error = false
    resp.Message = "Subscription cancelled"
    app.writeJSON(w, http.StatusOK, resp)
}

// ===== ④ cmd/api/api-routes.go：取消订阅路由（受保护）=====
mux.Post("/api/admin/cancel-subscription", app.CancelSubscription)` },

    "pagination": { lang: "go", code: `// ===== ① internal/models/models.go：GetAllOrdersPaginated 用 LIMIT/OFFSET 分页 =====
// pageSize 每页条数，currentPage 当前页；返回 当前页数据 + 末页 + 总记录数
func (m *DBModel) GetAllOrdersPaginated(pageSize, currentPage int) ([]*Order, int, int, error) {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    // 偏移量 = (当前页 - 1) * 每页条数，算出从第几条开始取
    offset := (currentPage - 1) * pageSize

    var orders []*Order

    // 在原查询末尾追加 limit ? offset ?（中间不要逗号）
    query := \`
        select
            o.id, o.widget_id, o.transaction_id, o.customer_id,
            o.status_id, o.quantity, o.amount, o.created_at, o.updated_at,
            w.id, w.name,
            t.id, t.amount, t.currency, t.last_four,
            t.expiry_month, t.expiry_year, t.payment_intent, t.bank_return_code,
            c.id, c.first_name, c.last_name, c.email
        from orders o
            left join widgets w on (o.widget_id = w.id)
            left join transactions t on (o.transaction_id = t.id)
            left join customers c on (o.customer_id = c.id)
        where w.is_recurring = 0
        order by o.created_at desc
        limit ? offset ?\`

    rows, err := m.DB.QueryContext(ctx, query, pageSize, offset)
    if err != nil {
        return nil, 0, 0, err
    }
    defer rows.Close()

    for rows.Next() {
        var o Order
        err = rows.Scan(
            &o.ID, &o.WidgetID, &o.TransactionID, &o.CustomerID,
            &o.StatusID, &o.Quantity, &o.Amount, &o.CreatedAt, &o.UpdatedAt,
            &o.Widget.ID, &o.Widget.Name,
            &o.Transaction.ID, &o.Transaction.Amount, &o.Transaction.Currency, &o.Transaction.LastFour,
            &o.Transaction.ExpiryMonth, &o.Transaction.ExpiryYear, &o.Transaction.PaymentIntent, &o.Transaction.BankReturnCode,
            &o.Customer.ID, &o.Customer.FirstName, &o.Customer.LastName, &o.Customer.Email,
        )
        if err != nil {
            return nil, 0, 0, err
        }
        orders = append(orders, &o)
    }

    // 再单独查一次总记录数（count），前端据此算总页数
    query = \`
        select count(o.id)
        from orders o
            left join widgets w on (o.widget_id = w.id)
        where w.is_recurring = 0\`

    var totalRecords int
    countRow := m.DB.QueryRowContext(ctx, query)
    err = countRow.Scan(&totalRecords)
    if err != nil {
        return nil, 0, 0, err
    }

    // 末页 = 总记录数 / 每页条数
    lastPage := totalRecords / pageSize
    return orders, lastPage, totalRecords, nil
}

// ===== ② cmd/api/handlers-api.go：AllSales 改用分页数据 =====
func (app *application) AllSales(w http.ResponseWriter, r *http.Request) {
    // 前端传来想看第几页、每页多少条
    var payload struct {
        PageSize    int \`json:"page_size"\`
        CurrentPage int \`json:"page"\`
    }
    err := app.readJSON(w, r, &payload)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    allSales, lastPage, totalRecords, err := app.DB.GetAllOrdersPaginated(payload.PageSize, payload.CurrentPage)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    // 回写比"全部销售"更丰富的分页信息，供前端画翻页条
    var resp struct {
        CurrentPage  int             \`json:"current_page"\`
        PageSize     int             \`json:"page_size"\`
        LastPage     int             \`json:"last_page"\`
        TotalRecords int             \`json:"total_records"\`
        Orders       []*models.Order \`json:"orders"\`
    }
    resp.CurrentPage = payload.CurrentPage
    resp.PageSize = payload.PageSize
    resp.LastPage = lastPage
    resp.TotalRecords = totalRecords
    resp.Orders = allSales
    app.writeJSON(w, http.StatusOK, resp)
}` },

    "user-crud": { lang: "go", code: `// ===== ① internal/models/models.go：用户增删改查数据库函数 =====
// GetAllUsers 取全部用户（不取密码哈希）
func (m *DBModel) GetAllUsers() ([]*User, error) {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    var users []*User
    query := \`
        select id, last_name, first_name, email, created_at, updated_at
        from users
        order by last_name, first_name\`

    rows, err := m.DB.QueryContext(ctx, query)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    for rows.Next() {
        var u User
        err = rows.Scan(&u.ID, &u.LastName, &u.FirstName, &u.Email, &u.CreatedAt, &u.UpdatedAt)
        if err != nil {
            return nil, err
        }
        users = append(users, &u)
    }
    return users, nil
}

// GetOneUser 按 id 取单个用户
func (m *DBModel) GetOneUser(id int) (User, error) {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    var u User
    query := \`
        select id, last_name, first_name, email, created_at, updated_at
        from users
        where id = ?\`

    row := m.DB.QueryRowContext(ctx, query, id)
    err := row.Scan(&u.ID, &u.LastName, &u.FirstName, &u.Email, &u.CreatedAt, &u.UpdatedAt)
    if err != nil {
        return u, err
    }
    return u, nil
}

// EditUser 更新用户基本信息（不含密码）
func (m *DBModel) EditUser(u User) error {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    stmt := \`
        update users set
            first_name = ?, last_name = ?, email = ?, updated_at = ?
        where id = ?\`

    _, err := m.DB.ExecContext(ctx, stmt,
        u.FirstName, u.LastName, u.Email, time.Now(), u.ID)
    if err != nil {
        return err
    }
    return nil
}

// DeleteUser 删用户，同时清掉该用户残留的 token
func (m *DBModel) DeleteUser(id int) error {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    stmt := \`delete from users where id = ?\`
    _, err := m.DB.ExecContext(ctx, stmt, id)
    if err != nil {
        return err
    }

    // 没有外键级联，手动清理 tokens 表里被删用户的令牌
    stmt = \`delete from tokens where user_id = ?\`
    _, err = m.DB.ExecContext(ctx, stmt, id)
    if err != nil {
        return err
    }
    return nil
}

// ===== ② cmd/api/handlers-api.go：AllUsers / OneUser / EditUser / DeleteUser =====
func (app *application) AllUsers(w http.ResponseWriter, r *http.Request) {
    allUsers, err := app.DB.GetAllUsers()
    if err != nil {
        app.badRequest(w, r, err)
        return
    }
    app.writeJSON(w, http.StatusOK, allUsers)
}

func (app *application) OneUser(w http.ResponseWriter, r *http.Request) {
    id := chi.URLParam(r, "id")
    userID, _ := strconv.Atoi(id)

    user, err := app.DB.GetOneUser(userID)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }
    app.writeJSON(w, http.StatusOK, user)
}

// EditUser 一个处理器同时管"新增"和"编辑"：id>0 改，否则插
func (app *application) EditUser(w http.ResponseWriter, r *http.Request) {
    id := chi.URLParam(r, "id")
    userID, _ := strconv.Atoi(id)

    var user models.User
    err := app.readJSON(w, r, &user)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    if userID > 0 {
        // 编辑已有用户
        err = app.DB.EditUser(user)
        if err != nil {
            app.badRequest(w, r, err)
            return
        }
        // 若填了新密码，额外 bcrypt 加密并更新
        if user.Password != "" {
            newHash, err := bcrypt.GenerateFromPassword([]byte(user.Password), 12)
            if err != nil {
                app.badRequest(w, r, err)
                return
            }
            err = app.DB.UpdatePasswordForUser(user, string(newHash))
            if err != nil {
                app.badRequest(w, r, err)
                return
            }
        }
    } else {
        // 新增用户：先加密密码再 AddUser
        newHash, err := bcrypt.GenerateFromPassword([]byte(user.Password), 12)
        if err != nil {
            app.badRequest(w, r, err)
            return
        }
        err = app.DB.AddUser(user, string(newHash))
        if err != nil {
            app.badRequest(w, r, err)
            return
        }
    }

    var resp struct {
        Error   bool   \`json:"error"\`
        Message string \`json:"message"\`
    }
    resp.Error = false
    app.writeJSON(w, http.StatusOK, resp)
}

func (app *application) DeleteUser(w http.ResponseWriter, r *http.Request) {
    id := chi.URLParam(r, "id")
    userID, _ := strconv.Atoi(id)

    err := app.DB.DeleteUser(userID)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    var resp struct {
        Error   bool   \`json:"error"\`
        Message string \`json:"message"\`
    }
    resp.Error = false
    app.writeJSON(w, http.StatusOK, resp)
}

// ===== ③ cmd/api/api-routes.go：用户管理路由（受保护）=====
mux.Post("/api/admin/all-users", app.AllUsers)
mux.Post("/api/admin/all-users/{id}", app.OneUser)
mux.Post("/api/admin/all-users/edit/{id}", app.EditUser)
mux.Post("/api/admin/all-users/delete/{id}", app.DeleteUser)` },

    "websocket": { lang: "go", code: `// ===== ① cmd/web/ws-handlers.go：用 gorilla/websocket 搭建连接 =====
// 持有一条 WebSocket 连接
type WebSocketConnection struct {
    *websocket.Conn
}

// 服务端要推给浏览器的响应（删除用户时带上 user_id）
type WsJsonResponse struct {
    Action  string \`json:"action"\`
    Message string \`json:"message"\`
    UserID  int    \`json:"user_id"\`
}

// 浏览器发给服务端的载荷（本课主要用 action 与 user_id）
type WsPayload struct {
    Action string              \`json:"action"\`
    UserID int                 \`json:"user_id"\`
    Conn   WebSocketConnection \`json:"-"\`
}

// 把普通 HTTP 连接升级成 WebSocket 的升级器
var upgradeConnection = websocket.Upgrader{
    ReadBufferSize:  1024,
    WriteBufferSize: 1024,
    CheckOrigin:     func(r *http.Request) bool { return true },
}

// 连接池：记录所有已连接的客户端
var clients = make(map[WebSocketConnection]string)

// 通道：把浏览器发来的载荷送进后台处理
var wsChan = make(chan WsPayload)

// WsEndpoint 处理器：升级连接并登记进连接池
func (app *application) WsEndpoint(w http.ResponseWriter, r *http.Request) {
    ws, err := upgradeConnection.Upgrade(w, r, nil)
    if err != nil {
        app.errorLog.Println(err)
        return
    }
    app.infoLog.Println(fmt.Sprintf("Client connected from %s", r.RemoteAddr))

    // 连上后先回一条欢迎消息
    var response WsJsonResponse
    response.Message = "Connected to server"
    err = ws.WriteJSON(response)
    if err != nil {
        app.errorLog.Println(err)
    }

    // 登记连接，并起一个 goroutine 持续监听这条连接
    conn := WebSocketConnection{Conn: ws}
    clients[conn] = ""
    go app.ListenForWS(&conn)
}

// ===== ② ListenForWS：goroutine 里循环读取浏览器消息丢进通道 =====
func (app *application) ListenForWS(conn *WebSocketConnection) {
    // defer + recover 保证单条连接出错不拖垮整个程序
    defer func() {
        if r := recover(); r != nil {
            app.errorLog.Println("Error", fmt.Sprintf("%v", r))
        }
    }()

    var payload WsPayload
    for {
        err := conn.ReadJSON(&payload)
        if err != nil {
            // 没读到合法消息就忽略，继续等
        } else {
            payload.Conn = *conn
            wsChan <- payload
        }
    }
}

// ===== ③ ListenToWsChannel：从通道取消息，按 action 分发并广播 =====
func (app *application) ListenToWsChannel() {
    var response WsJsonResponse
    for {
        e := <-wsChan
        switch e.Action {
        case "deleteUser":
            // 告诉前端"登出"，并把要踢的 user_id 带回去
            response.Action = "logout"
            response.Message = "Your account has been deleted"
            response.UserID = e.UserID
            app.broadcastToAll(response)
        default:
        }
    }
}

// broadcastToAll：把响应推给连接池里每一个客户端
func (app *application) broadcastToAll(response WsJsonResponse) {
    for client := range clients {
        err := client.WriteJSON(response)
        if err != nil {
            // 写失败通常说明对端已断开：关闭并从池中移除
            app.errorLog.Printf("Websocket error on %s: %s", response.Action, err)
            _ = client.Close()
            delete(clients, client)
        }
    }
}

// ===== ④ main.go 启动后台 goroutine + routes.go 注册路由 =====
go app.ListenToWsChannel()  // main() 末尾，常驻后台
mux.Get("/ws", app.WsEndpoint)

// ===== ⑤ base.layout.gohtml：浏览器端连接并在收到 logout 时登出 =====
let socket = null
{{if eq .IsAuthenticated 1}}
document.addEventListener("DOMContentLoaded", function () {
    // 开发环境用 ws://，生产环境应为 wss://
    socket = new WebSocket("ws://localhost:4000/ws")

    socket.onopen = () => {
        console.log("Successfully connected to WebSockets")
    }

    // 收到服务端广播：解析后按 action 分发
    socket.onmessage = msg => {
        let data = JSON.parse(msg.data)
        switch (data.action) {
            case "logout":
                // 只有被删的就是"当前登录用户"时才登出
                if (data.user_id === {{.UserID}}) {
                    logout()  // 清 token、清过期时间并跳登录页
                }
                break
            default:
        }
    }
})
{{end}}

// one-user.page.gohtml：删除成功后，通过同一个 socket 发出删除事件
let jsonData = {
    action: "deleteUser",
    user_id: parseInt(id, 10),
}
socket.send(JSON.stringify(jsonData))` }
};
