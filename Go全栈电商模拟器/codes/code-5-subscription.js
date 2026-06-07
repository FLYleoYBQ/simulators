/**
 * 模块五 · 订阅与周期扣费 —— 参考代码
 *
 * 结构：window.CODE_DATA.subscription[知识点key] = { lang, code }
 * key 必须与 data.js 中 KNOWLEDGE_DATA.subscription.topics 的键一致。
 * 前端知识点（订阅 JavaScript）用 lang:"js" 写真实 JavaScript；
 * 后端 cards 包方法 / handler / 收据 handler 用 lang:"go"。
 * 内容均提炼自第 5 章字幕真实写法（05/002、005-006、008-009、010-011、012）。
 *
 * ⚠ 行号契约：simulators-5-subscription.js 里的 codeHL(行号) 严格对应下面各段代码的物理行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.subscription = {
    "stripe-plan": { lang: "go", code: `package main

import "time"

// 在 Stripe 后台 Dashboard 新建一个 Plan（Product + Price）：
//   名称 Bronze Widget Plan，标准定价，每月循环计费 $20 CAD。
// 保存后会得到一个 Price ID（形如 price_xxx），这就是订阅要用的 plan id。

// Widget 既能一次性售卖，也能作为订阅计划循环扣费
type Widget struct {
    ID          int       // 数据库主键
    Name        string    // 商品名，如 Bronze Plan
    Price       int       // 价格（单位：分），1000 = $10.00
    PlanID      string    // Stripe Price ID（price_...），订阅扣费用
    IsRecurring bool      // true=按周期扣费的订阅；false=一次性付款
    CreatedAt   time.Time
    UpdatedAt   time.Time
}

// 一次性付款 vs 订阅的核心区别：
//   一次性：创建 PaymentIntent，付一次款，状态走到 succeeded 即结束。
//   订阅　：创建 Customer → 订阅到 Plan，Stripe 之后每月自动开票扣费。
// 所以订阅必须把 widget.PlanID 存成后台那个 price_ 开头的 ID，
// 而不是 product_ 开头的 ID（课程里特意演示过这个坑）。` },

    "subscribe-js": { lang: "js", code: `// 引入 stripe.js 后，先声明 card 与 stripe，再用「可发布密钥」初始化
let card;
let stripe;
stripe = Stripe('{{index .StringMap "publishable_key"}}');

// 点击「订阅」按钮触发：先校验表单，再创建 PaymentMethod
function val() {
    const form = document.getElementById("charge_form");
    if (form.checkValidity() === false) {
        this.event.preventDefault();
        this.event.stopPropagation();
        form.classList.add("was-validated");
        return;
    }
    form.classList.add("was-validated");
    hidePayButton();

    // ① 用卡信息创建 PaymentMethod（订阅与一次性付款的关键不同点）
    stripe.createPaymentMethod({
        type: "card",
        card: card,
        billing_details: {
            email: document.getElementById("cardholder-email").value,
        },
    }).then(stripePaymentMethodHandler);
}

// ② 拿到 PaymentMethod 后，连同 plan 一起 POST 给后端发起订阅
function stripePaymentMethodHandler(result) {
    if (result.error) {
        showCardError(result.error.message);
    } else {
        // 组装发往后端的 JSON 负载
        let payload = {
            plan: '{{$widget.PlanID}}',
            payment_method: result.paymentMethod.id,
            email: document.getElementById("cardholder-email").value,
            last_four: result.paymentMethod.card.last4,
            card_brand: result.paymentMethod.card.brand,
            exp_month: result.paymentMethod.card.exp_month,
            exp_year: result.paymentMethod.card.exp_year,
            product_id: document.getElementById("product_id").value,
            first_name: document.getElementById("first-name").value,
            last_name: document.getElementById("last-name").value,
            amount: document.getElementById("amount").value,
        };

        const requestOptions = {
            method: "post",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        };

        // ③ 调后端「创建客户并订阅计划」接口
        fetch("{{.API}}/api/create-customer-and-subscribe-to-plan", requestOptions)
            .then(response => response.json())
            .then(function (data) {
                console.log(data);
                processing.classList.add("d-none");
                showCardSuccess();
                // ④ 把收据信息存进 session，再跳转到收据页
                sessionStorage.first_name = document.getElementById("first-name").value;
                sessionStorage.last_name = document.getElementById("last-name").value;
                sessionStorage.amount = "{{formatCurrency $widget.Price}}";
                sessionStorage.last_four = result.paymentMethod.card.last4;
                location.href = "/receipt/bronze";
            });
    }
}` },

    "create-subscribe": { lang: "go", code: `package cards

import (
    "github.com/stripe/stripe-go/v72"
    "github.com/stripe/stripe-go/v72/customer"
    "github.com/stripe/stripe-go/v72/sub"
)

// CreateCustomer 在 Stripe 后端创建一个客户（不是存进本地库）
func (c *Card) CreateCustomer(pm, email string) (*stripe.Customer, string, error) {
    stripe.Key = c.Secret
    customerParams := &stripe.CustomerParams{
        PaymentMethod: stripe.String(pm),
        Email:         stripe.String(email),
        InvoiceSettings: &stripe.CustomerInvoiceSettingsParams{
            DefaultPaymentMethod: stripe.String(pm),
        },
    }

    cust, err := customer.New(customerParams)
    if err != nil {
        msg := ""
        if stripeErr, ok := err.(*stripe.Error); ok {
            msg = cardErrorMessage(stripeErr.Code)
        }
        return nil, msg, err
    }
    return cust, "", nil
}

// SubscribeToPlan 把已创建的 Stripe 客户订阅到指定 Plan（按月循环扣费）
func (c *Card) SubscribeToPlan(cust *stripe.Customer, plan, email, lastFour, cardType string) (*stripe.Subscription, error) {
    stripeCustomerID := cust.ID
    items := []*stripe.SubscriptionItemsParams{
        {Plan: stripe.String(plan)},
    }

    params := &stripe.SubscriptionParams{
        Customer: stripe.String(stripeCustomerID),
        Items:    items,
    }
    // 附加元数据，便于日后对账
    params.AddMetadata("last_four", lastFour)
    params.AddMetadata("card_type", cardType)
    // 展开最新发票里的 PaymentIntent（订阅靠周期开票扣费）
    params.AddExpand("latest_invoice.payment_intent")

    subscription, err := sub.New(params)
    if err != nil {
        return nil, err
    }
    return subscription, nil
}` },

    "save-subscription": { lang: "go", code: `package main

import (
    "encoding/json"
    "net/http"
    "strconv"
    "time"

    "myapp/internal/cards"
    "myapp/internal/models"

    "github.com/stripe/stripe-go/v72"
)

// 后端 API：创建 Stripe 客户、订阅计划，再把交易/客户/订单存入本地库
func (app *application) CreateCustomerAndSubscribeToPlan(w http.ResponseWriter, r *http.Request) {
    var data stripePayload
    err := json.NewDecoder(r.Body).Decode(&data)
    if err != nil {
        app.errorLog.Println(err)
        return
    }

    card := cards.Card{
        Secret:   app.config.stripe.secret,
        Key:      app.config.stripe.key,
        Currency: data.Currency,
    }

    okay := true
    var subscription *stripe.Subscription
    txnMsg := "Transaction successful"

    // ① 创建 Stripe 客户
    stripeCustomer, msg, err := card.CreateCustomer(data.PaymentMethod, data.Email)
    if err != nil {
        app.errorLog.Println(err)
        okay = false
        txnMsg = msg
    }

    // ② 把客户订阅到计划，拿回完整 subscription（含订阅 ID）
    if okay {
        subscription, err = card.SubscribeToPlan(stripeCustomer, data.Plan, data.Email, data.LastFour, "")
        if err != nil {
            app.errorLog.Println(err)
            okay = false
            txnMsg = "Error subscribing customer"
        }
    }

    if okay {
        // ③ 存客户：本课假定每笔订阅都是新客户
        productID, _ := strconv.Atoi(data.ProductID)
        customerID, err := app.SaveCustomer(data.FirstName, data.LastName, data.Email)
        if err != nil {
            app.errorLog.Println(err)
            return
        }

        // ④ 存交易：金额/卡后四位/有效期；订阅没有即时银行返回码
        amount, _ := strconv.Atoi(data.Amount)
        txn := models.Transaction{
            Amount:              amount,
            Currency:            "cad",
            LastFour:            data.LastFour,
            ExpiryMonth:         data.ExpiryMonth,
            ExpiryYear:          data.ExpiryYear,
            TransactionStatusID: 2,
        }
        txnID, err := app.SaveTransaction(txn)
        if err != nil {
            app.errorLog.Println(err)
            return
        }

        // ⑤ 存订单：把 widget、交易、客户三者关联起来
        order := models.Order{
            WidgetID:      productID,
            TransactionID: txnID,
            CustomerID:    customerID,
            StatusID:      1,
            Quantity:      1,
            Amount:        amount,
            CreatedAt:     time.Now(),
            UpdatedAt:     time.Now(),
        }
        _, err = app.SaveOrder(order)
        if err != nil {
            app.errorLog.Println(err)
            return
        }
    }

    // ⑥ 把结果（含订阅 ID）回写前端
    resp := jsonResponse{
        OK:      okay,
        Message: txnMsg,
    }
    if subscription != nil {
        resp.ID = subscription.ID
    }
    out, _ := json.MarshalIndent(resp, "", "   ")
    w.Header().Set("Content-Type", "application/json")
    w.Write(out)
}` },

    "subscription-receipt": { lang: "go", code: `package main

import "net/http"

// 前端订阅成功后，用 sessionStorage 暂存收据信息再跳转：
//   sessionStorage.first_name = ...                // 名
//   sessionStorage.last_name  = ...                // 姓
//   sessionStorage.amount     = "{{formatCurrency $widget.Price}}"
//   sessionStorage.last_four  = result.paymentMethod.card.last4
//   location.href = "/receipt/bronze";             // 跳到收据页

// 在前端路由里注册收据页（仅展示页面，不再与后端交互）：
//   mux.Get("/receipt/bronze", app.BronzePlanReceipt)

// BronzePlanReceipt 渲染 Bronze Plan 专属收据页
func (app *application) BronzePlanReceipt(w http.ResponseWriter, r *http.Request) {
    // 收据数据全部来自浏览器 session，所以模板数据留空即可
    if err := app.renderTemplate(w, r, "receipt-plan", &templateData{}); err != nil {
        app.errorLog.Println(err)
    }
}

// 模板 receipt-plan.page.gohtml 用空 span 占位，由 JS 从 session 回填：
//   <span id="first_name"></span> <span id="last_name"></span>
//   <span id="amount"></span>     <span id="last_four"></span>
//
// 页面底部脚本读取 session 并在渲染后清空，避免数据残留：
//   if (sessionStorage.first_name) {
//       document.getElementById("first_name").innerHTML = sessionStorage.first_name;
//       document.getElementById("last_name").innerHTML  = sessionStorage.last_name;
//       document.getElementById("amount").innerHTML     = sessionStorage.amount;
//       document.getElementById("last_four").innerHTML  = sessionStorage.last_four;
//       sessionStorage.clear();
//   }` }
};
