# Vibe Coding Course / Курс по вайбкодингу

A friendly, beginner-focused mini-course website about **vibe coding** — building apps and websites with AI using clear prompts and small iterations.

Дружелюбный мини-сайт для новичков про **вайбкодинг** — создание сайтов и приложений с помощью ИИ через понятные промпты и небольшие итерации.

## 🌐 Live site / Сайт

- GitHub Pages: https://indexcoder043.github.io/vibe-coding-course/
- Repository: https://github.com/indexcoder043/vibe-coding-course

## ✨ Features / Возможности

- Bilingual content: **English / Русский** (language switcher in the top-right corner)
- Beginner-friendly tone and structure
- 5 practical lessons on vibe coding
- Ready-to-copy prompt templates
- Mini practice challenge ("build your first project in 30 minutes")
- Progress tracker for lessons (saved in `localStorage`)
- Responsive design with a **dark purple theme by default** and a light theme toggle (saved in `localStorage`)
- SEO-ready: bilingual titles/descriptions, Open Graph and Twitter cards, favicon, JSON-LD `Course`, `robots.txt` and `sitemap.xml`
- Companion private Telegram mood bot with notes, AI digests, a 5-tab Mini App (check-in, history, AI reports, game hub with Block Blast-style puzzle, 4-7-8 breathing and bubble pop, Telegram Stars donations, 20% partner program and Boosty support) — `telegram-mood-bot/`, free Cloudflare Workers
- Dedicated bilingual landing page for the bot: **[mood-bot.html](https://indexcoder043.github.io/vibe-coding-course/mood-bot.html)** with cover, screenshot and direct links to the bot and Boosty
- Pure static site: no build tools, no dependencies

## 📚 What's inside / Что внутри

- What vibe coding is
- How to get started
- 5 lessons:
  1. Define the goal and context
  2. Write prompts that get good code
  3. Iterate, debug, improve
  4. Work with existing code
  5. Check, polish, and publish
- Prompt templates
- Common beginner mistakes
- Mini practice

## 🗂 Project structure / Структура проекта

```text
.
├── index.html    # Page markup, SEO metadata, theme bootstrap
├── mood-bot.html # Bilingual landing page for the Telegram mood bot
├── styles.css    # Styles (light + dark purple theme, responsive layout)
├── script.js     # Language switch, theme switch, progress, copy buttons
├── assets/
│   ├── favicon.svg
│   ├── og-image.png          # 1200x630 social preview (course)
│   ├── mood-bot-og.png       # 1200x630 cover (mood bot)
│   └── mood-bot-screenshot.png # 1080x1350 promo screenshot
├── robots.txt
├── sitemap.xml
├── telegram-mood-bot/   # Private mood bot (Cloudflare Workers + AI)
│   ├── src/index.js
│   ├── src/miniapp.html
│   ├── promo/           # Cover/screenshot sources, post drafts
│   ├── wrangler.toml
│   └── README.md
├── README.md     # Project info
└── LICENSE       # MIT license
```

## 🚀 Run locally / Запуск локально

No build step required.

1. Clone the repository
2. Open `index.html` in your browser

```bash
git clone https://github.com/<your-username>/vibe-coding-course.git
cd vibe-coding-course
# then open index.html
```

## 🛠 Customize / Как адаптировать

- Edit text/content in `index.html` and `script.js` (translations live in `script.js`)
- Adjust colors and layout in `styles.css`
- Add new lessons or prompt templates by copying existing blocks

## 📄 License / Лицензия

This project is open source under the [MIT License](./LICENSE).

## 💜 Donations / Донаты

A **Support** section (`#support`) is on the site, and the donate button already points to your live Boosty page: `https://boosty.to/indexcoder793`. To change it later:

1. Sign up at https://boosty.to/ (email/phone; a passport is not needed to register a creator page)
2. Set up your donation page and payout method (bank card, including Russian cards; payouts in RUB)
3. The `href` of `#donateLink` in `index.html` is already set to the live page: `https://boosty.to/indexcoder793`
4. Commit and push — GitHub Pages will publish the update automatically

Boosty allows supporters to pay in RUB, including from Russia, and withdraw earnings to a Russian bank card/account. For USD/international payouts Ko-fi (PayPal/Stripe) may be better, but availability and verification requirements depend on the country.

На сайте уже есть раздел **Поддержать / Support** (`#support`), а кнопка ведёт на вашу страницу: `https://boosty.to/indexcoder793`. Чтобы изменить ссылку позже:

1. Зарегистрируйтесь на https://boosty.to/ (почта/телефон; паспорт для регистрации страницы не требуется)
2. Настройте приём донатов и вывод денег на российскую карту/счёт (выплаты в рублях)
3. `href` у `#donateLink` в `index.html` уже указывает на вашу страницу: `https://boosty.to/indexcoder793`
4. Закоммитьте и запушьте — GitHub Pages опубликует обновление автоматически

Boosty подходит для приёма оплат в рублях, в том числе из России, и вывода на карту/счёт. Для международных выплат в долларах можно рассмотреть Ko-fi (PayPal/Stripe), но доступность и требования верификации зависят от страны.

## 🔍 Search visibility / Находимость в поиске

Technical SEO is already in place: language-aware `<title>` and description, `canonical`, `hreflang` for `?lang=en` / `?lang=ru`, Open Graph/Twitter cards, favicon, JSON-LD Course markup, `robots.txt`, and `sitemap.xml`.

Site: https://indexcoder043.github.io/vibe-coding-course/
Sitemap: https://indexcoder043.github.io/vibe-coding-course/sitemap.xml

To get indexed (one-time, needs your Google/Microsoft accounts):

1. Open https://search.google.com/search-console and add the site as a **URL-prefix property**.
2. Verify ownership with the **HTML file** method: download the suggested `googleXXXX.html` file from Search Console, commit it to the repo root, push, then click *Verify*. (An HTML-tag or DNS method also works if you prefer.)
3. Open https://www.bing.com/webmasters and add the same site. Verify via **import from Google Search Console**, HTML file, or meta tag.
4. Submit `https://indexcoder043.github.io/vibe-coding-course/sitemap.xml` in both tools.
5. Wait a few days to two weeks — Google/Bing decide when to index. You can then request indexing for the main URL manually in Search Console.

Техническая SEO-база уже готова: заголовки и описания для RU/EN, `canonical`, `hreflang` для `?lang=en` / `?lang=ru`, карточки для соцсетей, favicon, разметка Course, `robots.txt` и `sitemap.xml`.

Чтобы сайт начали находить в поиске (делается один раз, нужны ваши аккаунты):

1. Зайдите в https://search.google.com/search-console и добавьте сайт как **свойство с префиксом URL**.
2. Подтвердите права через **HTML-файл**: скачайте предложенный `googleXXXX.html`, положите в корень репозитория, запушьте и нажмите *Проверить*. Можно также подтвердить мета-тегом или DNS.
3. Добавьте сайт в https://www.bing.com/webmasters и подтвердите права (импортом из Google, HTML-файлом или мета-тегом).
4. В обоих сервисах отправьте ссылку на `sitemap.xml`: https://indexcoder043.github.io/vibe-coding-course/sitemap.xml
5. Обычно индексация занимает несколько дней — иногда до двух недель. В Search Console можно вручную запросить индексацию главной страницы.
