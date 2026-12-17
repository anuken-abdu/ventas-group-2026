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

## Переменные окружения Vercel (необязательные)
- `TG_BOT_TOKEN`, `TG_CHAT_ID` — дублировать заявки из ИИ-чата в Telegram
- `AI_MODEL` — другая модель для чата (по умолчанию `anthropic/claude-haiku-5.5`)
- `AI_GATEWAY_API_KEY` — нужен только если сайт размещён не на Vercel
