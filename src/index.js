/**
 * my-telegram-bot — Cloudflare Worker
 * Telegram 双向私聊转发机器人 / Telegram Two-Way Private Chat Bot
 *
 * Features:
 *   - Bidirectional private chat forwarding between users and admin(s)
 *   - Webhook install/uninstall via HTTP endpoints (/install, /uninstall)
 *   - copyMessage + inline_keyboard for reliable user identification
 *   - Webhook secret validation (X-Telegram-Bot-Api-Secret-Token)
 *   - i18n: Chinese / English auto-detected from user language_code
 *   - Commands: /start /help /id /ping
 *   - Async processing with ctx.waitUntil, always returns 200 to Telegram
 *
 * Deployment:
 *   1. Cloudflare Dashboard (manual): paste code, set Secrets
 *   2. GitHub Connect to Git: auto-deploy on push
 *   3. GitHub Actions CI/CD: wrangler deploy via workflow
 *
 * Env vars (Secrets recommended):
 *   BOT_TOKEN        Telegram Bot Token (from @BotFather)
 *   ADMIN_IDS        Comma-separated admin Telegram IDs (e.g. 123456,789012)
 *   WEBHOOK_SECRET   Secret token for /install /uninstall and webhook verification
 */

const LANG_ZH = 'zh';
const LANG_EN = 'en';

function escapeMd(text) {
  return String(text).replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

const MESSAGES = {
  [LANG_ZH]: {
    start: (name, id) =>
      `你好，${escapeMd(name)}！\n\n我是匿名转发机器人。\n直接给我发送消息，我会把它转发给管理员；管理员回复后，你会收到回复。\n你的用户 ID 是：\`${id}\``,
    help:
      '使用方法：\n• 直接发消息给机器人 -> 转发给管理员\n• 管理员回复转发消息 -> 消息会发回给你\n• /id -> 查看自己的 Telegram ID\n• /ping -> 测试机器人是否在线',
    id: (id) => `您的用户 ID 是：\`${id}\``,
    ping: '🏓 Pong! 机器人运行正常。',
    received: '✅ 您的消息已转发给管理员，请等待回复。',
    notify: (name, id, type, text) =>
      `📩 新私聊消息\n用户：${escapeMd(name)} (ID: \`${id}\`)\n类型：${type}\n内容：${escapeMd(text)}`,
    replySent: (id) => `✅ 已将您的回复发送给用户 (ID: ${id})。`,
    replyFail: (err) => `❌ 发送失败：${err}`,
    noTarget:
      '⚠️ 无法从被回复的消息中识别目标用户，请确保你回复的是机器人转发来的消息。',
    textOnly: '⚠️ 目前仅支持文本回复，请发送文字消息。',
    unknownCmd: '未知命令，输入 /help 查看帮助。',
  },
  [LANG_EN]: {
    start: (name, id) =>
      `Hello, ${escapeMd(name)}!\n\nI am an anonymous forwarding bot.\nSend me a message and I will forward it to the administrator; when the admin replies, you will receive the reply.\nYour user ID is: \`${id}\``,
    help:
      'Usage:\n• Send a message to the bot -> forwarded to admin\n• Admin replies to forwarded message -> reply is sent back to you\n• /id -> view your Telegram ID\n• /ping -> test if the bot is online',
    id: (id) => `Your user ID is: \`${id}\``,
    ping: '🏓 Pong! Bot is running normally.',
    received: '✅ Your message has been forwarded to the administrator, please wait for a reply.',
    notify: (name, id, type, text) =>
      `📩 New private message\nUser: ${escapeMd(name)} (ID: \`${id}\`)\nType: ${type}\nContent: ${escapeMd(text)}`,
    replySent: (id) => `✅ Your reply has been sent to user (ID: ${id}).`,
    replyFail: (err) => `❌ Send failed: ${err}`,
    noTarget:
      '⚠️ Cannot identify the target user from the replied message. Please make sure you are replying to a message forwarded by the bot.',
    textOnly: '⚠️ Currently only text replies are supported, please send a text message.',
    unknownCmd: 'Unknown command, type /help for help.',
  },
};

function getLang(code) {
  if (!code) return LANG_ZH;
  return code.toLowerCase().startsWith('zh') ? LANG_ZH : LANG_EN;
}

function t(lang, key, ...args) {
  const dict = MESSAGES[lang] || MESSAGES[LANG_EN];
  const fn = dict[key];
  if (typeof fn === 'function') return fn(...args);
  return String(fn ?? MESSAGES[LANG_EN][key] ?? '');
}

function parseAdminIds(raw) {
  if (!raw) return [];
  return String(raw)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
}

function getTargetUserIdFromReply(replied) {
  const rm = replied.reply_markup;
  if (rm && rm.inline_keyboard && rm.inline_keyboard.length > 0 && rm.inline_keyboard[0].length > 0) {
    const first = rm.inline_keyboard[0][0];
    if (first.callback_data) return String(first.callback_data);
    if (first.url) {
      const match = first.url.match(/tg:\/\/user\?id=(\d+)/);
      if (match) return match[1];
    }
  }
  if (replied.text) {
    const match = replied.text.match(/ID:\s*`(\d+)`/);
    if (match) return match[1];
  }
  return null;
}

function getMessageType(m) {
  if (m.text) return '文本 / Text';
  if (m.photo) return '图片 / Photo';
  if (m.document) return '文件 / Document';
  if (m.voice) return '语音 / Voice';
  if (m.video) return '视频 / Video';
  if (m.sticker) return '贴纸 / Sticker';
  if (m.animation) return '动画 / Animation';
  return '其他 / Other';
}

async function tgRequest(BOT_TOKEN, method, body) {
  return fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function tgJson(BOT_TOKEN, method, body) {
  const res = await tgRequest(BOT_TOKEN, method, body);
  return res.json();
}

async function tgSendMessage(BOT_TOKEN, chatId, text, options = {}) {
  return tgJson(BOT_TOKEN, 'sendMessage', {
    chat_id: chatId,
    text,
    ...options,
  });
}

async function tgCopyMessage(BOT_TOKEN, chatId, fromChatId, messageId, replyMarkup = null) {
  const body = {
    chat_id: chatId,
    from_chat_id: fromChatId,
    message_id: messageId,
  };
  if (replyMarkup) {
    body.reply_markup = replyMarkup;
  }
  return tgJson(BOT_TOKEN, 'copyMessage', body);
}

async function handleCommand(text, chatId, userId, userName, lang, BOT_TOKEN, ADMIN_IDS) {
  const cmd = text.split(' ')[0].toLowerCase();

  switch (cmd) {
    case '/start':
      await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'start', userName, userId), {
        parse_mode: 'MarkdownV2',
      });
      break;
    case '/help':
      await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'help'));
      break;
    case '/id':
      await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'id', userId), {
        parse_mode: 'MarkdownV2',
      });
      break;
    case '/ping':
      await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'ping'));
      break;
    default:
      if (ADMIN_IDS.includes(userId)) {
        await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'unknownCmd'));
      }
      break;
  }
}

