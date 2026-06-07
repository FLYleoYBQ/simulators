/**
 * 模块七 · 邮件与安全 —— 参考代码（Go）
 *
 * 结构：window.CODE_DATA.mailsec[知识点key] = { lang, code }
 * key 必须与 data.js 中 KNOWLEDGE_DATA.mailsec.topics 的键一致。
 * 内容均提炼自第 8 章字幕真实写法：
 *   - go-simple-mail + Mailtrap 发 HTML/纯文本邮件（08/002-003）
 *   - go-alone(urlsigner) 生成/校验签名链接（08/006-007）
 *   - 密码重置闭环：发签名邮件→渲染重置页→bcrypt 更新密码（08/008-010）
 *   - urlsigner.Expired 设 60 分钟过期（08/011）
 *   - encryption 包用 AES-CFB 对 email 加解密（08/012-013）
 *
 * ⚠ 行号契约：simulators-7-mailsec.js 里的 codeHL(行号) 严格对应下面各段代码的物理行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.mailsec = {
    "smtp-mail": { lang: "go", code: `// ===== cmd/api/mailer.go =====
package main

import (
    "bytes"
    "embed"
    "fmt"
    "html/template"
    "time"

    mail "github.com/xhit/go-simple-mail/v2" // 第三方发信包：比标准库更简单
)

//go:embed templates
var emailTemplateFS embed.FS // 把 templates 目录打包进二进制，发信时直接读取

// SendMail 渲染 HTML+纯文本两份模板，再通过 SMTP 服务器把邮件发出去
func (app *application) SendMail(from, to, subject, tmpl string, data interface{}) error {
    // ① 先渲染 HTML 版：拼出模板路径 templates/xxx.html.html
    templateToRender := fmt.Sprintf("templates/%s.html.html", tmpl)
    t, err := template.New("email-html").ParseFS(emailTemplateFS, templateToRender)
    if err != nil {
        app.errorLog.Println(err)
        return err
    }

    // ② 执行模板里的 body 块，把 data（含重置链接）填进去
    var tpl bytes.Buffer
    if err = t.ExecuteTemplate(&tpl, "body", data); err != nil {
        app.errorLog.Println(err)
        return err
    }
    formattedMessage := tpl.String() // HTML 版正文

    // ③ 同样的套路再渲染一份纯文本版 templates/xxx.plain.html
    templateToRender = fmt.Sprintf("templates/%s.plain.html", tmpl)
    t, err = template.New("email-plain").ParseFS(emailTemplateFS, templateToRender)
    if err != nil {
        app.errorLog.Println(err)
        return err
    }
    if err = t.ExecuteTemplate(&tpl, "body", data); err != nil {
        app.errorLog.Println(err)
        return err
    }
    plainMessage := tpl.String() // 纯文本版正文

    // ④ 配置 Mailtrap 的 SMTP 服务器：主机/端口/账号/密码/加密方式
    server := mail.NewSMTPClient()
    server.Host = "smtp.mailtrap.io"
    server.Port = 2525
    server.Username = "your-mailtrap-username"
    server.Password = "your-mailtrap-password"
    server.Encryption = mail.EncryptionTLS
    server.KeepAlive = false
    server.ConnectTimeout = 10 * time.Second
    server.SendTimeout = 10 * time.Second

    // ⑤ Connect 才真正向 SMTP 服务器建立连接
    smtpClient, err := server.Connect()
    if err != nil {
        app.errorLog.Println(err)
        return err
    }

    // ⑥ 组装邮件：发件人/收件人/主题，并挂上 HTML 正文与纯文本备选
    email := mail.NewMSG()
    email.SetFrom(from).AddTo(to).SetSubject(subject)
    email.SetBody(mail.TextHTML, formattedMessage)
    email.AddAlternative(mail.TextPlain, plainMessage)

    // ⑦ Send 把这封邮件交给 SMTP 服务器（开发期被 Mailtrap 截留）
    if err = email.Send(smtpClient); err != nil {
        app.errorLog.Println(err)
        return err
    }

    app.infoLog.Println("邮件已发送！")
    return nil
}` },

    "url-signer": { lang: "go", code: `// ===== internal/urlsigner/signer.go =====
package urlsigner

import (
    "fmt"
    "strings"
    "time"

    goalone "github.com/bwmarrin/go-alone" // 危险，别一个人去：签名/校验工具
)

// Signer 持有一把密钥（必须是 []byte），用它给 URL 签名
type Signer struct {
    Secret []byte
}

// GenerateTokenFromString 接收一个 URL，返回带签名的 URL（末尾追加 &hash=...）
func (s *Signer) GenerateTokenFromString(data string) string {
    var urlToSign string

    // ① 用密钥与时间戳模式创建签名器（带时间戳才能后续判过期）
    crypt := goalone.New(s.Secret, goalone.Timestamp)

    // ② URL 里已带 ? 参数时用 & 拼 hash，否则用 ? 拼 hash
    if strings.Contains(data, "?") {
        urlToSign = fmt.Sprintf("%s&hash=", data)
    } else {
        urlToSign = fmt.Sprintf("%s?hash=", data)
    }

    // ③ Sign 对 URL 做签名，返回原串+签名字节
    tokenBytes := crypt.Sign([]byte(urlToSign))
    token := string(tokenBytes)

    return token // 完整签名 URL，篡改任意一个字符都会校验失败
}

// VerifyToken 校验签名是否合法（URL 有没有被篡改过）
func (s *Signer) VerifyToken(token string) bool {
    crypt := goalone.New(s.Secret, goalone.Timestamp)

    // ④ Unsign 用同一把密钥还原并校验签名，失败返回 error
    _, err := crypt.Unsign([]byte(token))
    if err != nil {
        fmt.Println(err)
        return false // 被篡改 → 校验不通过
    }
    return true // 签名一致 → 合法链接
}

// Expired 判断链接是否已过期（minutesUntilExpire 分钟内有效）
func (s *Signer) Expired(token string, minutesUntilExpire int) bool {
    crypt := goalone.New(s.Secret, goalone.Timestamp)

    // ⑤ Parse 从签名里取出生成时的时间戳
    ts := crypt.Parse([]byte(token))

    // ⑥ 距生成时刻已超过 N 分钟 → 返回 true（已过期）
    return time.Since(ts.Timestamp) > time.Duration(minutesUntilExpire)*time.Minute
}` },

    "password-reset": { lang: "go", code: `// ===== cmd/api/handlers-api.go（后端：发信 + 重置）=====

// SendPasswordResetEmail 收到“忘记密码”请求：校验邮箱→生成签名链接→发邮件
func (app *application) SendPasswordResetEmail(w http.ResponseWriter, r *http.Request) {
    // ① 读取前端 POST 的 JSON（只有一个 email 字段）
    var payload struct {
        Email string \`json:"email"\`
    }
    if err := app.readJSON(w, r, &payload); err != nil {
        app.badRequest(w, r, err)
        return
    }

    // ② 先确认这个邮箱真实存在，否则回错（避免给陌生地址发信）
    _, err := app.DB.GetUserByEmail(payload.Email)
    if err != nil {
        var resp struct {
            Error   bool   \`json:"error"\`
            Message string \`json:"message"\`
        }
        resp.Error = true
        resp.Message = "系统中没有匹配的邮箱"
        app.writeJSON(w, http.StatusAccepted, resp)
        return
    }

    // ③ 拼出指向前端重置页的链接：/reset-password?email=...
    link := fmt.Sprintf("%s/reset-password?email=%s", app.config.frontend, payload.Email)

    // ④ 用密钥给链接签名，得到防篡改的 signedLink
    sign := urlsigner.Signer{Secret: []byte(app.config.secretkey)}
    signedLink := sign.GenerateTokenFromString(link)

    // ⑤ 把签名链接塞进模板数据，调用 SendMail 发出去
    var data struct{ Link string }
    data.Link = signedLink
    if err := app.SendMail("info@widgets.com", payload.Email, "密码重置请求", "password-reset", data); err != nil {
        app.errorLog.Println(err)
        app.badRequest(w, r, err)
        return
    }

    var resp struct {
        Error   bool   \`json:"error"\`
        Message string \`json:"message"\`
    }
    resp.Error = false
    resp.Message = "已发送密码重置邮件"
    app.writeJSON(w, http.StatusCreated, resp)
}

// ResetPassword 收到新密码：查用户→bcrypt 生成哈希→更新数据库
func (app *application) ResetPassword(w http.ResponseWriter, r *http.Request) {
    // ⑥ 读取 JSON：邮箱 + 新密码
    var payload struct {
        Email    string \`json:"email"\`
        Password string \`json:"password"\`
    }
    if err := app.readJSON(w, r, &payload); err != nil {
        app.badRequest(w, r, err)
        return
    }

    // ⑦ 按邮箱取出用户，拿到 user.ID
    user, err := app.DB.GetUserByEmail(payload.Email)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    // ⑧ 用 bcrypt 把新明文密码哈希化（cost=12），库里只存哈希
    newHash, err := bcrypt.GenerateFromPassword([]byte(payload.Password), 12)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    // ⑨ 写库：更新该用户的密码哈希
    if err := app.DB.UpdatePasswordForUser(user, string(newHash)); err != nil {
        app.badRequest(w, r, err)
        return
    }

    var resp struct {
        Error   bool   \`json:"error"\`
        Message string \`json:"message"\`
    }
    resp.Error = false
    resp.Message = "密码已修改"
    app.writeJSON(w, http.StatusCreated, resp)
}

// ===== internal/models/models.go（更新密码的 SQL）=====
func (m *DBModel) UpdatePasswordForUser(u User, hash string) error {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    // ⑩ 用 ID 定位用户，把 password 列更新为新的哈希
    stmt := \`update users set password = ? where id = ?\`
    _, err := m.DB.ExecContext(ctx, stmt, hash, u.ID)
    if err != nil {
        return err
    }
    return nil
}` },

    "reset-expiry": { lang: "go", code: `// ===== cmd/web/handlers.go（前端：展示重置页前的三道关卡）=====

// ShowResetPassword 用户点开邮件链接进到这里：先验签 → 再验过期 → 才渲染表单
func (app *application) ShowResetPassword(w http.ResponseWriter, r *http.Request) {
    // ① 取出当前访问的完整 URL（含 ?email=...&hash=... 查询参数）
    theURL := r.RequestURI

    // ② 拼成与签名时一致的待校验 URL：前端地址 + 路径
    testURL := fmt.Sprintf("%s%s", app.config.frontend, theURL)

    // ③ 用同一把密钥构造签名器（密钥必须前后端一致）
    signer := urlsigner.Signer{Secret: []byte(app.config.secretkey)}

    // ④ 第一关：验签。任意字符被篡改都会返回 false
    valid := signer.VerifyToken(testURL)
    if !valid {
        app.errorLog.Println("无效 URL —— 检测到篡改")
        return // 篡改 → 直接拒绝
    }

    // ⑤ 第二关：验过期。Expired 第二参 60 = 链接只在 60 分钟内有效
    expired := signer.Expired(testURL, 60)
    if expired {
        app.errorLog.Println("链接已过期")
        return // 超过 60 分钟 → 拒绝
    }

    // ⑥ 两关都过，把邮箱从查询参数取出，准备交给模板
    encryptor := encryption.Encryption{Key: []byte(app.config.secretkey)}
    email := r.URL.Query().Get("email")
    encryptedEmail, err := encryptor.Encrypt(email)
    if err != nil {
        app.errorLog.Println("加密失败")
        return
    }

    // ⑦ 渲染重置表单页，表单里藏的是“加密后的邮箱”而非明文
    data := make(map[string]interface{})
    data["email"] = encryptedEmail
    if err := app.renderTemplate(w, r, "reset-password", &templateData{Data: data}); err != nil {
        app.errorLog.Println(err)
    }
}` },

    "encryption": { lang: "go", code: `// ===== internal/encryption/encryption.go（AES-CFB 对称加解密）=====
package encryption

import (
    "crypto/aes"
    "crypto/cipher"
    "crypto/rand"
    "encoding/base64"
    "fmt"
    "io"
)

// Encryption 持有一把密钥；AES 要求 Key 必须正好 32 字节（256 位）
type Encryption struct {
    Key []byte
}

// Encrypt 把明文 text 加密成可放进网页的 base64 字符串
func (e *Encryption) Encrypt(text string) (string, error) {
    // ① 明文转成字节切片
    plainText := []byte(text)

    // ② 用 32 字节密钥创建 AES 加密块
    block, err := aes.NewCipher(e.Key)
    if err != nil {
        return "", err
    }

    // ③ 申请密文缓冲：前 BlockSize 字节留给 IV，其后才是密文
    cipherText := make([]byte, aes.BlockSize+len(plainText))

    // ④ 用安全随机数填充 IV（初始化向量），保证每次密文都不同
    iv := cipherText[:aes.BlockSize]
    if _, err = io.ReadFull(rand.Reader, iv); err != nil {
        return "", err
    }

    // ⑤ CFB 流加密：XOR 把明文异或进 IV 之后的区段
    stream := cipher.NewCFBEncrypter(block, iv)
    stream.XORKeyStream(cipherText[aes.BlockSize:], plainText)

    // ⑥ 转 base64（URL 安全），这样才能安全嵌进网页
    return base64.URLEncoding.EncodeToString(cipherText), nil
}

// Decrypt 把 base64 密文还原回明文
func (e *Encryption) Decrypt(cryptoText string) (string, error) {
    // ⑦ 先把 base64 解回原始密文字节
    cipherText, _ := base64.URLEncoding.DecodeString(cryptoText)

    // ⑧ 用同一把密钥创建 AES 块
    block, err := aes.NewCipher(e.Key)
    if err != nil {
        return "", err
    }

    // ⑨ 长度小于一个块说明数据不合法，无法解密
    if len(cipherText) < aes.BlockSize {
        return "", err
    }

    // ⑩ 取回头部 IV，再切出真正的密文区段
    iv := cipherText[:aes.BlockSize]
    cipherText = cipherText[aes.BlockSize:]

    // ⑪ CFB 流解密：用同样的 IV 把密文异或回明文
    stream := cipher.NewCFBDecrypter(block, iv)
    stream.XORKeyStream(cipherText, cipherText)

    return fmt.Sprintf("%s", cipherText), nil
}` }
};
