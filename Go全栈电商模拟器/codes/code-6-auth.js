/**
 * 模块六 · 认证与授权 —— 参考代码
 *
 * 结构：window.CODE_DATA.auth[知识点key] = { lang, code }
 * key 必须与 data.js 中 KNOWLEDGE_DATA.auth.topics 的键一致。
 * 内容均提炼自第 6-7 章字幕真实写法：登录页 fetch /authenticate、
 * readJSON/writeJSON/badRequest/invalidCredentials helper、bcrypt 校验、
 * GenerateToken（随机字节+base32+sha256）、InsertToken 存库 + localStorage 存明文、
 * Auth 中间件从 Authorization Bearer 取 token 校验、前端会话中间件 + 登出、scs 会话存库。
 *
 * ⚠ 行号契约：simulators-6-auth.js 里的 codeHL(行号) 严格对应下面各段代码的物理行。
 */
window.CODE_DATA = window.CODE_DATA || {};
window.CODE_DATA.auth = {
    "login-flow": { lang: "js", code: `// ===== templates/login.page.gohtml 内嵌的 <script> =====
// 登录页表单提交时调用的 val() —— 校验后把邮箱密码以 JSON POST 到后端
let loginMessages = document.getElementById("login-messages");

function showError(msg) {           // 顶部红色提示
    loginMessages.classList.add("alert-danger");
    loginMessages.innerText = msg;
}
function showSuccess(msg) {         // 顶部绿色提示
    loginMessages.classList.add("alert-success");
    loginMessages.innerText = msg;
}

function val() {
    let form = document.getElementById("login-form");
    // ① 先做 HTML5 表单校验，未通过则标红并阻止提交
    if (form.checkValidity() === false) {
        this.event.preventDefault();
        this.event.stopPropagation();
        form.classList.add("was-validated");
        return;
    }
    form.classList.add("was-validated");

    // ② 组装请求体：邮箱 + 密码
    let payload = {
        email: document.getElementById("email").value,
        password: document.getElementById("password").value,
    };
    const requestOptions = {
        method: "post",
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    };

    // ③ POST 到后端认证接口
    fetch("{{.API}}/api/authenticate", requestOptions)
        .then((response) => response.json())
        .then((data) => {
            console.log(data);
            if (data.error === false) {
                // ④ 认证成功：把 token 明文与过期时间存进 localStorage
                localStorage.setItem("token", data.authentication_token.token);
                localStorage.setItem("token_expiry", data.authentication_token.expiry);
                showSuccess("登录成功！");
            } else {
                // ⑤ 认证失败：显示后端返回的错误信息
                showError(data.message);
            }
        });
}` },

    "write-json": { lang: "go", code: `// ===== cmd/api/helpers.go =====
package main

import (
    "encoding/json"
    "errors"
    "io"
    "net/http"
)

// readJSON 把请求体解码进 data（任意指针），统一各 handler 的读取逻辑
func (app *application) readJSON(w http.ResponseWriter, r *http.Request, data interface{}) error {
    // ① 限制请求体最大 1MB，防止恶意超大请求体
    maxBytes := 1048576
    r.Body = http.MaxBytesReader(w, r.Body, int64(maxBytes))

    // ② 创建解码器并解码到 data
    dec := json.NewDecoder(r.Body)
    err := dec.Decode(data)
    if err != nil {
        return err
    }

    // ③ 再解码一次，确保请求体里只有一个 JSON 值
    err = dec.Decode(&struct{}{})
    if err != io.EOF {
        return errors.New("body must only have a single JSON value")
    }
    return nil
}

// writeJSON 把任意 data 以 JSON 写出，可选地附带额外响应头
func (app *application) writeJSON(w http.ResponseWriter, status int, data interface{}, headers ...http.Header) error {
    // ④ MarshalIndent 生成带缩进的 JSON（生产环境可用 Marshal）
    out, err := json.MarshalIndent(data, "", "\\t")
    if err != nil {
        return err
    }

    // ⑤ 若传入了可选 headers，则逐个写入响应头
    if len(headers) > 0 {
        for key, value := range headers[0] {
            w.Header()[key] = value
        }
    }

    // ⑥ 设置 Content-Type、写状态码、写出 JSON
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(status)
    w.Write(out)
    return nil
}

// badRequest 把一条错误信息以 400 + JSON 返回给前端
func (app *application) badRequest(w http.ResponseWriter, r *http.Request, err error) error {
    var payload struct {
        Error   bool   \`json:"error"\`
        Message string \`json:"message"\`
    }
    payload.Error = true
    payload.Message = err.Error()
    return app.writeJSON(w, http.StatusBadRequest, payload)
}

// invalidCredentials 统一返回「无效凭证」（401），不泄露具体原因
func (app *application) invalidCredentials(w http.ResponseWriter) error {
    var payload struct {
        Error   bool   \`json:"error"\`
        Message string \`json:"message"\`
    }
    payload.Error = true
    payload.Message = "invalid authentication credentials"
    return app.writeJSON(w, http.StatusUnauthorized, payload)
}` },

    "password-match": { lang: "go", code: `// ===== cmd/api/helpers.go =====
package main

import (
    "errors"

    "golang.org/x/crypto/bcrypt"
)

// passwordMatches 比对库里的哈希与用户表单输入的明文密码
// hash：从 users 表查出的密码哈希；password：用户在表单输入的明文
func (app *application) passwordMatches(hash, password string) (bool, error) {
    // ① bcrypt 内部用同样的盐对明文重新哈希，再与已存哈希比对
    err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
    if err != nil {
        // ② 用 switch 区分错误类型
        switch {
        // ③ 密码不匹配：这是正常的「密码错」，返回 false 但不算系统错误
        case errors.Is(err, bcrypt.ErrMismatchedHashAndPassword):
            return false, nil
        // ④ 其它错误（哈希损坏等）：返回 false 并把错误抛出
        default:
            return false, err
        }
    }
    // ⑤ 没有错误 → 密码匹配成功
    return true, nil
}

// ===== cmd/api/handlers-api.go：CreateAuthToken 中调用上面的 helper =====
func (app *application) CreateAuthToken(w http.ResponseWriter, r *http.Request) {
    var userInput struct {
        Email    string \`json:"email"\`
        Password string \`json:"password"\`
    }

    // ⑥ 读入邮箱/密码
    err := app.readJSON(w, r, &userInput)
    if err != nil {
        app.badRequest(w, r, err)
        return
    }

    // ⑦ 按邮箱查用户；查不到就回「无效凭证」（不暴露是邮箱错还是密码错）
    user, err := app.DB.GetUserByEmail(userInput.Email)
    if err != nil {
        app.invalidCredentials(w)
        return
    }

    // ⑧ 校验密码
    validPassword, err := app.passwordMatches(user.Password, userInput.Password)
    if err != nil {
        app.invalidCredentials(w)
        return
    }
    // ⑨ 密码不匹配同样回「无效凭证」
    if !validPassword {
        app.invalidCredentials(w)
        return
    }
    // ⑩ 走到这里说明邮箱、密码都正确，下一步可生成 token
}` },

    "token": { lang: "go", code: `// ===== internal/models/tokens.go =====
package models

import (
    "crypto/rand"
    "crypto/sha256"
    "encoding/base32"
    "time"
)

// ScopeAuthentication 标识 token 的用途（API 常按 scope 区分不同权限）
const ScopeAuthentication = "authentication"

// Token 是认证 token 的类型：明文回给前端，哈希存数据库
type Token struct {
    PlainText string    \`json:"token"\`  // 明文 token（回给前端）
    UserID    int64     \`json:"-"\`       // 关联用户 ID（不回前端）
    Hash      []byte    \`json:"-"\`       // 明文的 sha256 哈希（存库，不回前端）
    Expiry    time.Time \`json:"expiry"\`  // 过期时间（回给前端）
    Scope     string    \`json:"-"\`       // 用途（不回前端）
}

// GenerateToken 生成一个存活 ttl 时长、指定 scope 的 token
func GenerateToken(userID int, ttl time.Duration, scope string) (*Token, error) {
    // ① 先填好已知字段：用户 ID、过期时间、scope
    token := &Token{
        UserID: int64(userID),
        Expiry: time.Now().Add(ttl),
        Scope:  scope,
    }

    // ② 用 crypto/rand 生成 16 个随机字节（不可用 math/rand，不够安全）
    randomBytes := make([]byte, 16)
    _, err := rand.Read(randomBytes)
    if err != nil {
        return nil, err
    }

    // ③ 随机字节编码成无填充的 base32 字符串，作为明文 token
    token.PlainText = base32.StdEncoding.WithPadding(base32.NoPadding).EncodeToString(randomBytes)

    // ④ 对明文取 sha256，得到要存进数据库的哈希
    hash := sha256.Sum256([]byte(token.PlainText))
    token.Hash = hash[:]

    return token, nil
}

// ===== cmd/api/handlers-api.go：密码校验通过后生成并回写 token =====
func (app *application) issueToken(w http.ResponseWriter, user models.User, email string) {
    // ⑤ 生成存活 24 小时的认证 token
    token, err := models.GenerateToken(user.ID, 24*time.Hour, models.ScopeAuthentication)
    if err != nil {
        app.badRequest(w, nil, err)
        return
    }

    // ⑥ 组装响应：error / message / authentication_token 一起回前端
    var payload struct {
        Error   bool          \`json:"error"\`
        Message string        \`json:"message"\`
        Token   *models.Token \`json:"authentication_token"\`
    }
    payload.Error = false
    payload.Message = fmt.Sprintf("token for %s created", email)
    payload.Token = token

    _ = app.writeJSON(w, http.StatusOK, payload)
}` },

    "token-store": { lang: "go", code: `// ===== internal/models/tokens.go：把 token 哈希存进数据库 =====
package models

import (
    "context"
    "time"
)

// InsertToken 先删掉该用户旧 token，再插入新 token（保证一人一 token）
func (m *DBModel) InsertToken(t *Token, u User) error {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    // ① 先删除该用户已有的 token（不需要保留历史）
    delStmt := \`delete from tokens where user_id = ?\`
    _, err := m.DB.ExecContext(ctx, delStmt, u.ID)
    if err != nil {
        return err
    }

    // ② 插入新 token：存的是哈希 token_hash，不是明文
    stmt := \`
        insert into tokens
            (user_id, name, email, token_hash, created_at, updated_at)
        values (?, ?, ?, ?, ?, ?)\`
    _, err = m.DB.ExecContext(ctx, stmt,
        u.ID,
        u.LastName,
        u.Email,
        t.Hash,        // ③ 只存哈希，明文绝不入库
        time.Now(),
        time.Now(),
    )
    if err != nil {
        return err
    }
    return nil
}

// ===== 前端 login.page：认证成功后把「明文」存进 localStorage =====
// （对应 login-flow 里的成功分支，这里单独聚焦存储动作）
//
//   if (data.error === false) {
//       // ④ 明文 token 存浏览器 localStorage，供后续请求携带
//       localStorage.setItem("token", data.authentication_token.token);
//       // ⑤ 过期时间一并存，前端可据此判断登录态
//       localStorage.setItem("token_expiry", data.authentication_token.expiry);
//   }
//
// 分工小结：
//   后端库里存「哈希」→ 用于校验来访 token 真伪；
//   前端 localStorage 存「明文」→ 每次请求放进 Authorization: Bearer <明文>。` },

    "middleware": { lang: "go", code: `// ===== cmd/api/api-handlers.go：从 Authorization 头取出并校验 token =====
package main

import (
    "errors"
    "net/http"
    "strings"
)

// authenticateToken 从请求头取出 bearer token，校验后返回对应用户
func (app *application) authenticateToken(r *http.Request) (*models.User, error) {
    // ① 取 Authorization 头：格式应为 "Bearer <token>"
    authorizationHeader := r.Header.Get("Authorization")
    if authorizationHeader == "" {
        return nil, errors.New("no authorization header received")
    }

    // ② 按空格拆成两段，必须是 2 段且第一段是 Bearer
    headerParts := strings.Split(authorizationHeader, " ")
    if len(headerParts) != 2 || headerParts[0] != "Bearer" {
        return nil, errors.New("no authorization header received")
    }

    // ③ 第二段就是明文 token，长度必须正好 26
    token := headerParts[1]
    if len(token) != 26 {
        return nil, errors.New("authentication token wrong size")
    }

    // ④ 拿明文去数据库查对应用户（库里按哈希匹配）
    user, err := app.DB.GetUserForToken(token)
    if err != nil {
        return nil, errors.New("no matching user found")
    }
    return user, nil
}

// ===== cmd/api/middleware.go：保护路由的中间件 =====
// auth 中间件：只放行携带有效 token 的请求
func (app *application) auth(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        // ⑤ 校验 token；失败直接回「无效凭证」并中断
        _, err := app.authenticateToken(r)
        if err != nil {
            app.invalidCredentials(w)
            return
        }
        // ⑥ 校验通过，放行到下一个 handler
        next.ServeHTTP(w, r)
    })
}

// ===== cmd/api/api-routes.go：用 mux.Route 把 /api/admin 分组保护 =====
func (app *application) routes() http.Handler {
    mux := chi.NewRouter()
    // ⑦ 这一组路由前缀 /api/admin，统一套上 auth 中间件
    mux.Route("/api/admin", func(mux chi.Router) {
        mux.Use(app.auth)
        // ⑧ 组内的路由都被保护，无有效 token 一律 401
        mux.Get("/test", func(w http.ResponseWriter, r *http.Request) {
            w.Write([]byte("got in"))
        })
    })
    return mux
}` },

    "frontend-auth": { lang: "go", code: `// ===== cmd/web/middleware.go：前端（多页应用）的认证中间件 =====
package main

import "net/http"

// Auth 中间件：检查 session 里是否存在 userID，没有就跳登录页
func (app *application) Auth(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        // ① session 里没有 userID → 未登录，重定向到 /login
        if !app.Session.Exists(r.Context(), "userID") {
            http.Redirect(w, r, "/login", http.StatusTemporaryRedirect)
            return
        }
        // ② 已登录，放行
        next.ServeHTTP(w, r)
    })
}

// ===== cmd/web/routes.go：用中间件保护 /admin 下的页面 =====
func (app *application) routes() http.Handler {
    mux := chi.NewRouter()
    // ③ /admin 分组套上 Auth 中间件
    mux.Route("/admin", func(mux chi.Router) {
        mux.Use(app.Auth)
        mux.Get("/virtual-terminal", app.VirtualTerminal)
    })
    return mux
}

// ===== cmd/web/handlers.go：登录成功把 userID 放进 session =====
func (app *application) PostLoginPage(w http.ResponseWriter, r *http.Request) {
    // ④ 登录/登出时都先 RenewToken，防 session 固定攻击
    _ = app.Session.RenewToken(r.Context())
    _ = r.ParseForm()
    email := r.Form.Get("email")
    password := r.Form.Get("password")

    // ⑤ 比对邮箱/密码，拿到用户 ID
    id, err := app.DB.Authenticate(email, password)
    if err != nil {
        http.Redirect(w, r, "/login", http.StatusSeeOther)
        return
    }
    // ⑥ 把 userID 放进 session，中间件据此判断登录态
    app.Session.Put(r.Context(), "userID", id)
    http.Redirect(w, r, "/", http.StatusSeeOther)
}

// Logout 销毁会话并续签 token，再回登录页
func (app *application) Logout(w http.ResponseWriter, r *http.Request) {
    // ⑦ Destroy 清空整个 session，RenewToken 换新 session id
    _ = app.Session.Destroy(r.Context())
    _ = app.Session.RenewToken(r.Context())
    http.Redirect(w, r, "/login", http.StatusSeeOther)
}

// ===== templates/base.layout.gohtml：登出链接的 JS（清 localStorage）=====
//   function logout() {
//       // ⑧ 清掉浏览器里的明文 token 与过期时间
//       localStorage.removeItem("token");
//       localStorage.removeItem("token_expiry");
//       // ⑨ 再跳到后端 /logout 路由销毁会话
//       location.href = "/logout";
//   }` },

    "session": { lang: "go", code: `// ===== cmd/web/main.go：用 scs 会话管理器把 session 存进数据库 =====
package main

import (
    "database/sql"
    "net/http"
    "time"

    "github.com/alexedwards/scs/mysqlstore" // scs 的 MySQL 存储驱动
    "github.com/alexedwards/scs/v2"
)

// 全局会话管理器（main 中初始化，注入到 application）
var session *scs.SessionManager

func main() {
    // ① 创建会话管理器，配置生命周期与 Cookie 行为
    session = scs.New()
    session.Lifetime = 24 * time.Hour
    session.Cookie.Persist = true
    session.Cookie.SameSite = http.SameSiteLaxMode
    session.Cookie.Secure = false // 生产环境走 HTTPS 时应设为 true

    // ② 打开数据库连接（与应用共用同一个连接池 conn）
    conn, err := driver.OpenDB(cfg.db.dsn)
    if err != nil {
        log.Fatal(err)
    }
    defer conn.Close()

    // ③ 关键一行：把 session 的存储从「内存 Cookie」换成「数据库表」
    //    这样应用重启后会话不丢失（开发时尤其省心）
    session.Store = mysqlstore.New(conn)

    app := &application{
        DB:      models.DBModel{DB: conn},
        Session: session, // ④ 注入到 application，中间件/handler 共用
    }

    // ⑤ 路由必须经过 session.LoadAndSave 中间件，会话才会自动读写
    srv := &http.Server{
        Addr:    ":4000",
        Handler: session.LoadAndSave(app.routes()),
    }
    _ = srv.ListenAndServe()
}

// 配套迁移（soda generate sql create_sessions_table 生成的 up 迁移）：
//   CREATE TABLE sessions (
//       token CHAR(43) PRIMARY KEY,
//       data BLOB NOT NULL,
//       expiry TIMESTAMP(6) NOT NULL
//   );
//   CREATE INDEX sessions_expiry_idx ON sessions (expiry);` }
};