async function handleMessage(message, BOT_TOKEN, ADMIN_IDS) {
  const chat = message.chat || {};
  const from = message.from || {};
  const chatId = chat.id;
  const userId = from.id;
  const userName = from.first_name || from.username || '未知用户 / Unknown';
  const text = message.text || '';
  const lang = getLang(from.language_code);
  const isAdmin = ADMIN_IDS.includes(userId);

  // ---------- 命令处理 / Commands ----------
  if (text.startsWith('/')) {
    await handleCommand(text, chatId, userId, userName, lang, BOT_TOKEN, ADMIN_IDS);
    return;
  }

  // ---------- 管理员回复用户 / Admin replies to user ----------
  if (isAdmin && message.reply_to_message) {
    const targetUserId = getTargetUserIdFromReply(message.reply_to_message);
    if (!targetUserId) {
      await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'noTarget'));
      return;
    }

    if (text) {
      try {
        await tgCopyMessage(BOT_TOKEN, targetUserId, chatId, message.message_id);
        await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'replySent', targetUserId));
      } catch (e) {
        console.error('[Worker] 发送给用户失败 / Send to user failed:', e);
        await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'replyFail', e.message));
      }
    } else {
      await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'textOnly'));
    }
    return;
  }

  // ---------- 普通用户私聊 -> 转发给所有管理员 / User -> Admins ----------
  if (!isAdmin && chat.type === 'private') {
    const senderName = from.first_name || from.username || '未知用户 / Unknown';
    const typeLabel = getMessageType(message);
    const safeText = message.text || '[非文本消息 / Non-text message]';

    const adminLang = LANG_ZH;

    for (const adminId of ADMIN_IDS) {
      try {
        const ik = [[{ text: `🔏 From: ${escapeMd(senderName)} (${userId})`, callback_data: String(userId) }]];

        await tgCopyMessage(BOT_TOKEN, adminId, chatId, message.message_id, {
          inline_keyboard: ik,
        });

        await tgSendMessage(BOT_TOKEN, adminId, t(adminLang, 'notify', senderName, userId, typeLabel, safeText), {
          parse_mode: 'MarkdownV2',
        });
      } catch (e) {
        console.error(`[Worker] 转发给管理员 ${adminId} 失败 / Forward to admin ${adminId} failed:`, e);
        try {
          await tgCopyMessage(BOT_TOKEN, adminId, chatId, message.message_id);
        } catch (e2) {
          console.error(`[Worker] 降级转发给管理员 ${adminId} 也失败 / Fallback also failed:`, e2);
        }
      }
    }

    await tgSendMessage(BOT_TOKEN, chatId, t(lang, 'received'));
  }
}

