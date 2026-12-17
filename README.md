# ventasgroup.kz

Сайт Ventas Group: аренда премиум автомобилей с водителем в Астане. 5 языков (RU основной, KZ, EN, ZH, JA), страница на каждую модель, ИИ-консультант, цены в USD/CNY/JPY по курсу НБ РК.

## Как обновлять
Все тексты, цены и машины правятся в `_build/` и пересобираются одной командой:

```
python3 _build/build.py
```

- `_build/data.py` — машины, цены (в тенге), контакты, партнёры
- `_build/i18n.py` — все тексты на 5 языках
- `assets/site.css`, `assets/site.js`, `assets/chat.js` — оформление и скрипты
- `api/chat.js` — ИИ-чат (Vercel AI Gateway, модель меняется переменной `AI_MODEL`)
- `api/rates.js` — курс валют (Нацбанк РК, запасной источник open.er-api.com)

Сгенерированные файлы (`index.html`, `kz/`, `en/`, `zh/`, `ja/`, `cars/`, `sitemap.xml`, `robots.txt`, `llms.txt`, `api/_kb.js`) руками не править.

## ИИ-чат — бесплатно
Без настроек чат отвечает встроенным консультантом (`api/_local.js`): подбирает машины по запросу, показывает карточки и собирает заявку в WhatsApp. Ничего не стоит.

Чтобы чат стал «умным», добавьте в Vercel (Settings → Environment Variables) бесплатный ключ, карта не нужна:
- `GROQ_API_KEY` — ключ с console.groq.com (бесплатный план)
- `GEMINI_API_KEY` — ключ с aistudio.google.com (бесплатный план), используется, если Groq недоступен

Когда бесплатный лимит заканчивается, чат сам переключается на встроенного консультанта.

## Telegram-бот отчётов и панель статистики
- Панель: https://ventas-group.vercel.app/stats/ (пароль — переменная `STATS_PASSWORD`). Исходник `_build/stats.html`, собирается в `stats/index.html`.
- Бот: `api/tg.js`. После добавления `TG_BOT_TOKEN` открыть `https://ventas-group.vercel.app/api/tg/?setup=1&key=ПАРОЛЬ` — включает вебхук, кнопки, описание и аватар.
- Чтобы получать отчёты, отправьте боту пароль панели. Сюда же приходят заявки из ИИ-чата.
- Учёт посетителей: `api/hit.js` (скрипт в `assets/site.js`), база Upstash Redis (`KV_REST_API_URL`, `KV_REST_API_TOKEN`), ключи с приставкой `vg:`.

Необязательно:
- `TG_CHAT_ID` — дополнительный чат для отчётов и заявок
- `USE_VERCEL_AI=1` — платный Vercel AI Gateway (нужна карта в Vercel)
