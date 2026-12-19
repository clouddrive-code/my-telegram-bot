# my-telegram-bot — Cloudflare 控制台部署指南（中文）

本文档介绍如何通过 **Cloudflare 控制台（Web 界面）** 部署机器人，无需命令行工具。

---

## 一、准备工作

### 1. 创建 Telegram 机器人并获取 Token

1. 在 Telegram 中搜索 **@BotFather**，发送 `/newbot`。
2. 按提示设置机器人名称和用户名（用户名必须以 `bot` 结尾）。
3. 创建成功后，BotFather 会返回 **Bot Token**，格式如 `123456789:ABCdefGHI...`。
4. **务必妥善保存，不要泄露。**

### 2. 获取管理员 ID

1. 在 Telegram 搜索 **@userinfobot**，发送任意消息。
2. 记下返回的数字 ID，这就是 `ADMIN_ID`。
3. 多个管理员用英文逗号分隔，如 `123456,789012`。

---

## 二、在 Cloudflare 控制台部署 Worker

### 步骤 1：新建 Worker

1. 登录 [Cloudflare 控制台](https://dash.cloudflare.com)。
2. 左侧菜单选择 **Workers & Pages**。
3. 点击 **创建** → **创建应用程序** → 选择 **Workers** → **开始**。
4. 选择空白模板，将 `src/index.js` 的全部代码粘贴到编辑器，替换默认内容。
5. 点击 **Deploy** 部署。

### 步骤 2：配置环境变量（Secrets）

部署完成后，进入该 Worker 的 **设置** → **环境变量**（Variables / Secrets），添加以下变量：

| 变量名 | 类型 | 说明 | 示例 |
|--------|------|------|------|
| `BOT_TOKEN` | Secret | Telegram Bot Token | `123456789:ABCdef...` |
| `ADMIN_IDS` | Secret/Var | 管理员 Telegram ID，逗号分隔 | `123456,789012` |
| `WEBHOOK_SECRET` | Secret | Webhook 密钥，用于 /install /uninstall 授权及请求验证 | `aB3xYz9K...` |

> `BOT_TOKEN` 和 `WEBHOOK_SECRET` 必须设置为 **Secret**，不要直接写在代码里。

### 步骤 3：获取 Worker URL

部署成功后，Cloudflare 分配默认域名，形如：
```
https://my-telegram-bot.xxx.workers.dev
```

---

## 三、安装 / 卸载 Webhook

### 安装 Webhook

在浏览器访问：
```
https://<你的-Worker-域名>/install?token=<WEBHOOK_SECRET>
```

示例：
```
https://my-telegram-bot.xxx.workers.dev/install?token=aB3xYz9K
```

返回 `✅ Webhook installed: ...` 表示成功。

### 验证 Webhook

访问：
```
https://api.telegram.org/bot<BOT_TOKEN>/getWebhookInfo
```

### 卸载 Webhook

```
https://<你的-Worker-域名>/uninstall?token=<WEBHOOK_SECRET>
```

---

## 四、测试双向聊天

1. 在 Telegram 找到机器人，发送 `/start`，应收到欢迎语和你的用户 ID。
2. 用**非管理员**账号给机器人发一条消息（如 `你好`）。
3. 管理员会收到带按钮的转发消息和文本通知。
4. 管理员**回复**转发消息（长按 → 回复），发送文字。
5. 原用户收到管理员回复。

---

## 五、支持的命令

| 命令 | 说明 |
|------|------|
| `/start` | 欢迎语，显示用户 ID |
| `/help` | 使用帮助 |
| `/id` | 查看自己的 Telegram ID |
| `/ping` | 测试机器人是否在线 |

---

## 六、安全提示

- `BOT_TOKEN` 相当于机器人密码，切勿泄露或提交到公开仓库。
- `WEBHOOK_SECRET` 建议使用复杂字符串，防止他人通过 `/install` 或 `/uninstall` 操作你的 Webhook。
- 建议为 Worker 绑定自定义域名，避免使用被限制的默认 `workers.dev` 域名。

---

## 七、项目结构

```
my-telegram-bot/
├── src/index.js          # 核心代码
├── wrangler.toml         # Wrangler 配置（GitHub Actions 用）
├── .github/workflows/deploy.yml  # GitHub Actions CI/CD
├── DEPLOY.md             # 中文部署文档
├── DEPLOY_EN.md          # 英文部署文档
├── README.md             # 中文说明
├── README_EN.md          # 英文说明
└── .gitignore
```