// Builds release artifacts:
// - dist/my-telegram-bot-worker.js      single-file Worker (paste into Cloudflare dashboard)
// - dist/my-telegram-bot-pages.zip      Cloudflare Pages Direct Upload package (_worker.js + index.html)
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

await mkdir('dist/pages', { recursive: true });
await copyFile('src/index.js', 'dist/my-telegram-bot-worker.js');
await copyFile('src/index.js', 'dist/pages/_worker.js');
await writeFile('dist/pages/index.html', `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>my-telegram-bot</title></head>
<body><h1>my-telegram-bot</h1><p>Telegram two-way forwarding bot is running on Cloudflare Pages.
Set BOT_TOKEN, ADMIN_IDS and WEBHOOK_SECRET in Pages settings, then visit /install?token=&lt;WEBHOOK_SECRET&gt; to install the webhook.</p></body></html>
`);
execFileSync('zip', ['-r', '../my-telegram-bot-pages.zip', '.'], { cwd: 'dist/pages', stdio: 'inherit' });
console.log('Release artifacts written to dist/');
