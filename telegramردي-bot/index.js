const { Telegraf } = require('telegraf');
const { BOT_TOKEN, ADMIN_ID, COOLDOWN_MS } = require('./config');
const { buildReply } = require('./replies');

if (!BOT_TOKEN || !ADMIN_ID) {
  console.error('BOT_TOKEN أو ADMIN_ID غير موجود. أضفهم في GitHub Secrets.');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);
const api = (method, data) => bot.telegram.callApi(method, data);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

const lastReply = new Map(); // chatId -> وقت آخر رد
let enabled = true;

// ===== أوامر المالك (من محادثة البوت الخاصة) =====
const isAdmin = ctx => ctx.from && ctx.from.id === ADMIN_ID;
bot.command('start', ctx => isAdmin(ctx) && ctx.reply('البوت شغال ✅\n/off إيقاف الرد • /on تشغيل • /status الحالة'));
bot.command('off', ctx => { if (isAdmin(ctx)) { enabled = false; ctx.reply('⏸ تم إيقاف الردود التلقائية'); } });
bot.command('on', ctx => { if (isAdmin(ctx)) { enabled = true; ctx.reply('▶️ تم تشغيل الردود التلقائية'); } });
bot.command('status', ctx => isAdmin(ctx) && ctx.reply(enabled ? '✅ الردود شغالة' : '⏸ الردود موقوفة'));

bot.on('business_connection', ctx => {
  const c = ctx.update.business_connection;
  console.log('business_connection:', c.is_enabled ? 'connected' : 'disconnected', c.user && c.user.id);
});

// ===== الرسائل الواردة على حسابك =====
bot.on('business_message', async ctx => {
  const m = ctx.update.business_message;
  const bcId = m.business_connection_id;
  const from = m.from;
  const chatId = m.chat.id;
  if (!from || from.is_bot) return;

  // رسالتك أنت: لا ترد، وأسكت البوت 20 دقيقة في هذه المحادثة
  if (from.id === ADMIN_ID) { lastReply.set(chatId, Date.now()); return; }

  const name = from.first_name || '';
  const text = m.text || m.caption || '';
  const hasMedia = !m.text;

  // إشعار قصير للمالك عن كل رسالة جديدة
  try {
    const preview = text ? (text.length > 80 ? text.slice(0, 80) + '…' : text) : '[وسائط]';
    const user = from.username ? ` @${from.username}` : '';
    await bot.telegram.sendMessage(ADMIN_ID, `📩 ${name}${user}\n${preview}`);
  } catch (e) { console.error('admin notify:', e.message); }

  if (!enabled) return;
  const last = lastReply.get(chatId) || 0;
  if (Date.now() - last < COOLDOWN_MS) return;
  lastReply.set(chatId, Date.now());

  const { text: reply } = buildReply({ text, hasMedia, name });

  try {
    // 1) تأشير "مقروءة" بعد ثواني مثل الإنسان
    await sleep(rand(800, 2500));
    try { await api('readBusinessMessage', { business_connection_id: bcId, chat_id: chatId, message_id: m.message_id }); } catch (_) {}

    // 2) مؤشر "يكتب..." على قد طول الرد
    const total = Math.min(7000, 1500 + reply.length * 40) + rand(0, 1200);
    let elapsed = 0;
    while (elapsed < total) {
      try { await api('sendChatAction', { business_connection_id: bcId, chat_id: chatId, action: 'typing' }); } catch (_) {}
      const step = Math.min(4000, total - elapsed);
      await sleep(step); elapsed += step;
    }

    // 3) الرد كاقتباس للرسالة
    try {
      await api('sendMessage', {
        business_connection_id: bcId, chat_id: chatId, text: reply,
        reply_parameters: { message_id: m.message_id },
      });
    } catch (_) {
      await api('sendMessage', { business_connection_id: bcId, chat_id: chatId, text: reply });
    }
  } catch (e) {
    console.error('reply error:', e.message);
    lastReply.delete(chatId);
  }
});

bot.catch(err => console.error('bot error:', err.message));

async function start() {
  try {
    await bot.launch({
      allowedUpdates: ['message', 'business_connection', 'business_message', 'edited_business_message'],
    });
  } catch (e) {
    console.error('launch failed, retry in 5s:', e.message);
    setTimeout(start, 5000);
  }
}
start();
console.log('Bot started ✅');

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
