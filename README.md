# my-telegram-bot

[简体中文](README.zh-CN.md)

[![CI](https://github.com/clouddrive-code/my-telegram-bot/actions/workflows/ci.yml/badge.svg)](https://github.com/clouddrive-code/my-telegram-bot/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
Telegram two-way private chat forwarding bot based on Cloudflare Workers, with automatic Chinese/English bilingual responses.

## ✨ Features

- 🔄 **Two-Way Communication**: Users send messages forwarded to admin(s); admin replies are sent back to the original user
- 🌐 **Multiple Deployment Options**: Cloudflare Dashboard manual, GitHub Connect to Git, GitHub Actions CI/CD
- 🛡️ **Reliable User Identification**: Uses `copyMessage` + inline keyboard buttons to tag sender ID, replacing fragile text regex parsing
- 🔒 **Webhook Security**: Validates requests via `X-Telegram-Bot-Api-Secret-Token` to prevent forged requests
- 🌍 **Chinese/English Bilingual**: Automatically switches between Chinese and English replies based on user's Telegram language setting
- 📦 **No Database Required**: Completely stateless design, zero storage cost
- ⚡ **Free Hosting**: Runs within Cloudflare Workers free tier

## 📁 Project Structure

```
my-telegram-bot/
├── src/
│   └── index.js              # Cloudflare Worker entry
├── tests/
│   └── smoke.test.js         # Smoke tests (entry + hard-coded secret check)
├── wrangler.toml             # Wrangler configuration
├── package.json              # Scripts (dev / deploy / test) and metadata
├── .dev.vars.example         # Local dev variables example (copy to .dev.vars)
├── .github/workflows/
│   ├── ci.yml                # CI: syntax check and smoke tests
│   └── deploy.yml            # Deploy to Cloudflare Workers on push to main
├── DEPLOY.md / DEPLOY_EN.md  # Deployment guides (ZH/EN)
├── README.md / README.zh-CN.md  # Readmes (EN/ZH)
├── CHANGELOG.md / CONTRIBUTING.md / SECURITY.md
├── LICENSE                   # MIT license
└── .gitignore
```

## 🚀 Quick Start

### Method 1: Cloudflare Dashboard Manual Deployment (Recommended for beginners)

Detailed steps: [DEPLOY_EN.md](./DEPLOY_EN.md).

Summary:
1. Create a bot with @BotFather and get `BOT_TOKEN`
2. Get your Telegram `ADMIN_ID` from @userinfobot
3. Create a Worker in Cloudflare Dashboard, paste `src/index.js` code
4. Add environment variables (Secrets): `BOT_TOKEN`, `ADMIN_IDS`, `WEBHOOK_SECRET`
5. Visit `https://<your-worker-domain>/install?token=<WEBHOOK_SECRET>` to install Webhook

### Method 2: GitHub Direct Deployment (Connect to Git)

1. Fork this repository to your GitHub account
2. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com)
3. Go to **Workers & Pages** → **Create** → **Connect to Git**
4. Authorize Cloudflare to access your GitHub, select the forked repository
5. Add environment variables: `BOT_TOKEN`, `ADMIN_IDS`, `WEBHOOK_SECRET`
6. Save and deploy

### Method 3: GitHub Actions CI/CD

1. Fork this repository
2. In GitHub repo Settings → Secrets and variables → Actions, add:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
3. Push code to `main` or `master` branch to trigger auto-deployment

## 📖 Usage

| Command | Description |
|---------|-------------|
| `/start` | Welcome message, shows your user ID |
| `/help` | Usage help |
| `/id` | View your Telegram ID |
| `/ping` | Test if the bot is online |

### Chat Flow

1. Ordinary user private messages the bot; messages are forwarded to all admins (with sender info button)
2. Admin replies to the forwarded message; the bot sends the reply back to the original user
3. Supports text, photos, documents, voice messages, and other media types

## 🔐 Environment Variables

| Variable | Type | Description |
|----------|------|-------------|
| `BOT_TOKEN` | Secret | Telegram Bot Token |
| `ADMIN_IDS` | Secret/Var | Admin Telegram IDs, comma-separated |
| `WEBHOOK_SECRET` | Secret | Webhook secret for /install /uninstall authorization and request validation |

## 📄 License

MIT License

## Contact & Support

- **Contact the developer**: [alexkunde2001@outlook.com](mailto:alexkunde2001@outlook.com)
- If this project helps you, consider sponsoring the developer to support ongoing maintenance:

| Network | Address |
| --- | --- |
| Ethereum | `0xab6a74B217D0F1A35c46dcfa5298cE0edB8676dD` |
| Polygon | `0xab6a74B217D0F1A35c46dcfa5298cE0edB8676dD` |
| Bitcoin | `bc1qhn4m5674pkrapty3m9euycf63vvrc25828wdk0` |
| Solana | `37zrfoYkB6RLjmKHdvgHhZmRQs62NCiTq6gnHdPhCGy6` |
| Tron | `TUgimJHWz7bpVF9J8wha7n6QtQD3TsioY1` |

> Always double-check the network and address before sending; assets sent on the wrong network cannot be recovered.
