/**
 * Vibe Coding Course - Interactivity
 * - Language switcher (EN/RU) with localStorage and ?lang= support
 * - Dark/light purple theme switcher with localStorage
 * - SEO metadata that follows the selected language
 * - Lesson progress tracker with localStorage
 * - Copy-to-clipboard for prompt templates
 * - Mobile nav toggle
 */

const translations = {
  en: {
    "nav.about": "About",
    "nav.lessons": "Lessons",
    "nav.prompts": "Prompts",
    "nav.practice": "Practice",
    "nav.moodbot": "Mood bot",
    "nav.support": "Support",
    "theme.toLight": "Switch to light theme",
    "theme.toDark": "Switch to dark theme",

    "hero.eyebrow": "A friendly course for beginners",
    "hero.title1": "Learn to build with AI,",
    "hero.title2": "one vibe at a time.",
    "hero.lead": "Vibe coding is a simple way to create apps and websites by describing what you want in plain language. This mini-course shows you how to start, write good prompts, and ship your first project with confidence.",
    "hero.ctaPrimary": "Start learning",
    "hero.ctaSecondary": "See prompt templates",
    "hero.stat1": "short lessons",
    "hero.stat2": "min first project",
    "hero.stat3": "things to build",
    "hero.mockTitle": "your AI helper",
    "hero.mockUser": "Make a simple personal website with a purple theme, an \"About me\" section, and a contact button.",
    "hero.mockAiLabel": "AI",
    "hero.mockAi": "Sure! I'll create a clean, responsive page with a soft purple palette. Here's the plan: structure the layout, add the sections, then style it...",
    "hero.mockCaption": "You describe the vibe. AI helps you build it.",

    "about.eyebrow": "The basics",
    "about.title": "What is vibe coding?",
    "about.lead": "It's a new, beginner-friendly way to build software. Instead of writing every line yourself, you guide an AI assistant with clear instructions and review the result together.",
    "about.card1Title": "You describe the goal",
    "about.card1Text": "Explain what you want in plain language. No need to know the \"right\" technical words to begin.",
    "about.card2Title": "AI helps you build",
    "about.card2Text": "The assistant writes code, suggests fixes, and explains things. You stay in control of the direction.",
    "about.card3Title": "You learn by doing",
    "about.card3Text": "Every small project teaches you something new. You grow your skills naturally, step by step.",

    "start.eyebrow": "Getting ready",
    "start.title": "How to start",
    "start.lead": "You don't need much. A curious mind and a few free tools are enough to build your first thing.",
    "start.step1Title": "Pick a small idea",
    "start.step1Text": "A personal page, a to-do list, a quiz, a landing page for a hobby. Small is perfect.",
    "start.step2Title": "Choose your tools",
    "start.step2Text": "A code editor (like VS Code), an AI assistant, and a browser to preview your result.",
    "start.step3Title": "Describe, then refine",
    "start.step3Text": "Start with a simple prompt, see what you get, then ask for changes. That's the vibe coding loop.",
    "start.mindsetTitle": "The right mindset",
    "start.mind1": "<strong>Be specific.</strong> The more details you give, the better the result.",
    "start.mind2": "<strong>Iterate.</strong> The first version is just a starting point — keep tweaking.",
    "start.mind3": "<strong>Ask questions.</strong> If you don't understand something, ask the AI to explain.",
    "start.mind4": "<strong>Have fun.</strong> Experimenting is how you learn the fastest.",

    "lessons.eyebrow": "The mini-course",
    "lessons.title": "5 lessons to get you going",
    "lessons.lead": "Read them in order, or jump to what you need. Each lesson is short and practical.",
    "lessons.progressLabel": "Your progress",
    "lessons.markDone": "Mark as done",
    "lessons.tipLabel": "Tip",

    "lessons.l1num": "Lesson 1",
    "lessons.l1tag": "Foundation",
    "lessons.l1title": "Define the goal and the context",
    "lessons.l1text": "A good result starts with a clear request. Say what you want to build, who it's for, and what \"done\" looks like. Mention the tools or tech you want to use if you have a preference.",
    "lessons.l1tip": "Think: \"What am I building? For whom? What should it include?\" Answer these three and your prompt is already strong.",

    "lessons.l2num": "Lesson 2",
    "lessons.l2tag": "Core skill",
    "lessons.l2title": "Write prompts that get good code",
    "lessons.l2text": "Be specific about the outcome, style, and constraints. Break big requests into smaller steps. Ask for one thing at a time when you're starting out.",
    "lessons.l2tip": "Instead of \"make a website,\" try \"make a one-page portfolio with a hero section, 3 project cards, and a contact form in a purple theme.\"",

    "lessons.l3num": "Lesson 3",
    "lessons.l3tag": "Workflow",
    "lessons.l3title": "Iterate: refine, debug, improve",
    "lessons.l3text": "The first result is rarely perfect — and that's normal. Tell the AI what to change, paste error messages, and describe what's wrong. Small iterations lead to great results.",
    "lessons.l3tip": "Useful follow-ups: \"Make the spacing bigger,\" \"This button doesn't work — here's the error,\" \"Keep the layout but change the colors.\"",

    "lessons.l4num": "Lesson 4",
    "lessons.l4tag": "Real world",
    "lessons.l4title": "Work with existing code",
    "lessons.l4text": "Real projects grow over time. Share the relevant file or snippet, explain how it behaves now, and say exactly what you want to change. Ask the AI to keep the rest untouched.",
    "lessons.l4tip": "\"In this file, change only the header so it has a language switcher. Don't rewrite the other sections.\"",

    "lessons.l5num": "Lesson 5",
    "lessons.l5tag": "Ship it",
    "lessons.l5title": "Check, polish, and publish",
    "lessons.l5text": "Before you share your project, test it on desktop and mobile, check the text, and make sure buttons and links work. Then publish it (for example, with GitHub Pages) and celebrate.",
    "lessons.l5tip": "Do a quick \"friend test\": can someone understand what your page is about in 5 seconds?",

    "prompts.eyebrow": "Copy & use",
    "prompts.title": "Prompt templates",
    "prompts.lead": "Steal these starters and fill in the blanks. They work great for beginners.",
    "prompts.copy": "Copy",
    "prompts.copied": "Copied!",
    "prompts.p1title": "Build from scratch",
    "prompts.p1text": "Create a simple [type of project] for [who it's for].\nIt should include: [list 3-5 features].\nStyle: [colors/mood]. \nKeep the code beginner-friendly and explain the main parts.",
    "prompts.p2title": "Fix a problem",
    "prompts.p2text": "Something is not working in my project.\nWhat I expected: [what should happen].\nWhat actually happens: [what happens instead].\nHere's the error/message: [paste it].\nPlease explain the cause and fix it.",
    "prompts.p3title": "Improve a design",
    "prompts.p3text": "Make this page look more [modern/friendly/minimal].\nKeep the content the same, but improve the layout, spacing, and colors.\nUse a [color] accent. Make it responsive for mobile.",
    "prompts.p4title": "Explain the code",
    "prompts.p4text": "Explain this code to me like I'm a beginner.\nWhat does each part do?\nWhat should I be careful about if I want to change it?",

    "mistakes.eyebrow": "Watch out for these",
    "mistakes.title": "Common beginner mistakes",
    "mistakes.lead": "Everyone makes them. Knowing them early saves you time and frustration.",
    "mistakes.m1title": "Being too vague",
    "mistakes.m1text": "\"Make me an app\" gives the AI little to work with. Add details about features, audience, and style.",
    "mistakes.m2title": "Asking for everything at once",
    "mistakes.m2text": "Big requests are harder to get right. Build in small steps and check each result.",
    "mistakes.m3title": "Not reading the result",
    "mistakes.m3text": "Always look at what the AI produced. Run it, click around, and ask for fixes when something feels off.",
    "mistakes.m4title": "Giving up after the first try",
    "mistakes.m4text": "Iteration is the secret. The magic usually happens in follow-up messages, not the first one.",

    "practice.eyebrow": "Mini practice",
    "practice.title": "Build your first project in 30 minutes",
    "practice.lead": "Try this simple challenge. You'll learn more by doing it than by reading ten more articles.",
    "practice.s1": "Pick an idea: an \"About me\" page, a recipe card, or a mini landing page.",
    "practice.s2": "Write one clear prompt using the template above.",
    "practice.s3": "Ask the AI to build the first version.",
    "practice.s4": "Make 3 small improvements (text, color, layout).",
    "practice.s5": "Publish it and share the link with a friend.",
    "practice.cardTitle": "Your starter prompt",
    "practice.cardDesc": "Copy this, fill in the brackets, and paste it to your AI assistant:",
    "practice.promptText": "Create a one-page website about [your topic].\nAudience: [who will visit it].\nSections: hero with a title, 3 cards with key points, and a footer.\nStyle: friendly, modern, purple accent.\nMake it responsive and easy to read.",
    "practice.copyPrompt": "Copy this prompt",

    "support.eyebrow": "Support the project",
    "support.title": "If this course helped you",
    "support.lead": "This site is free and open source. If it saved you time or helped you build something, you can support it with a small donation. It really helps keep the project growing.",
    "support.point1": "Any amount is appreciated",
    "support.point2": "Quick and secure payment",
    "support.point3": "Works for supporters from different countries",
    "support.cardLabel": "Make a donation",
    "support.cardTitle": "Buy the creator a coffee",
    "support.cardText": "Your support helps create more beginner-friendly lessons and examples.",
    "support.button": "Support on Boosty",
    "support.note": "You'll be redirected to the creator's Boosty page. Any amount helps a lot. 💜",
    "support.altLabel": "Also works with:",

    "footer.tagline": "A friendly guide to building with AI. Made for beginners.",
    "footer.linksLabel": "On this page",
    "footer.projectLabel": "Project",
    "footer.github": "GitHub repository",
    "footer.moodbot": "Free Telegram mood bot",
    "footer.license": "Open source (MIT License)",
    "footer.made": "Built with good vibes."
  },

  ru: {
    "nav.about": "О курсе",
    "nav.lessons": "Уроки",
    "nav.prompts": "Промпты",
    "nav.practice": "Практика",
    "nav.moodbot": "Бот настроения",
    "nav.support": "Поддержать",
    "theme.toLight": "Переключить на светлую тему",
    "theme.toDark": "Переключить на тёмную тему",

    "hero.eyebrow": "Дружелюбный курс для новичков",
    "hero.title1": "Учись создавать с ИИ,",
    "hero.title2": "ловя правильный вайб.",
    "hero.lead": "Вайбкодинг — это простой способ создавать приложения и сайты, описывая желаемое обычными словами. Этот мини-курс покажет, как начать, писать хорошие промпты и уверенно запустить свой первый проект.",
    "hero.ctaPrimary": "Начать обучение",
    "hero.ctaSecondary": "Шаблоны промптов",
    "hero.stat1": "коротких урока",
    "hero.stat2": "минут до первого проекта",
    "hero.stat3": "идей для создания",
    "hero.mockTitle": "твой ИИ-помощник",
    "hero.mockUser": "Сделай простой личный сайт в фиолетовой теме, с разделом «Обо мне» и кнопкой для связи.",
    "hero.mockAiLabel": "ИИ",
    "hero.mockAi": "Конечно! Я создам аккуратную адаптивную страницу в мягкой фиолетовой палитре. Вот план: соберу структуру, добавлю секции, затем оформлю стили...",
    "hero.mockCaption": "Ты описываешь идею. ИИ помогает её собрать.",

    "about.eyebrow": "Основы",
    "about.title": "Что такое вайбкодинг?",
    "about.lead": "Это новый и понятный для новичков способ создавать программы. Вместо того чтобы писать каждую строку вручную, вы направляете ИИ-помощника понятными инструкциями и вместе доводите результат.",
    "about.card1Title": "Вы описываете цель",
    "about.card1Text": "Объясните, что хотите получить, простыми словами. Чтобы начать, не нужно знать «правильные» технические термины.",
    "about.card2Title": "ИИ помогает собрать",
    "about.card2Text": "Помощник пишет код, предлагает исправления и объясняет детали. Направление проекта остаётся под вашим контролем.",
    "about.card3Title": "Вы учитесь на практике",
    "about.card3Text": "Каждый маленький проект учит чему-то новому. Навыки растут естественно — шаг за шагом.",

    "start.eyebrow": "Подготовка",
    "start.title": "Как начать",
    "start.lead": "Многое не нужно. Любопытства и пары бесплатных инструментов достаточно, чтобы собрать что-то своё.",
    "start.step1Title": "Выберите маленькую идею",
    "start.step1Text": "Личная страница, список дел, квиз, лендинг про хобби. Маленький проект — идеальный старт.",
    "start.step2Title": "Подготовьте инструменты",
    "start.step2Text": "Редактор кода (например, VS Code), ИИ-помощник и браузер, чтобы видеть результат.",
    "start.step3Title": "Опишите и улучшайте",
    "start.step3Text": "Начните с простого промпта, посмотрите результат и попросите внести правки. Это и есть цикл вайбкодинга.",
    "start.mindsetTitle": "Правильный настрой",
    "start.mind1": "<strong>Будьте конкретны.</strong> Чем больше деталей, тем лучше результат.",
    "start.mind2": "<strong>Итерируйте.</strong> Первая версия — это только начало, продолжайте улучшать.",
    "start.mind3": "<strong>Задавайте вопросы.</strong> Если что-то непонятно — попросите ИИ объяснить.",
    "start.mind4": "<strong>Получайте удовольствие.</strong> Эксперименты — самый быстрый способ учиться.",

    "lessons.eyebrow": "Мини-курс",
    "lessons.title": "5 уроков для уверенного старта",
    "lessons.lead": "Читайте по порядку или переходите к нужному. Каждый урок короткий и практичный.",
    "lessons.progressLabel": "Ваш прогресс",
    "lessons.markDone": "Отметить как готово",
    "lessons.tipLabel": "Совет",

    "lessons.l1num": "Урок 1",
    "lessons.l1tag": "Основа",
    "lessons.l1title": "Определите цель и контекст",
    "lessons.l1text": "Хороший результат начинается с понятного запроса. Опишите, что вы хотите сделать, для кого это и как выглядит «готово». Если есть предпочтения по инструментам или технологиям — укажите их.",
    "lessons.l1tip": "Подумайте: «Что я делаю? Для кого? Что должно быть внутри?» Ответы на эти три вопроса уже делают промпт сильным.",

    "lessons.l2num": "Урок 2",
    "lessons.l2tag": "Ключевой навык",
    "lessons.l2title": "Пишите промпты, которые дают хороший код",
    "lessons.l2text": "Будьте конкретны в результате, стиле и ограничениях. Разбивайте большие запросы на маленькие шаги. В начале просите делать что-то одно за раз.",
    "lessons.l2tip": "Вместо «сделай сайт» попробуйте: «сделай одностраничное портфолио с hero-блоком, 3 карточками проектов и формой контактов в фиолетовой теме».",

    "lessons.l3num": "Урок 3",
    "lessons.l3tag": "Процесс",
    "lessons.l3title": "Итерируйте: уточняйте, исправляйте, улучшайте",
    "lessons.l3text": "Первый результат редко бывает идеальным — и это нормально. Говорите ИИ, что поменять, вставляйте ошибки и описывайте, что работает не так. Маленькие итерации дают отличный результат.",
    "lessons.l3tip": "Полезные фразы: «Сделай отступы больше», «Эта кнопка не работает — вот ошибка», «Оставь структуру, но поменяй цвета».",

    "lessons.l4num": "Урок 4",
    "lessons.l4tag": "Реальная работа",
    "lessons.l4title": "Работайте с существующим кодом",
    "lessons.l4text": "Реальные проекты растут со временем. Покажите нужный файл или фрагмент, объясните, как всё работает сейчас, и скажите, что именно нужно изменить. Попросите не трогать остальное.",
    "lessons.l4tip": "«В этом файле измени только шапку, добавив переключатель языка. Остальные секции не переписывай».",

    "lessons.l5num": "Урок 5",
    "lessons.l5tag": "Запуск",
    "lessons.l5title": "Проверьте, отполируйте и опубликуйте",
    "lessons.l5text": "Перед тем как делиться проектом, проверьте его на компьютере и телефоне, перечитайте текст и убедитесь, что кнопки и ссылки работают. Затем опубликуйте (например, через GitHub Pages) и отпразднуйте.",
    "lessons.l5tip": "Сделайте быстрый «тест друга»: можно ли понять, о чём страница, за 5 секунд?",

    "prompts.eyebrow": "Копируй и используй",
    "prompts.title": "Шаблоны промптов",
    "prompts.lead": "Берите эти заготовки и подставляйте своё. Для новичков они работают отлично.",
    "prompts.copy": "Копировать",
    "prompts.copied": "Скопировано!",
    "prompts.p1title": "Создать с нуля",
    "prompts.p1text": "Создай простой [тип проекта] для [для кого он].\nОн должен включать: [список из 3-5 функций].\nСтиль: [цвета/настроение].\nСделай код понятным для новичка и объясни основные части.",
    "prompts.p2title": "Исправить проблему",
    "prompts.p2text": "В моём проекте что-то не работает.\nЧто я ожидал(а): [что должно происходить].\nЧто происходит на самом деле: [что происходит вместо этого].\nВот ошибка/сообщение: [вставьте].\nПожалуйста, объясни причину и исправь.",
    "prompts.p3title": "Улучшить дизайн",
    "prompts.p3text": "Сделай эту страницу более [современной/дружелюбной/минималистичной].\nСодержание оставь тем же, но улучши расположение, отступы и цвета.\nИспользуй [цвет] как акцент. Сделай адаптив под мобильные.",
    "prompts.p4title": "Объяснить код",
    "prompts.p4text": "Объясни этот код так, будто я новичок.\nЧто делает каждая часть?\nНа что мне быть осторожным(ой), если я захочу это изменить?",

    "mistakes.eyebrow": "Осторожно",
    "mistakes.title": "Частые ошибки новичков",
    "mistakes.lead": "Их совершают все. Если знать о них заранее, можно сэкономить время и нервы.",
    "mistakes.m1title": "Слишком размытый запрос",
    "mistakes.m1text": "«Сделай мне приложение» даёт ИИ мало опоры. Добавьте детали о функциях, аудитории и стиле.",
    "mistakes.m2title": "Просить всё сразу",
    "mistakes.m2text": "Большие запросы сложнее выполнить хорошо. Собирайте маленькими шагами и проверяйте каждый результат.",
    "mistakes.m3title": "Не смотреть на результат",
    "mistakes.m3text": "Всегда проверяйте, что сделал ИИ. Запустите, покликайте и попросите исправить то, что не нравится.",
    "mistakes.m4title": "Сдаваться после первой попытки",
    "mistakes.m4text": "Секрет — в итерациях. Магия обычно случается в следующих сообщениях, а не в первом.",

    "practice.eyebrow": "Мини-практика",
    "practice.title": "Соберите первый проект за 30 минут",
    "practice.lead": "Попробуйте этот простой челлендж. На практике вы научитесь больше, чем прочитав ещё десять статей.",
    "practice.s1": "Выберите идею: страница «Обо мне», карточка рецепта или мини-лендинг.",
    "practice.s2": "Напишите один понятный промпт по шаблону выше.",
    "practice.s3": "Попросите ИИ собрать первую версию.",
    "practice.s4": "Сделайте 3 маленьких улучшения (текст, цвет, расположение).",
    "practice.s5": "Опубликуйте и поделитесь ссылкой с другом.",
    "practice.cardTitle": "Ваш стартовый промпт",
    "practice.cardDesc": "Скопируйте, заполните скобки и вставьте в чат с ИИ-помощником:",
    "practice.promptText": "Создай одностраничный сайт на тему [ваша тема].\nАудитория: [кто будет заходить].\nСекции: hero с заголовком, 3 карточки с ключевыми пунктами и футер.\nСтиль: дружелюбный, современный, фиолетовый акцент.\nСделай адаптивным и удобным для чтения.",
    "practice.copyPrompt": "Скопировать промпт",

    "support.eyebrow": "Поддержка проекта",
    "support.title": "Если курс помог вам",
    "support.lead": "Этот сайт бесплатный и с открытым кодом. Если он сэкономил вам время или помог собрать что-то своё — вы можете поддержать его небольшим донатом. Это правда помогает проекту расти.",
    "support.point1": "Любая сумма важна",
    "support.point2": "Быстрая и безопасная оплата",
    "support.point3": "Подходит для людей из разных стран",
    "support.cardLabel": "Сделать донат",
    "support.cardTitle": "Угостите автора кофе",
    "support.cardText": "Ваша поддержка помогает создавать больше понятных уроков и примеров для новичков.",
    "support.button": "Поддержать на Boosty",
    "support.note": "Вы перейдёте на страницу автора в Boosty. Любая сумма очень помогает. 💜",
    "support.altLabel": "Также подойдут:",

    "footer.tagline": "Дружелюбный гид по созданию проектов с ИИ. Для новичков.",
    "footer.linksLabel": "На этой странице",
    "footer.projectLabel": "Проект",
    "footer.github": "Репозиторий на GitHub",
    "footer.moodbot": "Бесплатный бот настроения",
    "footer.license": "Открытый исходный код (MIT License)",
    "footer.made": "Сделано с хорошим вайбом."
  }
};
const SITE_URL = 'https://indexcoder043.github.io/vibe-coding-course/';

