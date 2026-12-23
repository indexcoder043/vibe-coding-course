/**
 * Vibe Mood Bot — private Telegram mood tracker.
 *
 * Runs on Cloudflare Workers:
 *  - Webhook at /webhook handles messages and inline buttons
 *  - KV stores only one owner's entries, settings and note flow state
 *  - Workers AI analyses notes for week/month/year digests (opt-in)
 *  - Hourly cron sends reminders and periodic summaries
 *
 * No secrets in source. BOT_TOKEN and BOT_SECRET_TOKEN come from Wrangler secrets.
 */

import miniappHtml from './miniapp.html';

const TG_API = 'https://api.telegram.org/bot';
const MOOD_EMOJI = ['😞', '🙁', '😐', '🙂', '😄'];
const TAGS = ['сон', 'работа', 'спорт', 'общение', 'деньги', 'здоровье'];
const DEFAULT_TZ = 'Europe/Moscow';
const SUPPORT_URL = 'https://boosty.to/indexcoder793';
const LANDING_URL = 'https://indexcoder043.github.io/vibe-coding-course/mood-bot.html';
const BOT_SHARE_URL = 'https://t.me/forketreaper_bot';
const STAR_AMOUNTS = [15, 50, 100, 250, 500];
const PARTNER_RATE = 0.2;
const PARTNER_CODE_RE = /^[a-z0-9]{4,16}$/;
const PARTNER_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const BOT_SHORT_DESCRIPTION = 'Личный дневник настроения: отметки, заметки, ИИ-итоги за неделю/месяц/год, мини-игры. Бесплатно и приватно; поддержать можно звёздами Telegram.';
const BOT_DESCRIPTION = '🌙 Личный дневник настроения прямо в Telegram.\n\n• Отмечайте настроение, энергию, теги и заметки\n• Получайте ИИ-итоги за неделю, месяц и год\n• Смотрите историю и статистику\n• Играйте в блок-пазл, дышите 4–7–8 и лопайте пузырьки\n• Поддержите проект звёздами Telegram или на Boosty\n\nНажмите «📊 Дневник» в меню, чтобы открыть приложение. Команды — /help.\n\nДанные хранятся только в вашем хранилище; /export и /delete — полный контроль.';
const GUEST_TEXT = 'Это личный дневник настроения — доступ к дневнику есть только у владельца. Но ты можешь поддержать проект звёздами Telegram или на Boosty и участвовать в партнёрской программе.';

const PERIODS = {
  week: { days: 7, label: 'неделю' },
  month: { days: 30, label: 'месяц' },
  year: { days: 365, label: 'год' }
};

/* -------------------------------------------------------------------------- */
/* Telegram helpers                                                           */
/* -------------------------------------------------------------------------- */

function apiUrl(env, method) {
  return `${TG_API}${env.BOT_TOKEN}/${method}`;
}

async function tg(env, method, payload) {
  try {
    const response = await fetch(apiUrl(env, method), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!data.ok) console.error(`Telegram ${method} failed:`, JSON.stringify(data));
    return data;
  } catch (error) {
    console.error(`Telegram ${method} threw:`, error);
    return { ok: false };
  }
}

async function sendMessage(env, chatId, text, replyMarkup) {
  const payload = { chat_id: chatId, text: String(text).slice(0, 4000) };
  if (replyMarkup) payload.reply_markup = replyMarkup;
  return tg(env, 'sendMessage', payload);
}

function inline(rows) {
  return { inline_keyboard: rows };
}

const BOT_COMMANDS = [
  { command: 'start', description: 'Начать и выбрать ИИ-разбор' },
  { command: 'mood', description: 'Отметить настроение и энергию' },
  { command: 'week', description: 'Итоги за неделю' },
  { command: 'month', description: 'Итоги за месяц' },
  { command: 'year', description: 'Итоги за год' },
  { command: 'note', description: 'Добавить заметку' },
  { command: 'time', description: 'Время напоминания, например /time 21' },
  { command: 'tz', description: 'Часовой пояс, например /tz Europe/Moscow' },
  { command: 'app', description: 'Открыть приложение: итоги, история, игры' },
  { command: 'export', description: 'Скачать свои данные' },
  { command: 'delete', description: 'Удалить все данные' },
  { command: 'support', description: 'Поддержать проект (Boosty и звёзды)' },
  { command: 'donate', description: 'Пожертвовать звёзды Telegram' },
  { command: 'partner', description: 'Партнёрская программа и ссылка' },
  { command: 'help', description: 'Список команд' }
];