async function handleUpdate(update, BOT_TOKEN, ADMIN_IDS) {
  try {
    const message = update.message || update.edited_message;
    if (!message) return;
    if (message.from && message.from.is_bot) return;

    await handleMessage(message, BOT_TOKEN, ADMIN_IDS);
  } catch (err) {
    console.error('[Worker] 处理 Update 异常 / Handle update error:', err);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '');

    const BOT_TOKEN = env.BOT_TOKEN;
    const ADMIN_IDS = parseAdminIds(env.ADMIN_IDS || '');
    const WEBHOOK_SECRET = env.WEBHOOK_SECRET || '';

    if (!BOT_TOKEN) {
      return new Response('Server misconfigured: BOT_TOKEN missing', { status: 500 });
    }

    // ---------- GET / : Health check ----------
    if (request.method === 'GET' && path === '') {
      return new Response('my-telegram-bot is running.\n', {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    // ---------- GET /install : Install Webhook ----------
    if (request.method === 'GET' && path === '/install') {
      const token = url.searchParams.get('token');
      if (token !== WEBHOOK_SECRET) {
        return new Response('Unauthorized', { status: 401 });
      }
      const webhookUrl = `${url.origin}/webhook`;
      try {
        const res = await tgRequest(BOT_TOKEN, 'setWebhook', {
          url: webhookUrl,
          secret_token: WEBHOOK_SECRET,
          allowed_updates: ['message'],
        });
        const result = await res.json();
        if (res.ok && result.ok) {
          return new Response(`✅ Webhook installed: ${webhookUrl}`);
        }
        return new Response(
          `❌ Failed to install webhook: ${result.description || 'unknown'}`,
          { status: 400 }
        );
      } catch (e) {
        return new Response(`❌ Error installing webhook: ${e.message}`, { status: 500 });
      }
    }

    // ---------- GET /uninstall : Uninstall Webhook ----------
    if (request.method === 'GET' && path === '/uninstall') {
      const token = url.searchParams.get('token');
      if (token !== WEBHOOK_SECRET) {
        return new Response('Unauthorized', { status: 401 });
      }
      try {
        const res = await tgRequest(BOT_TOKEN, 'deleteWebhook', {});
        const result = await res.json();
        if (res.ok && result.ok) {
          return new Response('✅ Webhook uninstalled.');
        }
        return new Response(
          `❌ Failed to uninstall webhook: ${result.description || 'unknown'}`,
          { status: 400 }
        );
      } catch (e) {
        return new Response(`❌ Error uninstalling webhook: ${e.message}`, { status: 500 });
      }
    }

    // ---------- POST /webhook : Telegram Webhook ----------
    if (request.method === 'POST' && path === '/webhook') {
      if (WEBHOOK_SECRET) {
        const secret = request.headers.get('X-Telegram-Bot-Api-Secret-Token') || '';
        if (secret !== WEBHOOK_SECRET) {
          return new Response('Unauthorized', { status: 401 });
        }
      }

      let update;
      try {
        update = await request.json();
      } catch (e) {
        return new Response('Bad Request', { status: 400 });
      }

      ctx.waitUntil(handleUpdate(update, BOT_TOKEN, ADMIN_IDS));
      return new Response('OK', { status: 200 });
    }

    return new Response('Not Found', { status: 404 });
  },
};