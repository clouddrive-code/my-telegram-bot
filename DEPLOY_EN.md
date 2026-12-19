# my-telegram-bot — Cloudflare Dashboard Deployment Guide (English)

This document explains how to deploy the bot via the **Cloudflare Dashboard (Web UI)**, no command-line tools required.

---

## I. Prerequisites

### 1. Create a Telegram Bot and Get Token

1. Search for **@BotFather** on Telegram, send `/newbot`.
2. Follow prompts to set bot name and username (username must end with `bot`).
3. BotFather will return a **Bot Token**, e.g. `123456789:ABCdefGHI...`.
4. **Keep it secure, do not disclose.**

### 2. Get Admin ID(s)

1. Search for **@userinfobot** on Telegram, send any message.
2. Note the returned numeric ID — this is your `ADMIN_ID`.
3. Multiple admins separated by commas, e.g. `123456,789012`.

---

## II. Deploy Worker via Cloudflare Dashboard

### Step 1: Create Worker

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com).
2. Left menu: **Workers & Pages**.
3. Click **Create** → **Create Application** → Select **Workers** → **Begin**.
4. Choose a blank template, paste the full content of `src/index.js` into the editor, replacing default code.
5. Click **Deploy**.

### Step 2: Configure Environment Variables (Secrets)

After deployment, go to the Worker's **Settings** → **Environment Variables** (Variables / Secrets), and add:

| Variable | Type | Description | Example |
|----------|------|-------------|---------|
| `BOT_TOKEN` | Secret | Telegram Bot Token | `123456789:ABCdef...` |
| `ADMIN_IDS` | Secret/Var | Admin Telegram IDs, comma-separated | `123456,789012` |
| `WEBHOOK_SECRET` | Secret | Webhook secret for /install /unauthorization and request validation | `aB3xYz9K...` |

> `BOT_TOKEN` and `WEBHOOK_SECRET` must be set as **Secret**, not hardcoded.

### Step 3: Get Worker URL

After deployment, Cloudflare assigns a default domain, e.g.:
```
https://my-telegram-bot.xxx.workers.dev
```

---

## III. Install / Uninstall Webhook

### Install Webhook

Visit in browser:
```
https://<your-worker-domain>/install?token=<WEBHOOK_SECRET>
```

Example:
```
https://my-telegram-bot.xxx.workers.dev/install?token=aB3xYz9K
```

Returns `✅ Webhook installed: ...` on success.

### Verify Webhook

Visit:
```
https://api.telegram.org/bot<BOT_TOKEN>/getWebhookInfo
```

### Uninstall Webhook

```
https://<your-worker-domain>/uninstall?token=<WEBHOOK_SECRET>
```

---

## IV. Test Two-Way Chat

1. Find your bot on Telegram, send `/start`, you should receive welcome message and your user ID.
2. Use a **non-admin** account to send a message to the bot (e.g. `Hello`).
3. The admin receives a forwarded message with a button and a text notification.
4. Admin **replies** to the forwarded message (long press → Reply), send text.
5. The original user receives the admin's reply.

---

## V. Supported Commands

| Command | Description |
|---------|-------------|
| `/start` | Welcome message, shows user ID |
| `/help` | Usage help |
| `/id` | View your Telegram ID |
| `/ping` | Test if the bot is online |

---

## VI. Security Notes

- `BOT_TOKEN` is like the bot's password; do not disclose or commit to public repositories.
- `WEBHOOK_SECRET` should be a complex string to prevent others from manipulating your Webhook via `/install` or `/uninstall`.
- Consider binding a custom domain to the Worker instead of using the default `workers.dev` domain.

---

## VII. Project Structure

```
my-telegram-bot/
├── src/index.js          # Core code
├── wrangler.toml         # Wrangler config (for GitHub Actions)
├── .github/workflows/deploy.yml  # GitHub Actions CI/CD
├── DEPLOY.md             # Chinese deployment guide
├── DEPLOY_EN.md          # English deployment guide (this file)
├── README.md             # Chinese README
├── README_EN.md          # English README
└── .gitignore
```