const SEO_META = {
  en: {
    title: 'Learn Vibe Coding Free — Build Your First AI Project in 30 Minutes | Vibe Coding Course',
    description: 'A free beginner mini-course: learn to prompt AI, build your first website in 30 minutes, and ship it. 5 short lessons, prompt templates, RU/EN.',
    ogTitle: 'Learn Vibe Coding Free — Build Your First AI Project in 30 Minutes',
    ogDescription: '5 short lessons, prompt templates and a 30-minute practice. Free, open source, EN/RU.',
    locale: 'en_US'
  },
  ru: {
    title: 'Вайбкодинг для новичков — первый проект с ИИ за 30 минут | Бесплатный курс',
    description: 'Бесплатный мини-курс для новичков: 5 коротких уроков, шаблоны промптов и практика — собери первый сайт с ИИ за 30 минут.',
    ogTitle: 'Вайбкодинг для новичков — первый проект с ИИ за 30 минут',
    ogDescription: '5 коротких уроков, шаблоны промптов и практика. Бесплатно, с открытым кодом, RU/EN.',
    locale: 'ru_RU'
  }
};

function getInitialLanguage() {
  // ?lang= lets search engines index both language versions directly
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  if (urlLang && translations[urlLang]) return urlLang;
  const saved = localStorage.getItem('vibe-lang');
  if (saved && translations[saved]) return saved;
  const browserLang = (navigator.language || '').toLowerCase();
  return browserLang.startsWith('ru') ? 'ru' : 'en';
}

