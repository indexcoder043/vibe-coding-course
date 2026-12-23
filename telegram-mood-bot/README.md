# Vibe Mood Bot / Бот настроения

Личный Telegram-дневник настроения: ежедневные отметки, заметки, итоги за неделю/месяц/год и мягкие рекомендации. Работает **бесплатно** на Cloudflare Workers + KV + Workers AI.

## Уже запущено

- Бот: [@forketreaper_bot](https://t.me/forketreaper_bot)
- Лендинг: https://indexcoder043.github.io/vibe-coding-course/mood-bot.html
- Worker: `https://vibe-mood-bot.vibe-mood-bot.workers.dev`
- Mini App: `https://vibe-mood-bot.vibe-mood-bot.workers.dev/app` — открывается кнопкой **«📊 Дневник»** в меню бота.
- Вебхук зарегистрирован, выполнены `setMyCommands`, `setMyShortDescription`, `setMyDescription`, `setChatMenuButton` (`web_app`).
- Первым, кто напишет боту `/start`, становится единственным владельцем.

## Mini App (5 экранов + игра)

Одно SPA-приложение (`src/miniapp.html`) с нижней панелью вкладок:

1. **Сегодня** — отметка настроения 1–5, энергия 1–5, теги, заметка; сохранение через `POST /api/entry`.
2. **История** — список отметок за неделю / месяц / год (`POST /api/entries`).
3. **Отчёты** — статистика + ИИ-разбор (`POST /api/report`), переключатель согласия на ИИ (`POST /api/profile`).
4. **Игры** — хаб из трёх спокойных игр (работают **офлайн**, без бэкенда):
   - **Блок-пазл** в стиле Block Blast: поле 8×8, 3 случайные фигуры, перетаскивание (фигура следует за пальцем, подсветка совпадает с постановкой), выбор нажатием + тап по клетке, очистка полных строк/столбцов, **комбо-множитель** за серию очисток, счёт и рекорд в `localStorage` (`moodGameBest`), кнопка «Заново».
   - **Дыхание 4–7–8** — анимированный круг (вдох 4 с, задержка 7 с, выдох 8 с), счётчик циклов и времени.
   - **Пузырьки** — 36 пузырьков, лопаются с анимацией и появляются снова; счётчик за сессию и общий в `localStorage` (`moodBubblesPopped`).
5. **Поддержать** — пожертвования **звёздами Telegram** (15 / 50 / 100 / 250 / 500 ⭐ через `Telegram.WebApp.openInvoice` и `POST /api/donate`), итог по донатам, **партнёрская программа** (персональная ссылка, копирование/шаринг, статистика переходов/приглашённых/донатов/звёзд/вознаграждения 20%), кнопки **Boosty** (`https://boosty.to/indexcoder793`) и «Поделиться ботом».

В интерфейсе: анимации вкладок, выбора настроения/тегов, сохранения отметки, появления карточек истории (stagger), count-up статистики, shimmer-скелетон при загрузке отчёта, анимации постановки/очистки линий/комбо/проигрыша; при `prefers-reduced-motion` анимации отключаются.

Технические детали:

- Авторизация: Telegram передаёт `initData`, Worker проверяет HMAC-SHA256 с `BOT_TOKEN` и сверяет `user.id` с владельцем из KV (`requireOwner`). Чужие/невалидные запросы получают `401/403`.
- Все API-методы — `POST` с JSON-телом `{ initData, ... }`:
  - `/api/entries` `{ period }` → `{ today, profile: { consentAi, reminderHour, tz }, entries }`
  - `/api/entry` `{ mood, energy, tags, note }` — сохранить/обновить отметку за сегодня
  - `/api/report` `{ period }` → `{ stats, usedAi, report }`
  - `/api/profile` `{ consentAi?, reminderHour?, tz? }` → `{ profile }`
  - `/api/support` `{}` → `{ stars: { total, count, lastAt }, partner: { code, link, botLink, clicks, starts, donations, stars, earned, rate }, amounts }`
  - `/api/donate` `{ amount }` → `{ ok, invoiceLink, amount }` — счёт XTR через `createInvoiceLink`, оплата открывается в Telegram
- **Звёзды Telegram (XTR):** платежи идут без платёжного провайдера (`provider_token: ''`, `currency: 'XTR'`). Вебхук обрабатывает `pre_checkout_query` (`answerPreCheckoutQuery`) и `message.successful_payment`: пишет запись `donation:*`, обновляет `support:stars`, благодарит плательщика, уведомляет владельца и начисляет партнёрскую комиссию. В `/setup` входит `allowed_updates: ['message', 'callback_query', 'pre_checkout_query']` — после обновления кода вызовите `/setup` ещё раз.
- **Партнёрская программа:** `/partner` (в боте и в Mini App) создаёт код (`partner:<code>` + `partnerCode:<userId>`). Ссылка `https://<worker>/r/<code>` считает переход и ведёт на лендинг `?ref=<code>`, где все ссылки на бота получают `?start=ref_<code>`. При `/start ref_<code>` новый пользователь закрепляется за партнёром (`ref:<userId>`), и с каждого его звёздного доната партнёру начисляется **20%** (`earned`). Выплаты — по договорённости (Bot API не переводит Stars между пользователями). Гости не получают доступ к дневнику, но могут поддержать проект и участвовать в партнёрке.
- AI-разбор доступен только владельцу и только при включённом `consentAi`; без согласия отчёт считается по правилам.
- Кнопки `/support`, `/donate`, `/partner` и `/app` в боте; Boosty и звёзды также в `/start`, `/help` и Mini App.
- Тема Mini App следует `colorScheme` Telegram (тёмная/светлая фиолетовая палитра).
- Чтобы переустановить меню/описания после смены URL или текстов: вызовите `/setup` с заголовком `x-setup-token`.

## Промо-материалы

- Исходники обложки и макета-скриншота: `promo/cover.html` (1200×630) и `promo/screenshot.html` (1080×1350).
- Готовые файлы: `assets/mood-bot-og.png`, `assets/mood-bot-screenshot.png`.
- Тексты постов для Telegram/VK/Boosty и чек-лист BotFather: `promo/PROMO.md`.

## Что умеет

- `/mood` — кнопки настроения 1–5, энергии 1–5, теги (`сон`, `работа`, `спорт`, `общение`, `деньги`, `здоровье`) и поле для заметки.
- `/app` — открыть Mini App (кнопка меню **«📊 Дневник»**).
- `/support` — поддержать проект: Boosty и звёзды Telegram.
- `/donate` — меню пожертвования звёздами (⭐ 15 / 50 / 100 / 250 / 500), счёт XTR приходит в чат.
- `/partner` — партнёрская программа: личная ссылка, статистика переходов/приглашённых/донатов и вознаграждения 20% ⭐.
- `/week`, `/month`, `/year` — итоги: средние оценки, лучший/худший день, частые темы и 3 конкретных действия.
- `/note` — добавить заметку к отметке за сегодня.
- `/time 21`, `/tz Europe/Moscow` — время напоминания и часовой пояс.
- `/export` — скачать свои данные JSON, `/delete` — удалить всё.
- Раз в день бот сам напоминает; по воскресеньям присылает недельный итог, 1-го числа — месячный, 1 января — годовой.

ИИ-разбор включается отдельно кнопкой в `/start`. Если его выключить, отчёты считаются по простым правилам и заметки никуда не отправляются.

## Важно

- Бот **не читает** ваши личные сообщения и не «наблюдает» за вами — он работает только с отметками через `/mood`.
- Доступ есть только у одного человека: первым, кто напишет `/start`, становится владельцем. Остальные пользователи могут только поддержать проект звёздами/на Boosty и участвовать в партнёрской программе.
- Бот не ставит диагнозов и не заменяет специалиста. Если низкое настроение держится несколько дней, он мягко предлагает обратиться за помощью.
- Всё хранится в вашем Cloudflare KV. Команды `/export` и `/delete` дают полный контроль над данными.

## Бесплатные лимиты

Cloudflare Free sufficient для одного пользователя: Workers, KV и Workers AI have free quotas; банковская карта не требуется. Модель по умолчанию — `@cf/mistral/mistral-small-3.1-24b-instruct`. Её можно заменить в `wrangler.toml`.

## Установка (один раз)

### 1. Создайте Telegram-бота

Напишите [@BotFather](https://t.me/BotFather):

```
/newbot
```

Скопируйте выданный токен вида `123456:ABC...`.

### 2. Подготовьте окружение

Нужен Node.js 20+ (LTS): https://nodejs.org/

В папке `telegram-mood-bot`:

```bash
npm install
npx wrangler login
```

`wrangler login` откроет браузер — войдите в свой Cloudflare-аккаунт.

### 3. Создайте KV-хранилище

```bash
npx wrangler kv namespace create MOOD_KV
```

Wrangler напечатает `id = "..."`. Вставьте его в `wrangler.toml` вместо `REPLACE_WITH_YOUR_KV_NAMESPACE_ID`.

### 4. Запишите секреты

Придумайте случайную строку-секрет (например, через PowerShell: `[guid]::NewGuid()`):

```bash
npx wrangler secret put BOT_TOKEN
npx wrangler secret put BOT_SECRET_TOKEN
```

- `BOT_TOKEN` — токен от BotFather.
- `BOT_SECRET_TOKEN` — любая случайная строка, её Telegram будет присылать в заголовке вебхука.

### 5. Задеплойте

```bash
npx wrangler deploy
```

Wrangler покажет адрес вида:

```
https://vibe-mood-bot.<ваш-аккаунт>.workers.dev
```

### 6. Подключите вебхук

Обычно это **не нужно**: Worker сам регистрирует вебхук при первом cron-запуске (раз в час) — достаточно просто задеплоить код. Если хочется сразу, вызовите защищённый endpoint (секрет уже лежит в Wrangler):

```
GET https://vibe-mood-bot.vibe-mood-bot.workers.dev/setup
Header: x-setup-token: <BOT_SECRET_TOKEN>
```

В ответе будет `{"ok":true,...}` — вебхук, `allowed_updates` (`message`, `callback_query`, `pre_checkout_query`) и список команд зарегистрированы. Endpoint автоматически возвращает `getWebhookInfo` и `getMe` для проверки.

Ручной способ (если ваша сеть блокирует Cloudflare, но открыт Telegram API):

```
https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=https://vibe-mood-bot.vibe-mood-bot.workers.dev/webhook&secret_token=<BOT_SECRET_TOKEN>
```

### 7. Проверьте в Telegram

Откройте [@forketreaper_bot](https://t.me/forketreaper_bot), отправьте `/start`, нажмите «🤖 Разрешить ИИ», затем `/mood`, `/week`.

## Обновление кода

```bash
npx wrangler deploy
```

Вебхук и секреты остаются прежними.

## Логи и диагностика

```bash
npx wrangler tail
```

Поток логов покажет ошибки Telegram API или Workers AI.

## Структура

```text
telegram-mood-bot/
├── src/index.js       # весь бот: вебхук, команды, KV, ИИ, cron, API Mini App
├── src/miniapp.html   # SPA на 5 вкладок + 3 мини-игры (блок-пазл, дыхание, пузырьки)
├── promo/             # исходники обложки/скриншота и тексты постов
├── wrangler.toml      # конфигурация Workers, KV, AI и cron
├── package.json
└── README.md
```

Лицензия: MIT (как и весь репозиторий).
