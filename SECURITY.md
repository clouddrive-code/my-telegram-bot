# Security

- Keep `BOT_TOKEN` and `WEBHOOK_SECRET` in Cloudflare Secrets (or `.dev.vars`
  locally); never commit them. `.dev.vars.example` shows the variable names only.
- The webhook validates Telegram's `X-Telegram-Bot-Api-Secret-Token` header
  against `WEBHOOK_SECRET`; keep that secret long and random.
- If a bot token leaks, revoke it immediately via @BotFather (`/revoke`) and
  redeploy with the new token, then reinstall the webhook.
- Report security issues privately to the repository owner instead of opening
  a public issue with exploit details.