let currentLang = getInitialLanguage();

function applyTranslations(lang) {
  const normalized = translations[lang] ? lang : 'en';
  const dict = translations[normalized];
  const seo = SEO_META[normalized];
  const pageUrl = SITE_URL + '?lang=' + normalized;
  document.documentElement.lang = normalized;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const value = dict[key];
    if (typeof value !== 'string') return;

    // Use innerHTML for strings that intentionally contain markup (e.g. <strong>, <span>)
    if (value.includes('<')) {
      el.innerHTML = value;
    } else {
      el.textContent = value;
    }
  });

  // Translated ARIA labels (e.g. theme toggle)
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    const value = dict[key];
    if (typeof value === 'string') el.setAttribute('aria-label', value);
  });

  // Update toggle button states
  document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
    const isActive = btn.getAttribute('data-lang') === normalized;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  // Language-aware title, description and social preview cards
  document.title = seo.title;
  const setMeta = (selector, attr, value) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };
  setMeta('meta[name="description"]', 'content', seo.description);
  setMeta('#ogTitle', 'content', seo.ogTitle);
  setMeta('#ogDescription', 'content', seo.ogDescription);
  setMeta('#ogUrl', 'content', pageUrl);
  setMeta('#ogLocale', 'content', seo.locale);
  setMeta('#twitterTitle', 'content', seo.ogTitle);
  setMeta('#twitterDescription', 'content', seo.ogDescription);
  setMeta('#canonicalLink', 'href', pageUrl);

  // Reflect the language in the address bar so both versions are crawlable
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('lang') !== normalized) {
      url.searchParams.set('lang', normalized);
      window.history.replaceState(null, '', url.toString());
    }
  } catch (e) {
    // Ignore in restricted contexts (e.g. local file preview)
  }

  // Update copy button labels to match current language (respect "copied" state briefly)
  document.querySelectorAll('.copy-btn[data-copy-target]').forEach((btn) => {
    if (btn.classList.contains('copied')) return;
    const label = btn.querySelector('[data-i18n]');
    if (label) label.textContent = dict['prompts.copy'] || 'Copy';
  });
  const copyPromptBtn = document.querySelector('.copy-btn-large[data-copy-target] span[data-i18n]');
  if (copyPromptBtn && !copyPromptBtn.closest('.copied')) {
    copyPromptBtn.textContent = dict['practice.copyPrompt'] || 'Copy this prompt';
  }

  localStorage.setItem('vibe-lang', normalized);
  currentLang = normalized;
}