/** Registers the Telegram webhook from inside Cloudflare (works even when the owner's network blocks Telegram). */
async function setupWebhook(env, overrideUrl) {
  const target = overrideUrl || env.WEBHOOK_URL;
  if (!target) return false;
  const result = await tg(env, 'setWebhook', {
    url: target,
    secret_token: env.BOT_SECRET_TOKEN,
    allowed_updates: ['message', 'callback_query', 'pre_checkout_query']
  });
  if (result?.ok) {
    await tg(env, 'setMyCommands', { commands: BOT_COMMANDS });
    await tg(env, 'setMyShortDescription', { short_description: BOT_SHORT_DESCRIPTION });
    await tg(env, 'setMyDescription', { description: BOT_DESCRIPTION });
    if (env.MINI_APP_URL) {
      await tg(env, 'setChatMenuButton', {
        menu_button: {
          type: 'web_app',
          text: '📊 Дневник',
          web_app: { url: env.MINI_APP_URL }
        }
      });
    }
  }
  return Boolean(result?.ok);
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

/** Validates initData and ensures the caller is the single bot owner. */
async function requireOwner(body, env) {
  const userId = await validateInitData(body?.initData, env.BOT_TOKEN);
  if (!userId) return { error: jsonResponse({ error: 'unauthorized' }, 401) };
  const owner = await getOwner(env);
  if (!owner || String(owner) !== userId) return { error: jsonResponse({ error: 'forbidden' }, 403) };
  return { userId };
}

/** Verify Telegram WebApp initData with HMAC-SHA256. Returns the user id or null. */
async function validateInitData(initData, token) {
  if (!initData || !token) return null;
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    if (!hash) return null;
    params.delete('hash');
    const checkString = [...params.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');
    const encoder = new TextEncoder();
    const outerKey = await crypto.subtle.importKey(
      'raw', encoder.encode('WebAppData'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const signingKeyBytes = await crypto.subtle.sign('HMAC', outerKey, encoder.encode(token));
    const signingKey = await crypto.subtle.importKey(
      'raw', signingKeyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const signature = await crypto.subtle.sign('HMAC', signingKey, encoder.encode(checkString));
    const expected = [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (expected !== hash.toLowerCase()) return null;
    const user = JSON.parse(params.get('user') || 'null');
    return user?.id ? String(user.id) : null;
  } catch (error) {
    console.error('initData validation failed:', error);
    return null;
  }
}

function moodKeyboard(pending = {}) {
  const mark = (n, selected) => (String(selected) === String(n) ? '✅ ' : '');
  const moodRow = MOOD_EMOJI.map((emoji, i) => ({
    text: `${mark(i + 1, pending.mood)}${emoji} ${i + 1}`,
    callback_data: `m${i + 1}`
  }));
  const energyRow = [1, 2, 3, 4, 5].map((n) => ({
    text: `${mark(n, pending.energy)}⚡${n}`,
    callback_data: `e${n}`
  }));
  const tagRow = TAGS.map((tag) => ({
    text: `${(pending.tags || []).includes(tag) ? '✅ ' : ''}# ${tag}`,
    callback_data: `t:${tag}`
  }));
  return inline([
    moodRow,
    energyRow,
    tagRow,
    [
      { text: '✍️ Заметка', callback_data: 'note' },
      { text: '✅ Сохранить', callback_data: 'save' }
    ]
  ]);
}

/* -------------------------------------------------------------------------- */
/* Time helpers                                                               */
/* -------------------------------------------------------------------------- */

function localParts(date, timeZone) {
  const tz = timeZone || DEFAULT_TZ;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
    weekday: 'short'
  });
  const parts = {};
  for (const part of formatter.formatToParts(date)) parts[part.type] = part.value;
  return {
    year: parts.year,
    date: `${parts.year}-${parts.month}-${parts.day}`,
    md: `${parts.month}-${parts.day}`,
    hour: Number(parts.hour) % 24,
    weekday: parts.weekday
  };
}

function shiftDate(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/* -------------------------------------------------------------------------- */
/* KV / profile helpers                                                       */
/* -------------------------------------------------------------------------- */

async function getOwner(env) {
  return env.MOOD_KV.get('owner');
}

async function ensureOwner(env, chatId) {
  const owner = await getOwner(env);
  if (!owner) {
    await env.MOOD_KV.put('owner', String(chatId));
    return true;
  }
  return String(owner) === String(chatId);
}

async function getProfile(env, chatId) {
  const key = `profile:${chatId}`;
  let profile = await env.MOOD_KV.get(key, 'json');
  if (!profile) {
    profile = {
      chatId: String(chatId),
      tz: env.TZ_DEFAULT || DEFAULT_TZ,
      reminderHour: Number(env.REMINDER_HOUR_DEFAULT || 21),
      consentAi: false,
      createdAt: new Date().toISOString()
    };
    await env.MOOD_KV.put(key, JSON.stringify(profile));
  }
  return profile;
}

async function saveProfile(env, chatId, profile) {
  await env.MOOD_KV.put(`profile:${chatId}`, JSON.stringify(profile));
}

async function getState(env, chatId) {
  return env.MOOD_KV.get(`state:${chatId}`, 'json');
}

async function saveState(env, chatId, state) {
  await env.MOOD_KV.put(`state:${chatId}`, JSON.stringify(state), { expirationTtl: 3600 });
}

async function clearState(env, chatId) {
  await env.MOOD_KV.delete(`state:${chatId}`);
}

async function listEntries(env, chatId) {
  const result = await env.MOOD_KV.list({ prefix: `entry:${chatId}:`, limit: 1000 });
  const entries = [];
  for (const key of result.keys) {
    const value = await env.MOOD_KV.get(key.name, 'json');
    if (value) entries.push({ key: key.name, ...value });
  }
  return entries.sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

async function latestEntry(env, chatId, date) {
  const prefix = date ? `entry:${chatId}:${date}` : `entry:${chatId}:`;
  const result = await env.MOOD_KV.list({ prefix, limit: 1000 });
  if (!result.keys.length) return null;
  const key = result.keys[result.keys.length - 1].name;
  return { key, value: await env.MOOD_KV.get(key, 'json') };
}

/* -------------------------------------------------------------------------- */
/* Telegram Stars donations & partner program                                 */
/* -------------------------------------------------------------------------- */

function workerOrigin(env) {
  try {
    return new URL(env.MINI_APP_URL || env.WEBHOOK_URL || `https://${new URL(LANDING_URL).host}`).origin;
  } catch {
    return 'https://vibe-mood-bot.vibe-mood-bot.workers.dev';
  }
}

function partnerLink(env, code) {
  return `${workerOrigin(env)}/r/${code}`;
}

async function getStarTotals(env) {
  return (await env.MOOD_KV.get('support:stars', 'json')) || { total: 0, count: 0, lastAt: null };
}

async function newPartnerCode(env) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    let code = '';
    for (const byte of bytes) code += PARTNER_ALPHABET[byte % PARTNER_ALPHABET.length];
    if (!(await env.MOOD_KV.get(`partner:${code}`))) return code;
  }
  return null;
}

async function savePartner(env, partner) {
  await env.MOOD_KV.put(`partner:${partner.code}`, JSON.stringify(partner));
}

async function getOrCreatePartner(env, userId) {
  const id = String(userId);
  const existingCode = await env.MOOD_KV.get(`partnerCode:${id}`);
  if (existingCode) {
    const existing = await env.MOOD_KV.get(`partner:${existingCode}`, 'json');
    if (existing) return existing;
  }
  const code = await newPartnerCode(env);
  if (!code) return null;
  const partner = {
    code,
    userId: id,
    clicks: 0,
    starts: 0,
    donations: 0,
    stars: 0,
    earned: 0,
    createdAt: new Date().toISOString()
  };
  await savePartner(env, partner);
  await env.MOOD_KV.put(`partnerCode:${id}`, code);
  return partner;
}

/** Attributes a new user to the partner whose start link (`ref_<code>`) brought them. */
async function attributeReferral(env, userId, rawCode) {
  const code = String(rawCode || '').toLowerCase();
  if (!PARTNER_CODE_RE.test(code)) return null;
  const partner = await env.MOOD_KV.get(`partner:${code}`, 'json');
  if (!partner) return null;
  if (String(partner.userId) === String(userId)) return null;
  const existing = await env.MOOD_KV.get(`ref:${userId}`);
  if (existing) return null;
  await env.MOOD_KV.put(`ref:${userId}`, code);
  partner.starts = (partner.starts || 0) + 1;
  await savePartner(env, partner);
  return partner;
}

function invoicePayload(chatId, amount) {
  return `donate:${chatId}:${amount}:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function starsInvoiceFields(amount, payload) {
  return {
    title: 'Поддержка «Дневник настроения»',
    description: `Добровольное пожертвование ${amount} ⭐ на развитие бота и приложения. Спасибо!`,
    payload,
    provider_token: '',
    currency: 'XTR',
    prices: [{ label: `Поддержка · ${amount} ⭐`, amount }]
  };
}

async function sendSupportMenu(env, chatId) {
  const rates = Math.round(PARTNER_RATE * 100);
  const text = [
    '💜 Поддержать проект',
    '',
    'Бот бесплатный, без рекламы и подписок. Поддержать автора можно звёздами Telegram или на Boosty — любая сумма помогает развитию проекта.',
    '',
    '⭐ Звёзды — внутренняя валюта Telegram. Выбери сумму ниже, и бот пришлёт счёт на оплату.',
    '',
    `🤝 Партнёрская программа — ${rates}% от звёздных пожертвований приглашённых.`
  ].join('\n');
  const keyboard = inline([
    STAR_AMOUNTS.slice(0, 3).map((amount) => ({ text: `⭐ ${amount}`, callback_data: `donate:${amount}` })),
    [
      ...STAR_AMOUNTS.slice(3).map((amount) => ({ text: `⭐ ${amount}`, callback_data: `donate:${amount}` })),
      { text: '💜 Boosty', url: SUPPORT_URL }
    ],
    [{ text: '🤝 Партнёрская программа', callback_data: 'partner' }]
  ]);
  await sendMessage(env, chatId, text, keyboard);
}

async function sendStarsInvoice(env, chatId, rawAmount) {
  const amount = Number(rawAmount);
  if (!STAR_AMOUNTS.includes(amount)) return false;
  const result = await tg(env, 'sendInvoice', {
    chat_id: chatId,
    ...starsInvoiceFields(amount, invoicePayload(chatId, amount)),
    reply_markup: inline([[{ text: `⭐ Оплатить ${amount} ⭐`, pay: true }]])
  });
  if (!result?.ok) {
    await sendMessage(env, chatId, 'Не получилось выставить счёт. Попробуй ещё раз или используй Boosty.');
    return false;
  }
  return true;
}

async function createStarsInvoiceLink(env, chatId, amount) {
  const result = await tg(env, 'createInvoiceLink', starsInvoiceFields(amount, invoicePayload(chatId, amount)));
  return result?.ok ? result.result : null;
}

function partnerSummary(env, partner) {
  return {
    code: partner.code,
    link: partnerLink(env, partner.code),
    botLink: `${BOT_SHARE_URL}?start=ref_${partner.code}`,
    clicks: partner.clicks || 0,
    starts: partner.starts || 0,
    donations: partner.donations || 0,
    stars: partner.stars || 0,
    earned: partner.earned || 0,
    rate: PARTNER_RATE
  };
}

async function sendPartnerInfo(env, chatId) {
  const partner = await getOrCreatePartner(env, chatId);
  if (!partner) {
    await sendMessage(env, chatId, 'Не получилось создать партнёрскую ссылку. Попробуй позже.');
    return;
  }
  const info = partnerSummary(env, partner);
  const rates = Math.round(PARTNER_RATE * 100);
  const text = [
    '🤝 Партнёрская программа',
    '',
    `Приглашай друзей по своей ссылке и получай ${rates}% от звёздных пожертвований приглашённых.`,
    '',
    `Твоя ссылка:\n${info.link}`,
    `Прямая ссылка на бота:\n${info.botLink}`,
    '',
    `Переходов: ${info.clicks}`,
    `Пришло людей: ${info.starts}`,
    `Донатов: ${info.donations}`,
    `Звёзд привлечено: ${info.stars} ⭐`,
    `Вознаграждение: ${info.earned} ⭐`
  ].join('\n');
  const share = 'https://t.me/share/url?url=' + encodeURIComponent(info.link) + '&text=' +
    encodeURIComponent('Личный дневник настроения с ИИ-итогами и мини-игрой');
  await sendMessage(env, chatId, text, inline([
    [{ text: '📤 Поделиться ссылкой', url: share }],
    [
      { text: '⭐ Поддержать звёздами', callback_data: 'donate' },
      { text: '💜 Boosty', url: SUPPORT_URL }
    ]
  ]));
}

async function handlePreCheckout(env, query) {
  const payload = String(query?.invoice_payload || '');
  const amount = Number(query?.total_amount);
  const valid = query?.currency === 'XTR' && payload.startsWith('donate:') &&
    Number.isFinite(amount) && amount >= 1 && amount <= 100000;
  await tg(env, 'answerPreCheckoutQuery', valid
    ? { pre_checkout_query_id: query.id, ok: true }
    : { pre_checkout_query_id: query.id, ok: false, error_message: 'Счёт устарел. Открой меню поддержки заново — /donate.' });
}

async function handleSuccessfulPayment(env, message) {
  const chatId = message.chat.id;
  const payment = message.successful_payment || {};
  const stars = Math.max(0, Number(payment.total_amount) || 0);
  if (!stars) return;
  const now = new Date().toISOString();
  const chargeId = String(payment.telegram_payment_charge_id || payment.provider_payment_charge_id || Date.now())
    .replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  await env.MOOD_KV.put(`donation:${now}:${chargeId}`, JSON.stringify({
    userId: String(chatId),
    stars,
    currency: payment.currency || 'XTR',
    payload: payment.invoice_payload || '',
    chargeId,
    at: now
  }));

  const support = await getStarTotals(env);
  support.total = (support.total || 0) + stars;
  support.count = (support.count || 0) + 1;
  support.lastAt = now;
  await env.MOOD_KV.put('support:stars', JSON.stringify(support));

  const owner = await getOwner(env);
  let refCode = null;
  let refPartner = null;
  let commission = 0;
  try {
    refCode = await env.MOOD_KV.get(`ref:${chatId}`);
  } catch (error) {
    console.error('Referral lookup failed:', error);
  }
  if (refCode) {
    refPartner = await env.MOOD_KV.get(`partner:${refCode}`, 'json');
    if (refPartner && String(refPartner.userId) !== String(chatId)) {
      commission = Math.floor(stars * PARTNER_RATE);
      refPartner.donations = (refPartner.donations || 0) + 1;
      refPartner.stars = (refPartner.stars || 0) + stars;
      refPartner.earned = (refPartner.earned || 0) + commission;
      await savePartner(env, refPartner);
    } else {
      refPartner = null;
    }
  }

  const payerIsOwner = owner && String(owner) === String(chatId);
  if (payerIsOwner) {
    await sendMessage(
      env,
      chatId,
      `Спасибо за поддержку! ⭐ ${stars} звёзд зачислены. 💜\n\nВсего поддержано: ${support.total} ⭐ (${support.count}).`
    );
    return;
  }

  await sendMessage(
    env,
    chatId,
    `Спасибо! ⭐ ${stars} звёзд получены — это очень помогает проекту. 💜\n\nЕсли хочешь, расскажи о боте друзьям: /partner`
  );
  if (owner) {
    await sendMessage(
      env,
      owner,
      [
        '💜 Новый донат звёздами',
        `От: ${message.from?.username ? '@' + message.from.username : (message.from?.first_name || 'пользователь')} (${chatId})`,
        `Сумма: ${stars} ⭐`,
        refPartner ? `Партнёр: ${refPartner.code} · вознаграждение ${commission} ⭐` : 'Без партнёра'
      ].join('\n')
    );
  }
  if (refPartner && (!owner || String(refPartner.userId) !== String(owner))) {
    await sendMessage(
      env,
      refPartner.userId,
      `🎉 По твоей партнёрской ссылке донат ${stars} ⭐. Вознаграждение: +${commission} ⭐ (баланс ${refPartner.earned} ⭐).`
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Check-in flow                                                              */
/* -------------------------------------------------------------------------- */

async function startCheckIn(env, chatId) {
  await saveState(env, chatId, { mode: 'choosing', mood: null, energy: null, tags: [], note: '' });
  await sendMessage(
    env,
    chatId,
    'Как ты сейчас?\nВыбери настроение, энергию и теги. Можно добавить заметку — тогда ИИ сможет понять лучше (если ты это разрешил).',
    moodKeyboard()
  );
}

/** Shared persistence for check-ins from the bot and the Mini App. */
async function storeEntry(env, chatId, data, profile) {
  const mood = Number(data?.mood);
  if (!Number.isFinite(mood) || mood < 1 || mood > 5) return null;
  const now = new Date();
  const local = localParts(now, profile.tz);
  const key = `entry:${chatId}:${now.toISOString().replace(/[:.]/g, '-')}`;
  const entry = {
    date: local.date,
    ts: now.toISOString(),
    mood,
    energy: Math.max(0, Math.min(5, Number(data.energy || 0))),
    tags: Array.isArray(data.tags) ? data.tags.filter((tag) => TAGS.includes(tag)).slice(0, TAGS.length) : [],
    note: String(data.note || '').trim().slice(0, 2000)
  };
  await env.MOOD_KV.put(key, JSON.stringify(entry));
  return entry;
}

function publicEntry(entry) {
  return {
    date: entry.date,
    ts: entry.ts,
    mood: entry.mood,
    energy: entry.energy || 0,
    tags: entry.tags || [],
    note: entry.note || ''
  };
}

async function saveEntry(env, chatId, state) {
  if (!state || !state.mood) {
    await sendMessage(env, chatId, 'Сначала выбери настроение кнопкой 1–5.');
    return;
  }
  const profile = await getProfile(env, chatId);
  const entry = await storeEntry(env, chatId, state, profile);
  await clearState(env, chatId);
  if (!entry) {
    await sendMessage(env, chatId, 'Не получилось сохранить отметку. Попробуй ещё раз.');
    return;
  }

  const suffix = entry.energy ? `, энергия ${entry.energy}/5` : '';
  await sendMessage(
    env,
    chatId,
    `Сохранено: настроение ${entry.mood}/5${suffix}.${entry.note ? ' Заметка добавлена.' : ''}`,
    inline([[ { text: '✍️ Добавить заметку', callback_data: 'addnote' } ]])
  );
}

async function handleCallback(env, callback) {
  const chatId = callback.message.chat.id;
  const data = callback.data || '';
  await tg(env, 'answerCallbackQuery', { callback_query_id: callback.id });

  // Public support / partner actions (available to owner and guests)
  const isPublicAction = data === 'donate' || data === 'partner' || data.startsWith('donate:');
  if (isPublicAction) {
    if (data === 'donate') {
      await sendSupportMenu(env, chatId);
      return;
    }
    if (data === 'partner') {
      await sendPartnerInfo(env, chatId);
      return;
    }
    const donateMatch = data.match(/^donate:(\d+)$/);
    if (donateMatch) {
      await sendStarsInvoice(env, chatId, Number(donateMatch[1]));
      return;
    }
  }
  const owner = await getOwner(env);
  if (owner && String(owner) !== String(chatId)) return;

  // Consent for AI analysis
  if (data === 'cyes' || data === 'cno') {
    const profile = await getProfile(env, chatId);
    profile.consentAi = data === 'cyes';
    await saveProfile(env, chatId, profile);
    await sendMessage(
      env,
      chatId,
      profile.consentAi
        ? 'ИИ-разбор включён. Текст заметок будет отправляться в модель только для твоих отчётов. Отключить можно заново через /start.'
        : 'Ок, без ИИ. Отчёты будут считаться по простым правилам.'
    );
    return;
  }

  // Mood / energy / tag buttons
  const moodMatch = data.match(/^m([1-5])$/);
  const energyMatch = data.match(/^e([1-5])$/);
  const tagMatch = data.match(/^t:(.+)$/);
  if (moodMatch || energyMatch || tagMatch) {
    const state = (await getState(env, chatId)) || { mode: 'choosing', tags: [] };
    state.mode = 'choosing';
    if (moodMatch) state.mood = Number(moodMatch[1]);
    if (energyMatch) state.energy = Number(energyMatch[1]);
    if (tagMatch) {
      const tag = tagMatch[1];
      state.tags = state.tags || [];
      state.tags = state.tags.includes(tag) ? state.tags.filter((t) => t !== tag) : [...state.tags, tag];
    }
    await saveState(env, chatId, state);
    await tg(env, 'editMessageReplyMarkup', {
      chat_id: chatId,
      message_id: callback.message.message_id,
      reply_markup: moodKeyboard(state)
    });
    return;
  }

  if (data === 'save') {
    await saveEntry(env, chatId, await getState(env, chatId));
    return;
  }

  if (data === 'note') {
    const state = (await getState(env, chatId)) || { mode: 'choosing', tags: [] };
    state.mode = 'await_note';
    await saveState(env, chatId, state);
    await sendMessage(env, chatId, 'Напиши пару предложений о том, как прошёл день. Это сохранится только в твоей отметке.');
    return;
  }

  if (data === 'addnote') {
    const profile = await getProfile(env, chatId);
    const today = localParts(new Date(), profile.tz).date;
    const latest = await latestEntry(env, chatId, today);
    if (!latest || !latest.value) {
      await sendMessage(env, chatId, 'Сегодня ещё нет отметки. Сначала /mood.');
      return;
    }
    await saveState(env, chatId, { mode: 'await_note_attach', key: latest.key });
    await sendMessage(env, chatId, 'Напиши заметку — добавлю её к последней отметке за сегодня.');
  }
}

async function handleText(env, chatId, text) {
  const state = await getState(env, chatId);
  if (!state || !state.mode) {
    await sendMessage(env, chatId, 'Напиши /mood, чтобы отметить настроение, или /help для списка команд.');
    return;
  }
  if (state.mode === 'await_note') {
    state.note = text.slice(0, 2000);
    state.mode = 'choosing';
    await saveEntry(env, chatId, state);
    return;
  }
  if (state.mode === 'await_note_attach' && state.key) {
    const entry = await env.MOOD_KV.get(state.key, 'json');
    if (!entry) {
      await clearState(env, chatId);
      await sendMessage(env, chatId, 'Не нашёл отметку. Попробуй /note ещё раз.');
      return;
    }
    entry.note = [entry.note, text].filter(Boolean).join(' ').slice(0, 2000);
    await env.MOOD_KV.put(state.key, JSON.stringify(entry));
    await clearState(env, chatId);
    await sendMessage(env, chatId, 'Заметка сохранена. Спасибо, что поделился.');
  }
}

/* -------------------------------------------------------------------------- */
/* Reports                                                                    */
/* -------------------------------------------------------------------------- */

function buildStats(entries, days, timeZone) {
  const cutoff = shiftDate(localParts(new Date(), timeZone).date, -(days - 1));
  const list = entries.filter((e) => e && e.date && e.date >= cutoff);
  if (!list.length) return null;

  const moods = list.map((e) => Number(e.mood || 0)).filter((n) => n > 0);
  const energies = list.map((e) => Number(e.energy || 0)).filter((n) => n > 0);
  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  const tagCounts = {};
  for (const entry of list) for (const tag of entry.tags || []) tagCounts[tag] = (tagCounts[tag] || 0) + 1;

  const sorted = [...list].sort((a, b) => Number(b.mood) - Number(a.mood));
  const lowDays = list.filter((e) => Number(e.mood) <= 2).length;
  const notes = list.map((e) => e.note).filter(Boolean).join(' ').slice(0, 1200);

  return {
    count: list.length,
    avgMood: avg(moods),
    avgEnergy: avg(energies),
    best: sorted[0] || null,
    worst: sorted[sorted.length - 1] || null,
    lowDays,
    tagCounts,
    notes
  };
}

function ruleAdvice(stats) {
  const tips = [];
  if (stats.avgEnergy && stats.avgEnergy < 3) tips.push('Добавь 10-минутную прогулку или растяжку в середине дня — это быстрее поднимает энергию, чем кофе.');
  if ((stats.tagCounts['сон'] || 0) >= 2 && stats.avgMood < 3.2) tips.push('Пару вечеров подряд ложись на 20–30 минут раньше и убери телефон за 20 минут до сна.');
  if ((stats.tagCounts['работа'] || 0) >= 3 && stats.avgMood < 3.2) tips.push('Разбей рабочий день на блоки по 50 минут с 10-минутными перерывами и заранее реши, когда день заканчивается.');
  if ((stats.tagCounts['спорт'] || 0) === 0) tips.push('Один маленький день движения: 15 минут пешком или домашняя тренировка — без цели «стать спортсменом».');
  if ((stats.tagCounts['общение'] || 0) >= 2 && stats.avgMood >= 3.5) tips.push('Общение явно помогает — запланируй один короткий созвон или кофе с человеком на эту неделю.');
  if (stats.lowDays >= 3) tips.push('Тяжёлых дней было несколько. Поговори с доверенным человеком или обратись к специалисту — это нормально и помогает.');
  if (!tips.length) tips.push('Оставь один маленький приятный ритуал на каждый день: музыка, короткая прогулка или любимый чай.');
  return tips.slice(0, 3);
}

async function aiAdvice(env, stats, label) {
  const model = env.AI_MODEL || '@cf/mistral/mistral-small-3.1-24b-instruct';
  const tags = Object.entries(stats.tagCounts).map(([k, v]) => `${k}: ${v}`).join(', ') || 'нет';
  const prompt = [
    'Ты заботливый, но реалистичный помощник по самочувствию. Отвечай только на русском языке.',
    `Период: ${label}. Оценок: ${stats.count}. Среднее настроение: ${stats.avgMood.toFixed(1)}/5. Средняя энергия: ${stats.avgEnergy.toFixed(1)}/5.`,
    `Дней с настроением 1–2: ${stats.lowDays}. Теги: ${tags}.`,
    `Заметки пользователя (только его собственные): ${stats.notes || 'нет'}.`,
    'Правила: не ставь диагнозов, не давай медицинских предписаний, не обещай исцеления. Если низких дней 3 или больше, мягко предложи поговорить с доверенным человеком или специалистом.',
    'Верни максимум 900 символов тремя блоками без markdown-разметки:',
    '1) Кратко: что происходило',
    '2) Связи: что влияло на состояние',
    '3) Три конкретных действия на следующий период'
  ].join('\n');

  try {
    const result = await env.AI.run(model, {
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
      temperature: 0.4
    });
    const text = typeof result?.response === 'string'
      ? result.response
      : String(result?.result?.response || '').trim();
    return text || ruleAdvice(stats).join('\n');
  } catch (error) {
    console.error('Workers AI failed:', error);
    return ruleAdvice(stats).join('\n');
  }
}

function formatReport(label, stats, advice, usedAi) {
  const lines = [
    `📊 Итоги за ${label}`,
    `Отметок: ${stats.count}. Настроение: ${stats.avgMood ? stats.avgMood.toFixed(1) : '—'}/5, энергия: ${stats.avgEnergy ? stats.avgEnergy.toFixed(1) : '—'}/5.`,
    `Лучший день: ${stats.best?.date || '—'} (${stats.best?.mood || '—'}/5).`,
    `Самый тяжёлый: ${stats.worst?.date || '—'} (${stats.worst?.mood || '—'}/5).`,
    `Дней с настроением 1–2: ${stats.lowDays}.`,
    '',
    usedAi ? '🤖 Разбор заметок:' : '📏 Разбор по правилам:',
    advice
  ];
  return lines.join('\n').slice(0, 3800);
}

async function buildReportData(env, chatId, period, profile) {
  const defined = PERIODS[period];
  if (!defined) return null;
  const entries = await listEntries(env, chatId);
  const stats = buildStats(entries, defined.days, profile.tz);
  if (!stats) return null;
  const usedAi = Boolean(profile.consentAi);
  const advice = usedAi ? await aiAdvice(env, stats, defined.label) : ruleAdvice(stats).join('\n');
  return {
    label: defined.label,
    stats,
    usedAi,
    advice,
    report: formatReport(defined.label, stats, advice, usedAi)
  };
}

async function sendReport(env, chatId, period, profile) {
  const data = await buildReportData(env, chatId, period, profile);
  if (!data) {
    await sendMessage(env, chatId, `За ${PERIODS[period]?.label || 'период'} пока нет отметок. Напиши /mood, когда будешь готов.`);
    return;
  }
  await sendMessage(env, chatId, data.report);
}

/* -------------------------------------------------------------------------- */
/* Commands                                                                   */
/* -------------------------------------------------------------------------- */

async function handleCommand(env, chatId, text) {
  const parts = text.split(/\s+/);
  const command = parts[0].split('@')[0].toLowerCase();

  if (command === '/start') {
    await getProfile(env, chatId);
    await sendMessage(
      env,
      chatId,
      [
        'Привет. Это личный дневник настроения.',
        '',
        '📊 Приложение — история, ИИ-итоги, игры и поддержка (кнопка «📊 Дневник» в меню)',
        '/mood — отметить настроение, энергию, теги и заметку',
        '/week /month /year — итоги и советы',
        '/time 21 — время ежедневного напоминания',
        '/tz Europe/Moscow — часовой пояс',
        '/note — добавить заметку к сегодняшней отметке',
        '/support — поддержать проект (Boosty и звёзды)',
        '/donate — пожертвовать звёзды Telegram',
        '/partner — партнёрская программа',
        '/export — скачать свои данные',
        '/delete — удалить все данные',
        '',
        'Разрешить ИИ-разбор заметок? Без него отчёты считаются по простым правилам.'
      ].join('\n'),
      inline([
        [
          { text: '🤖 Разрешить ИИ', callback_data: 'cyes' },
          { text: '📏 Только правила', callback_data: 'cno' }
        ],
        [
          ...(env.MINI_APP_URL ? [{ text: '📊 Открыть дневник', web_app: { url: env.MINI_APP_URL } }] : []),
          { text: '⭐ Поддержать звёздами', callback_data: 'donate' }
        ],
        [
          { text: '💜 Boosty', url: SUPPORT_URL },
          { text: '🤝 Партнёрская программа', callback_data: 'partner' }
        ]
      ])
    );
    return;
  }

  if (command === '/help') {
    await sendMessage(env, chatId, '/mood\n/week\n/month\n/year\n/app\n/note\n/time 21\n/tz Europe/Moscow\n/support\n/donate\n/partner\n/export\n/delete');
    return;
  }

  if (command === '/support' || command === '/donate') {
    await sendSupportMenu(env, chatId);
    return;
  }

  if (command === '/partner') {
    await sendPartnerInfo(env, chatId);
    return;
  }

  if (command === '/app') {
    if (!env.MINI_APP_URL) {
      await sendMessage(env, chatId, 'Приложение пока не настроено.');
      return;
    }
    await sendMessage(
      env,
      chatId,
      '📊 Дневник настроения: отметки, история, ИИ-итоги и мини-игра.\nОткройте кнопкой ниже или через меню «📊 Дневник».',
      inline([[{ text: '📊 Открыть дневник', web_app: { url: env.MINI_APP_URL } }]])
    );
    return;
  }

  if (command === '/mood') {
    await startCheckIn(env, chatId);
    return;
  }

  if (['/week', '/month', '/year'].includes(command)) {
    const profile = await getProfile(env, chatId);
    await sendMessage(env, chatId, 'Считаю итоги…');
    await sendReport(env, chatId, command.slice(1), profile);
    return;
  }

  if (command === '/note') {
    const profile = await getProfile(env, chatId);
    const today = localParts(new Date(), profile.tz).date;
    const latest = await latestEntry(env, chatId, today);
    if (!latest) {
      await sendMessage(env, chatId, 'Сегодня ещё нет отметки. Сначала /mood.');
      return;
    }
    await saveState(env, chatId, { mode: 'await_note_attach', key: latest.key });
    await sendMessage(env, chatId, 'Напиши заметку — добавлю её к последней отметке за сегодня.');
    return;
  }

  if (command === '/time' || command === '/tz') {
    const profile = await getProfile(env, chatId);
    const value = parts[1];
    if (!value) {
      await sendMessage(env, chatId, `Сейчас: напоминание в ${profile.reminderHour}:00, часовой пояс ${profile.tz}.`);
      return;
    }
    if (command === '/time') {
      const hour = Number(value);
      if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
        await sendMessage(env, chatId, 'Укажи час от 0 до 23, например /time 21.');
        return;
      }
      profile.reminderHour = hour;
    } else {
      try {
        new Intl.DateTimeFormat('en-CA', { timeZone: value }).format(new Date());
      } catch {
        await sendMessage(env, chatId, 'Не знаю такой часовой пояс. Пример: Europe/Moscow.');
        return;
      }
      profile.tz = value;
    }
    await saveProfile(env, chatId, profile);
    await sendMessage(env, chatId, `Готово: напоминание в ${profile.reminderHour}:00 (${profile.tz}).`);
    return;
  }

  if (command === '/export') {
    const entries = await listEntries(env, chatId);
    const profile = await getProfile(env, chatId);
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), profile, entries }, null, 2);
    const form = new FormData();
    form.append('chat_id', String(chatId));
    form.append('document', new Blob([payload], { type: 'application/json' }), 'mood-data.json');
    try {
      await fetch(apiUrl(env, 'sendDocument'), { method: 'POST', body: form });
    } catch (error) {
      console.error('Export failed:', error);
      await sendMessage(env, chatId, 'Не получилось выгрузить данные. Попробуй позже.');
    }
    return;
  }

  if (command === '/delete') {
    const lists = await Promise.all([
      env.MOOD_KV.list({ prefix: `entry:${chatId}:`, limit: 1000 }),
      env.MOOD_KV.list({ prefix: `digest:${chatId}:`, limit: 1000 })
    ]);
    for (const item of lists) for (const key of item.keys) await env.MOOD_KV.delete(key.name);
    await clearState(env, chatId);
    const fresh = {
      chatId: String(chatId),
      tz: env.TZ_DEFAULT || DEFAULT_TZ,
      reminderHour: Number(env.REMINDER_HOUR_DEFAULT || 21),
      consentAi: false,
      createdAt: new Date().toISOString()
    };
    await saveProfile(env, chatId, fresh);
    await sendMessage(env, chatId, 'Все отметки и заметки удалены. Начнём заново.');
    return;
  }

  await sendMessage(env, chatId, 'Не знаю команду. Напиши /help.');
}

/* -------------------------------------------------------------------------- */
/* Update routing                                                             */
/* -------------------------------------------------------------------------- */

async function handleGuest(env, chatId, text) {
  const parts = text.split(/\s+/);
  const command = (parts[0] || '').split('@')[0].toLowerCase();
  const payload = parts[1] || '';
  const guestButtons = inline([
    [{ text: '⭐ Поддержать звёздами', callback_data: 'donate' }],
    [
      { text: '💜 Boosty', url: SUPPORT_URL },
      { text: '🤝 Партнёрская программа', callback_data: 'partner' }
    ]
  ]);

  if (command === '/start') {
    let partner = null;
    if (payload.startsWith('ref_')) partner = await attributeReferral(env, chatId, payload.slice(4));
    const hello = partner ? 'Привет! Спасибо, что пришёл по ссылке партнёра.' : 'Привет!';
    await sendMessage(env, chatId, `${hello}\n\n${GUEST_TEXT}`, guestButtons);
    return;
  }
  if (command === '/support' || command === '/donate') {
    await sendSupportMenu(env, chatId);
    return;
  }
  if (command === '/partner') {
    await sendPartnerInfo(env, chatId);
    return;
  }
  if (command === '/help') {
    await sendMessage(env, chatId, `${GUEST_TEXT}\n\n/support — Boosty и звёзды\n/donate — звёзды Telegram\n/partner — партнёрская программа`, guestButtons);
    return;
  }
  await sendMessage(env, chatId, `${GUEST_TEXT}\n\n/support — поддержать проект\n/partner — партнёрская программа`, guestButtons);
}

async function handleUpdate(env, update) {
  if (update.pre_checkout_query) {
    await handlePreCheckout(env, update.pre_checkout_query);
    return;
  }
  if (update.callback_query) {
    await handleCallback(env, update.callback_query);
    return;
  }
  const message = update.message;
  if (!message) return;
  const chatId = message.chat.id;

  if (message.successful_payment) {
    await handleSuccessfulPayment(env, message);
    return;
  }

  const existingOwner = await getOwner(env);
  if (existingOwner && String(existingOwner) !== String(chatId)) {
    await handleGuest(env, chatId, String(message.text || '').trim());
    return;
  }
  if (!(await ensureOwner(env, chatId))) {
    await sendMessage(env, chatId, 'Это личный дневник одного человека. У него пока нет доступа для других.');
    return;
  }

  const text = String(message.text || '').trim();
  if (text.startsWith('/')) {
    await handleCommand(env, chatId, text);
    return;
  }
  await handleText(env, chatId, text);
}

/* -------------------------------------------------------------------------- */
/* Scheduled reminders and digests                                            */
/* -------------------------------------------------------------------------- */

async function scheduled(_event, env) {
  // Self-healing webhook registration: Cloudflare can reach Telegram even if the owner's network cannot.
  if (!(await env.MOOD_KV.get('webhook:registered'))) {
    if (await setupWebhook(env)) {
      await env.MOOD_KV.put('webhook:registered', new Date().toISOString());
    }
  }

  const result = await env.MOOD_KV.list({ prefix: 'profile:', limit: 1000 });
  for (const item of result.keys) {
    try {
      const profile = await env.MOOD_KV.get(item.name, 'json');
      if (!profile || !profile.chatId) continue;
      const local = localParts(new Date(), profile.tz || env.TZ_DEFAULT || DEFAULT_TZ);
      const targetHour = Number.isInteger(profile.reminderHour)
        ? profile.reminderHour
        : Number(env.REMINDER_HOUR_DEFAULT || 21);
      if (local.hour !== targetHour || local.date === profile.lastReminderDate) continue;

      profile.lastReminderDate = local.date;
      await saveProfile(env, profile.chatId, profile);

      if (local.md === '01-01') {
        await sendReport(env, profile.chatId, 'year', profile);
      } else if (local.md.endsWith('-01')) {
        await sendReport(env, profile.chatId, 'month', profile);
      } else if (local.weekday === 'Sun') {
        await sendReport(env, profile.chatId, 'week', profile);
      } else {
        await sendMessage(env, profile.chatId, 'Как настроение сегодня? Отметь /mood — это займёт 10 секунд.', moodKeyboard());
      }
    } catch (error) {
      console.error('Scheduled job error for', item.name, error);
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Worker entry point                                                         */
/* -------------------------------------------------------------------------- */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/') {
      return new Response('Vibe Mood Bot is alive.', { status: 200 });
    }
    if (url.pathname === '/app') {
      return new Response(miniappHtml, {
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' }
      });
    }
    if (url.pathname.startsWith('/r/')) {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method not allowed', { status: 405 });
      }
      const code = url.pathname.slice(3).replace(/\/+$/, '').toLowerCase();
      const partner = PARTNER_CODE_RE.test(code) ? await env.MOOD_KV.get(`partner:${code}`, 'json') : null;
      if (partner) {
        partner.clicks = (partner.clicks || 0) + 1;
        await savePartner(env, partner);
      }
      return new Response(null, {
        status: 302,
        headers: {
          location: partner ? `${LANDING_URL}?ref=${code}` : LANDING_URL,
          'cache-control': 'no-store'
        }
      });
    }
    if (url.pathname.startsWith('/api/')) {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
      let body;
      try {
        body = await request.json();
      } catch {
        return new Response('Bad JSON', { status: 400 });
      }
      const auth = await requireOwner(body, env);
      if (auth.error) return auth.error;
      const userId = auth.userId;

      if (url.pathname === '/api/entries') {
        const period = ['week', 'month', 'year'].includes(body.period) ? body.period : 'week';
        const profile = await getProfile(env, userId);
        const today = localParts(new Date(), profile.tz).date;
        const cutoff = shiftDate(today, -(PERIODS[period].days - 1));
        const entries = (await listEntries(env, userId))
          .filter((entry) => entry.date && entry.date >= cutoff)
          .map(publicEntry)
          .reverse()
          .slice(0, 365);
        return jsonResponse({
          today,
          profile: {
            consentAi: Boolean(profile.consentAi),
            reminderHour: profile.reminderHour,
            tz: profile.tz
          },
          entries
        });
      }

      if (url.pathname === '/api/entry') {
        const profile = await getProfile(env, userId);
        const entry = await storeEntry(env, userId, body, profile);
        if (!entry) return jsonResponse({ error: 'bad_mood' }, 400);
        return jsonResponse({ ok: true, entry: publicEntry(entry) });
      }

      if (url.pathname === '/api/profile') {
        const profile = await getProfile(env, userId);
        if (typeof body.consentAi === 'boolean') profile.consentAi = body.consentAi;
        if (Number.isInteger(body.reminderHour) && body.reminderHour >= 0 && body.reminderHour <= 23) {
          profile.reminderHour = body.reminderHour;
        }
        if (typeof body.tz === 'string' && body.tz) {
          try {
            new Intl.DateTimeFormat('en-CA', { timeZone: body.tz }).format(new Date());
            profile.tz = body.tz;
          } catch {
            return jsonResponse({ error: 'bad_tz' }, 400);
          }
        }
        await saveProfile(env, userId, profile);
        return jsonResponse({
          ok: true,
          profile: {
            consentAi: Boolean(profile.consentAi),
            reminderHour: profile.reminderHour,
            tz: profile.tz
          }
        });
      }

      if (url.pathname === '/api/report') {
        const period = ['week', 'month', 'year'].includes(body.period) ? body.period : 'week';
        const data = await buildReportData(env, userId, period, await getProfile(env, userId));
        if (!data) return jsonResponse({ stats: null });
        return jsonResponse({
          stats: {
            count: data.stats.count,
            avgMood: data.stats.avgMood,
            avgEnergy: data.stats.avgEnergy,
            lowDays: data.stats.lowDays
          },
          usedAi: data.usedAi,
          report: data.report
        });
      }

      if (url.pathname === '/api/support') {
        const [support, partner] = await Promise.all([
          getStarTotals(env),
          getOrCreatePartner(env, userId)
        ]);
        return jsonResponse({
          stars: { total: support.total || 0, count: support.count || 0, lastAt: support.lastAt || null },
          partner: partner ? partnerSummary(env, partner) : null,
          amounts: STAR_AMOUNTS
        });
      }

      if (url.pathname === '/api/donate') {
        const amount = Number(body.amount);
        if (!STAR_AMOUNTS.includes(amount)) return jsonResponse({ error: 'bad_amount' }, 400);
        const invoiceLink = await createStarsInvoiceLink(env, userId, amount);
        if (!invoiceLink) return jsonResponse({ error: 'invoice_failed' }, 502);
        return jsonResponse({ ok: true, invoiceLink, amount });
      }

      return jsonResponse({ error: 'not_found' }, 404);
    }
    if (url.pathname === '/setup') {
      if (!env.BOT_SECRET_TOKEN || request.headers.get('x-setup-token') !== env.BOT_SECRET_TOKEN) {
        return new Response('Unauthorized', { status: 401 });
      }
      const ok = await setupWebhook(env, url.searchParams.get('url'));
      const info = await tg(env, 'getWebhookInfo', {});
      const me = await tg(env, 'getMe', {});
      const menu = await tg(env, 'getChatMenuButton', {});
      return new Response(JSON.stringify({
        ok,
        url: env.WEBHOOK_URL,
        pending: info?.result?.pending_update_count,
        lastError: info?.result?.last_error_message || null,
        bot: me?.result?.username || null,
        menuButton: menu?.result?.type || null,
        allowedUpdates: info?.result?.allowed_updates || [],
        appUrl: env.MINI_APP_URL,
        hasCustomServer: info?.result?.has_custom_certificate
      }), {
        status: ok ? 200 : 502,
        headers: { 'content-type': 'application/json' }
      });
    }
    if (url.pathname !== '/webhook') {
      return new Response('Not found', { status: 404 });
    }
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }
    const provided = request.headers.get('x-telegram-bot-api-secret-token');
    if (!env.BOT_SECRET_TOKEN || provided !== env.BOT_SECRET_TOKEN) {
      return new Response('Unauthorized', { status: 401 });
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return new Response('Bad JSON', { status: 400 });
    }

    try {
      await handleUpdate(env, update);
    } catch (error) {
      console.error('handleUpdate error:', error);
    }
    return new Response('OK', { status: 200 });
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(scheduled(event, env));
  }
};
