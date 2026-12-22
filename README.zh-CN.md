# my-telegram-bot

[English](README.md)

[![CI](https://github.com/clouddrive-code/my-telegram-bot/actions/workflows/ci.yml/badge.svg)](https://github.com/clouddrive-code/my-telegram-bot/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
基于 Cloudflare Workers 的 Telegram 双向私聊转发机器人，支持中英文双语自动响应。

## ✨ 特性

- 🔄 **双向通信**：用户发消息转发给管理员，管理员回复后消息自动发回给用户
- 🌐 **多种部署方式**：Cloudflare 控制台手动部署、GitHub 直接部署、GitHub Actions CI/CD
- 🛡️ **可靠的用户标记**：使用 `copyMessage` + 内联键盘按钮标记发送者 ID，替代脆弱的文本正则解析
- 🔒 **Webhook 安全**：通过 `X-Telegram-Bot-Api-Secret-Token` 验证请求，防止伪造
- 🌍 **中英文双语**：根据用户 Telegram 语言设置自动切换中英文回复
- 📦 **无需数据库**：完全无状态设计，零存储成本
- ⚡ **免费部署**：基于 Cloudflare Workers 免费额度即可运行

## 📁 项目结构

```
my-telegram-bot/
├── src/
│   └── index.js              # Cloudflare Worker 核心代码
├── tests/
│   └── smoke.test.js         # 冒烟测试（入口与密钥硬编码检查）
├── wrangler.toml             # Wrangler 配置
├── package.json              # 脚本（dev / deploy / test）与元信息
├── .dev.vars.example         # 本地开发变量示例（复制为 .dev.vars）
├── .github/workflows/
│   ├── ci.yml                # CI：语法检查与冒烟测试
│   └── deploy.yml            # 推送 main 时部署到 Cloudflare Workers
├── DEPLOY.md / DEPLOY_EN.md  # 中英文部署指南
├── README.md / README.zh-CN.md  # English / 中文说明
├── CHANGELOG.md / CONTRIBUTING.md / SECURITY.md
├── LICENSE                   # MIT 许可证
└── .gitignore
```

## 🚀 快速开始

### 方法一：Cloudflare 控制台手动部署（推荐新手）

详细步骤请参阅 [DEPLOY.md](./DEPLOY.md)。

简要步骤：
1. 向 @BotFather 创建机器人并获取 `BOT_TOKEN`
2. 向 @userinfobot 获取你的 Telegram `ADMIN_ID`
3. 在 Cloudflare 控制台创建 Worker，粘贴 `src/index.js` 代码
4. 添加环境变量（Secrets）：`BOT_TOKEN`、`ADMIN_IDS`、`WEBHOOK_SECRET`
5. 访问 `https://<你的-Worker-域名>/install?token=<WEBHOOK_SECRET>` 安装 Webhook

### 方法二：GitHub 直接部署（Connect to Git）

1. Fork 本仓库到你的 GitHub 账户
2. 登录 [Cloudflare 控制台](https://dash.cloudflare.com)
3. 进入 **Workers & Pages** → **创建** → **连接到 Git**
4. 授权 Cloudflare 访问你的 GitHub，选择 Fork 的仓库
5. 在环境变量中添加 `BOT_TOKEN`、`ADMIN_IDS`、`WEBHOOK_SECRET`
6. 保存并部署

### 方法三：GitHub Actions CI/CD

1. Fork 本仓库
2. 在 GitHub 仓库 Settings → Secrets and variables → Actions 中添加：
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
3. 将代码推送到 `main` 或 `master` 分支，触发自动部署

## 📖 使用方法

| 命令 | 说明 |
|------|------|
| `/start` | 欢迎语，显示你的用户 ID |
| `/help` | 使用帮助 |
| `/id` | 查看你的 Telegram ID |
| `/ping` | 测试机器人是否在线 |

### 聊天流程

1. 普通用户私聊机器人，消息会转发给所有管理员（带发送者信息按钮）
2. 管理员回复转发来的消息，机器人会将回复发回给原用户
3. 支持文本、图片、文件、语音等多种消息类型转发

## 🔐 环境变量

| 变量名 | 类型 | 说明 |
|--------|------|------|
| `BOT_TOKEN` | Secret | Telegram Bot Token |
| `ADMIN_IDS` | Secret/Var | 管理员 ID，多个用逗号分隔 |
| `WEBHOOK_SECRET` | Secret | Webhook 密钥，用于 /install /uninstall 授权及请求验证 |

## 联系与赞助

- **联系开发者**：[alexkunde2001@outlook.com](mailto:alexkunde2001@outlook.com)
- 如果这个项目对你有帮助，欢迎赞助开发者，支持持续维护与更新：

| 网络 | 收款地址 |
| --- | --- |
| Ethereum | `0xab6a74B217D0F1A35c46dcfa5298cE0edB8676dD` |
| Polygon | `0xab6a74B217D0F1A35c46dcfa5298cE0edB8676dD` |
| Bitcoin | `bc1qhn4m5674pkrapty3m9euycf63vvrc25828wdk0` |
| Solana | `37zrfoYkB6RLjmKHdvgHhZmRQs62NCiTq6gnHdPhCGy6` |
| Tron | `TUgimJHWz7bpVF9J8wha7n6QtQD3TsioY1` |

> 转账前请务必核对网络与地址；不同网络的资产不可互转，误转无法找回。

## 📄 许可证

MIT License