function setupLanguageSwitcher() {
  document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      if (lang && translations[lang]) {
        applyTranslations(lang);
      }
    });
  });
}

/* ---------------------------
   Dark / light theme switcher
--------------------------- */
function setupThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;

  const syncButton = () => {
    const isLight = document.documentElement.dataset.theme === 'light';
    const key = isLight ? 'theme.toDark' : 'theme.toLight';
    const label = (translations[currentLang] || translations.en)[key];
    btn.setAttribute('data-i18n-aria', key);
    btn.setAttribute('aria-label', label);
    btn.title = label;
  };

  syncButton();

  btn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('vibe-theme', next);
    } catch (e) {
      // Ignore storage errors (private mode / local file)
    }
    syncButton();
  });
}

/* ---------------------------
   Lesson progress
--------------------------- */
const PROGRESS_KEY = 'vibe-progress';

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveProgress(doneIds) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(doneIds));
}

function updateProgressUI() {
  const checkboxes = Array.from(document.querySelectorAll('.lesson-checkbox[data-lesson-id]'));
  const doneIds = checkboxes.filter(cb => cb.checked).map(cb => cb.getAttribute('data-lesson-id'));

  // Update counter
  const counter = document.getElementById('progressCount');
  if (counter) counter.textContent = String(doneIds.length);

  // Toggle card state
  checkboxes.forEach((cb) => {
    const card = cb.closest('.lesson-card');
    if (card) card.classList.toggle('is-done', cb.checked);
  });

  saveProgress(doneIds);
}

