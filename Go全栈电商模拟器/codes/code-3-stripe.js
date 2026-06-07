/**
 * 模块三 · Stripe 支付集成 —— 参考代码
 *
 * 结构：window.CODE_DATA.stripe[知识点key] = { lang, code }
 * key 必须与 data.js 中 KNOWLEDGE_DATA.stripe.topics 的键一致。
 * 前端知识点（stripe.js 集成、客户端校验）用 lang:"js" 写真实 JavaScript；
 * 后端 handler / 模板函数用 lang:"go"。内容均提炼自第 3、4 章字幕真实写法。
 *
 * ⚠ 行号契约：simulators-3-stripe.js 里的 codeHL(行号) 严格对应下面各段代码的物理行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.stripe = {
    "stripe-arch": { lang: "go", code: `package main

// Card 类型持有与 Stripe 通信所需的配置（位于 internal/cards 包）
type Card struct {
    Secret   string // 私密密钥 sk_...，只在后端使用，绝不下发前端
    Key      string // 可发布密钥 pk_...，给前端 stripe.js 使用
    Currency string // 结算货币，如 cad / usd
}

// config 在应用启动时从环境变量（Makefile 注入）读取密钥
type config struct {
    stripe struct {
        secret string // STRIPE_SECRET：sk_test_... 始终以 sk_ 开头
        key    string // STRIPE_KEY：pk_test_... 始终以 pk_ 开头
    }
}

// addDefaultData 把「可发布密钥」通过模板数据传给前端页面，
// 私密密钥永远留在后端，浏览器只拿得到 pk_ 公钥。
func (app *application) addDefaultData(td *templateData) *templateData {
    stringMap := make(map[string]string)
    stringMap["publishable_key"] = app.config.stripe.key
    td.StringMap = stringMap
    td.API = app.config.api // 后端 API 地址，也一并下发
    return td
}` },

    "stripe-js": { lang: "js", code: `// 模板底部先用 <script src="https://js.stripe.com/v3/"></script> 引入 stripe.js
let card;
let stripe;

// ① 用「可发布密钥」初始化 Stripe（密钥由后端模板注入，前端不碰私密密钥）
stripe = Stripe('{{index .StringMap "publishable_key"}}');

// ② 创建 Elements，并定义匹配 Bootstrap 的样式（用 Stripe 风格的 CSS）
(function () {
    const elements = stripe.elements();
    const style = {
        base: {
            fontSize: '16px',
            lineHeight: '24px'
        }
    };

    // ③ 创建安全卡号输入框，并挂载到表单里的占位 div
    card = elements.create('card', {
        style: style,
        hidePostalCode: true
    });
    card.mount('#card-element');

    // ④ 监听输入变化，实时显示 Stripe 返回的卡号校验错误
    card.addEventListener('change', function (event) {
        const displayError = document.getElementById('card-errors');
        if (event.error) {
            displayError.classList.remove('d-none');
            displayError.textContent = event.error.message;
        } else {
            displayError.classList.add('d-none');
            displayError.textContent = '';
        }
    });
})();` },

    "client-validation": { lang: "js", code: `// 提交前用到的几个 DOM 引用
const cardMessages = document.getElementById('card-messages');
const payButton = document.getElementById('pay-button');
const processing = document.getElementById('processing-payment');

// 点击「支付」后隐藏按钮、显示转圈，避免重复提交导致重复扣款
function hidePayButton() {
    payButton.classList.add('d-none');
    processing.classList.remove('d-none');
}

function showPayButtons() {
    payButton.classList.remove('d-none');
    processing.classList.add('d-none');
}

// 表单校验：用 Bootstrap 的 checkValidity 校验金额 / 姓名 / 邮箱
function val() {
    const form = document.getElementById('charge_form');

    if (form.checkValidity() === false) {
        this.event.preventDefault();
        this.event.stopPropagation();
        form.classList.add('was-validated');
        return; // 校验未通过：不再继续
    }
    form.classList.add('was-validated');

    // 校验通过：隐藏按钮并转圈，进入后续 PaymentIntent 流程
    hidePayButton();
    // ……接着调用后端创建 PaymentIntent（见下一知识点）
}` },

    "payment-intent": { lang: "go", code: `package main

import (
    "encoding/json"
    "net/http"
    "strconv"

    "github.com/stripe/stripe-go/v72"
    "github.com/stripe/stripe-go/v72/paymentintent"
)

// 前端 POST 过来的 JSON 负载
type stripePayload struct {
    Currency string \`json:"currency"\`
    Amount   string \`json:"amount"\`
}

// 后端统一返回的 JSON 结构
type jsonResponse struct {
    OK      bool   \`json:"ok"\`
    Message string \`json:"message,omitempty"\`
    Content string \`json:"content,omitempty"\`
}

// ① 后端 API：接收前端请求，向 Stripe 创建 PaymentIntent
func (app *application) GetPaymentIntent(w http.ResponseWriter, r *http.Request) {
    var payload stripePayload
    // ② 解码请求体到 payload（拿到金额与货币）
    err := json.NewDecoder(r.Body).Decode(&payload)
    if err != nil {
        app.errorLog.Println(err)
        return
    }

    // ③ 金额以字符串传来，转成整数（单位：分）
    amount, _ := strconv.Atoi(payload.Amount)

    card := Card{
        Secret:   app.config.stripe.secret,
        Key:      app.config.stripe.key,
        Currency: payload.Currency,
    }

    // ④ 调用 Stripe 创建 PaymentIntent，拿回带 client_secret 的对象
    pi, msg, err := card.Charge(payload.Currency, amount)
    if err != nil {
        j := jsonResponse{OK: false, Message: msg}
        out, _ := json.MarshalIndent(j, "", "   ")
        w.Header().Set("Content-Type", "application/json")
        w.Write(out)
        return
    }

    // ⑤ 成功：把整个 PaymentIntent 回写前端（含 client_secret）
    out, _ := json.MarshalIndent(pi, "", "   ")
    w.Header().Set("Content-Type", "application/json")
    w.Write(out)
}

// Charge 是 CreatePaymentIntent 的别名，语义更清晰
func (c *Card) Charge(currency string, amount int) (*stripe.PaymentIntent, string, error) {
    return c.CreatePaymentIntent(currency, amount)
}

// ⑥ 真正向 Stripe 下单：用私密密钥构造参数并创建 PaymentIntent
func (c *Card) CreatePaymentIntent(currency string, amount int) (*stripe.PaymentIntent, string, error) {
    stripe.Key = c.Secret
    params := &stripe.PaymentIntentParams{
        Amount:   stripe.Int64(int64(amount)),
        Currency: stripe.String(currency),
    }
    pi, err := paymentintent.New(params)
    if err != nil {
        return nil, "", err
    }
    return pi, "", nil
}` },

    "receipt": { lang: "go", code: `package main

import "net/http"

// 支付成功后：表单 POST 到 /payment-succeeded，渲染收据页
func (app *application) PaymentSucceeded(w http.ResponseWriter, r *http.Request) {
    // ① 先解析 POST 表单
    err := r.ParseForm()
    if err != nil {
        app.errorLog.Println(err)
        return
    }

    // ② 读取前端隐藏字段里回填的交易信息
    cardHolder := r.Form.Get("cardholder_name")
    email := r.Form.Get("email")
    paymentIntent := r.Form.Get("payment_intent")
    paymentMethod := r.Form.Get("payment_method")
    paymentAmount := r.Form.Get("payment_amount")
    paymentCurrency := r.Form.Get("payment_currency")

    // ③ 组装要传给收据模板的数据
    data := make(map[string]interface{})
    data["cardholder"] = cardHolder
    data["email"] = email
    data["pi"] = paymentIntent
    data["pm"] = paymentMethod
    data["pa"] = paymentAmount
    data["pc"] = paymentCurrency

    // ④ 渲染收据模板（卡后四位、金额、银行返回码等）
    err = app.renderTemplate(w, r, "succeeded", &templateData{
        Data: data,
    })
    if err != nil {
        app.errorLog.Println(err)
    }
}` },

    "format-currency": { lang: "go", code: `package main

import (
    "fmt"
    "html/template"
)

// ① 模板函数映射表：把自定义函数注册进去给模板调用
var functions = template.FuncMap{
    "formatCurrency": formatCurrency,
}

// ② formatCurrency 把「分」换算成带货币符号的金额字符串。
// Stripe 金额以分为单位（1000 = $10.00），用整数避免浮点误差。
func formatCurrency(n int) string {
    // 注意运算顺序：必须 float32(n) / float32(100)
    // 早期错写成 float32(n / 100) 会先做整数除法丢掉小数（第 28 课修正）
    f := float32(n) / float32(100)
    return fmt.Sprintf("$%.2f", f)
}

// 模板里这样调用：{{formatCurrency .Widget.Price}} → $10.00` }
};