function setupProgress() {
  const saved = new Set(loadProgress());
  const checkboxes = document.querySelectorAll('.lesson-checkbox[data-lesson-id]');

  checkboxes.forEach((cb) => {
    const id = cb.getAttribute('data-lesson-id');
    cb.checked = saved.has(id);
    cb.addEventListener('change', updateProgressUI);
  });

  updateProgressUI();
}

/* ---------------------------
   Copy to clipboard
--------------------------- */
async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

function showCopiedState(btn) {
  const dict = translations[currentLang] || translations.en;
  const labelSpan = btn.querySelector('[data-i18n]');
  const originalKey = labelSpan ? labelSpan.getAttribute('data-i18n') : null;
  const originalText = labelSpan ? labelSpan.textContent : btn.textContent;

  btn.classList.add('copied');
  if (labelSpan) {
    labelSpan.textContent = dict['prompts.copied'] || 'Copied!';
  }

  const feedback = document.getElementById('globalCopyFeedback');
  if (feedback && btn.classList.contains('copy-btn-large')) {
    feedback.textContent = currentLang === 'ru' ? 'Промпт скопирован в буфер обмена.' : 'Prompt copied to clipboard.';
  }

  setTimeout(() => {
    btn.classList.remove('copied');
    if (labelSpan && originalKey && translations[currentLang][originalKey]) {
      labelSpan.textContent = translations[currentLang][originalKey];
    } else if (labelSpan) {
      labelSpan.textContent = originalText;
    }
    if (feedback && btn.classList.contains('copy-btn-large')) {
      feedback.textContent = '';
    }
  }, 1600);
}

function setupCopyButtons() {
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;
      const text = target.innerText.trim();
      try {
        await copyText(text);
        showCopiedState(btn);
      } catch (err) {
        console.error('Copy failed', err);
        const feedback = document.getElementById('globalCopyFeedback');
        if (feedback) {
          feedback.textContent = currentLang === 'ru'
            ? 'Не удалось скопировать. Скопируйте вручную.'
            : 'Could not copy. Please copy manually.';
          setTimeout(() => { feedback.textContent = ''; }, 2000);
        }
      }
    });
  });
}

/* ---------------------------
   Mobile nav
--------------------------- */
function setupMobileNav() {
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mobileNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen
      ? (currentLang === 'ru' ? 'Закрыть меню' : 'Close menu')
      : (currentLang === 'ru' ? 'Открыть меню' : 'Open menu'));
  });

  // Close menu when a link is clicked
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });
}

/* ---------------------------
   Footer year
--------------------------- */
function setYear() {
  const y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
}

/* ---------------------------
   Init
--------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  setYear();
  setupLanguageSwitcher();
  setupMobileNav();
  setupCopyButtons();
  setupProgress();
  applyTranslations(currentLang);
  setupThemeToggle();
});
