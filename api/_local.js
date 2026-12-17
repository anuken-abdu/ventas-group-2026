// Встроенный консультант без внешнего ИИ: бесплатно, работает всегда.
// Понимает типовые запросы на 5 языках, подбирает машины (карточки [[car:slug]]) и собирает заявку <lead>.
import { KB } from './_kb.js';

const R = {
  airport: /аэропорт|аэрапорт|прил[её]т|рейс|вылет|вокзал|әуежай|airport|flight|terminal|pick ?up|机场|接机|航班|空港|出迎え|フライト/i,
  wedding: /свадь|(^|[^а-яёәғқңөұүһі])той(?!от)|невест|жених|wedding|bride|婚礼|婚车|結婚|ウェディング/i,
  group: /делегац|групп|корпоратив|форум|конференц|мероприят|саммит|делегация|(^|[^а-яёәғқңөұүһі])топ(қа|ты|пен)?([^а-яёәғқңөұүһі]|$)|іс-шара|delegation|group|event|conference|forum|代表团|团体|会议|活动|視察|団体|イベント|会議/i,
  price: /цен|стоим|сколько|прайс|почем|баға|қанша|құн|price|cost|how much|rate|价格|多少钱|费用|料金|いくら|値段/i,
  fleet: /как(ие|ой) (машин|авто)|автопарк|модел|какие есть|қандай көлік|fleet|which cars|what cars|models|车型|有什么车|車両|どんな車|車種/i,
  day: /весь день|на день|полный день|сутки|12 час|күні бойы|full day|whole day|all day|全天|包车|1日|一日|貸切/i,
  thanks: /спасибо|рахмет|thank|谢谢|ありがとう/i,
  hello: /^(привет|здравствуй|добрый|салем|сәлем|hello|hi|hey|你好|こんにちは)/i,
  date: /\d{1,2}[./]\d{1,2}|\d{1,2}:\d{2}|\d{1,2}\s*(янв|фев|мар|апр|ма[яй]|июн|июл|авг|сен|окт|ноя|дек|қаң|ақп|нау|сәу|мам|мау|шіл|там|қыр|қаз|қар|жел)|сегодня|завтра|послезавтра|бүгін|ертең|today|tomorrow|tonight|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d|\d{1,2}(st|nd|rd|th)?\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|月\s*\d|\d+\s*[日号]|今天|明天|今日|明日|(^|\s)(в|к)\s*\d{1,2}(\s|$|[.,:])|\d{1,2}\s*(am|pm|утра|вечера|дня)/i,
};
const PAX = /(\d{1,2})\s*(человек|чел|пассажир|гост|персон|адам|жолаушы|people|persons|pax|passengers|guests|人|名|位)|нас\s*(\d{1,2})|бізге?\s*(\d{1,2})|we are\s*(\d{1,2})/i;

const CAR_KEYS = {
  'mercedes-s-class-w223': /w223|223|s[- ]?class|s-класс|эска|майбах|s级|sクラス/i,
  'mercedes-s-class-w222': /w222|222/i,
  'toyota-camry-80': /camry\s*80|камри\s*80/i,
  'toyota-camry-75': /camry\s*7[05]|камри\s*7[05]/i,
  'lexus-lx-600': /lx\s*600|лх\s*600/i,
  'lexus-lx-570': /lx\s*570|лх\s*570/i,
  'toyota-land-cruiser-300': /(land cruiser|крузак|ленд крузер|lc|陆地巡洋舰|ランクル|ランドクルーザー)\s*300|lc300/i,
  'toyota-land-cruiser-200': /(land cruiser|крузак|ленд крузер|lc|陆地巡洋舰|ランクル|ランドクルーザー)\s*200|lc200/i,
  'mercedes-v-class': /v[- ]?class|v-класс|вито|виано|минивэн|минивен|v级|vクラス|ミニバン/i,
  'mercedes-sprinter': /sprinter|спринтер|микроавтобус|бус|中巴|スプリンター|マイクロバス/i,
};
const GENERIC = { camry: /camry|камри|凯美瑞|カムリ/i, lexus: /lexus|лексус|雷克萨斯|レクサス/i, cruiser: /land cruiser|крузак|ленд крузер|陆地巡洋舰|ランクル/i };

function car(slug) { return KB.cars.find((c) => c.slug === slug); }
function kzt(n) { return n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸'; }

const T = {
  ru: {
    hello: 'Здравствуйте! Помогу подобрать автомобиль с водителем в Астане. Подскажите, куда и когда нужна машина и сколько будет пассажиров?',
    thanks: 'Пожалуйста! Если появятся вопросы — пишите, а заявку можно отправить в WhatsApp прямо отсюда.',
    pick: { airport: 'Для встречи в аэропорту подойдут эти автомобили.', wedding: 'Для свадьбы чаще всего выбирают эти автомобили.', group: 'Для делегаций и групп подойдут эти автомобили.', day: 'На целый день (12 часов) подойдут эти автомобили.', price: 'Цены по подходящим автомобилям — в карточках ниже.', fleet: 'В автопарке 10 моделей: седаны, внедорожники, минивэны и микроавтобусы. Ниже популярные варианты.', car: 'Фото и цены этого автомобиля — в карточке ниже.', any: 'Вот подходящие варианты.' },
    pax: (n, s) => `На ${n} пассажиров лучше всего подойдёт ${s}.`,
    from: (h, t) => `Аренда с водителем — от ${h} в час, трансфер из аэропорта — от ${t}.`,
    askDate: 'На какую дату и время нужна машина и какой маршрут?',
    askPax: 'Сколько будет пассажиров?',
    ready: 'Отлично, всё записал. Нажмите кнопку ниже — заявка уйдёт в WhatsApp, менеджер подтвердит машину и точную стоимость.',
    lead: 'Здравствуйте! Заявка с сайта',
    big: 'Для групп больше 16 человек дадим несколько машин — менеджер соберёт колонну.',
  },
  kz: {
    hello: 'Сәлеметсіз бе! Астанада жүргізушімен көлік таңдауға көмектесемін. Көлік қайда және қашан керек, неше жолаушы болады?',
    thanks: 'Оқасы жоқ! Сұрақ болса жазыңыз, өтінімді осы жерден WhatsApp-қа жіберуге болады.',
    pick: { airport: 'Әуежайдан қарсы алуға мына көліктер лайық.', wedding: 'Тойға көбіне мына көліктерді таңдайды.', group: 'Делегациялар мен топтарға мына көліктер лайық.', day: 'Толық күнге (12 сағат) мына көліктер лайық.', price: 'Лайықты көліктердің бағалары төмендегі карточкаларда.', fleet: 'Автопаркте 10 модель бар: седандар, жол талғамайтындар, минивэндер және микроавтобустар. Төменде танымал нұсқалар.', car: 'Осы көліктің фотосы мен бағасы төмендегі карточкада.', any: 'Лайықты нұсқалар төменде.' },
    pax: (n, s) => `${n} жолаушыға ең қолайлысы — ${s}.`,
    from: (h, t) => `Жүргізушімен жалдау — сағаты ${h} бастап, әуежайдан трансфер — ${t} бастап.`,
    askDate: 'Көлік қай күні, қай уақытта керек және маршрут қандай?',
    askPax: 'Неше жолаушы болады?',
    ready: 'Тамаша, бәрін жазып алдым. Төмендегі батырманы басыңыз — өтінім WhatsApp-қа кетеді, менеджер көлік пен нақты бағаны растайды.',
    lead: 'Сәлеметсіз бе! Сайттан өтінім',
    big: '16-дан көп адамға бірнеше көлік береміз — менеджер колонна құрастырады.',
  },
  en: {
    hello: 'Hello! I will help you choose a car with a driver in Astana. Where and when do you need a car, and how many passengers?',
    thanks: 'You are welcome! Ask anything else, or send your request to WhatsApp right from here.',
    pick: { airport: 'For an airport pickup these cars work well.', wedding: 'For weddings clients usually choose these cars.', group: 'For delegations and groups these cars work well.', day: 'For a full day (12 hours) these cars work well.', price: 'Prices for suitable cars are in the cards below.', fleet: 'Our fleet has 10 models: sedans, SUVs, minivans and minibuses. Popular options are below.', car: 'Photos and prices for this car are in the card below.', any: 'Here are suitable options.' },
    pax: (n, s) => `For ${n} passengers the best fit is the ${s}.`,
    from: (h, t) => `Rates with a driver start from ${h} per hour, airport transfers from ${t}.`,
    askDate: 'What date and time do you need the car, and what is the route?',
    askPax: 'How many passengers will there be?',
    ready: 'Great, I have everything. Tap the button below to send the request to WhatsApp; a manager will confirm the car and the exact price.',
    lead: 'Hello! Request from the website',
    big: 'For groups over 16 people we provide several cars; a manager will arrange a convoy.',
  },
  zh: {
    hello: '您好！我可以帮您挑选阿斯塔纳带司机的车辆。请问您什么时间、在哪里用车，有几位乘客？',
    thanks: '不客气！如有其他问题请随时提问，也可以直接通过WhatsApp提交预订。',
    pick: { airport: '机场接机推荐以下车型。', wedding: '婚礼用车客户通常选择以下车型。', group: '代表团和团体推荐以下车型。', day: '全天（12小时）包车推荐以下车型。', price: '合适车型的价格见下方卡片。', fleet: '我们共有10款车型：轿车、越野车、商务MPV和中巴。下方是热门选择。', car: '该车型的照片和价格见下方卡片。', any: '以下是合适的选择。' },
    pax: (n, s) => `${n}位乘客最适合选择${s}。`,
    from: (h, t) => `带司机租车每小时${h}起，机场接送${t}起。`,
    askDate: '请问用车日期、时间和路线是？',
    askPax: '请问有几位乘客？',
    ready: '好的，信息已记录。点击下方按钮即可通过WhatsApp提交预订，客户经理会确认车辆和准确价格。',
    lead: '您好！网站预订',
    big: '超过16人的团体我们会安排多辆车，由客户经理组织车队。',
  },
  ja: {
    hello: 'こんにちは。アスタナの運転手付きの車選びをお手伝いします。いつ、どこで車が必要で、何名様でしょうか？',
    thanks: 'どういたしまして。ほかにご質問があればどうぞ。ここからWhatsAppで予約を送ることもできます。',
    pick: { airport: '空港送迎には次の車がおすすめです。', wedding: '結婚式には次の車がよく選ばれます。', group: '視察団や団体には次の車がおすすめです。', day: '1日（12時間）貸切には次の車がおすすめです。', price: 'おすすめの車の料金は下のカードをご覧ください。', fleet: '車両は10モデル：セダン、SUV、ミニバン、マイクロバス。下は人気の車です。', car: 'この車の写真と料金は下のカードをご覧ください。', any: 'おすすめの車です。' },
    pax: (n, s) => `${n}名様なら${s}が最適です。`,
    from: (h, t) => `運転手付きで1時間${h}から、空港送迎は${t}からです。`,
    askDate: 'ご利用の日付、時間、ルートを教えてください。',
    askPax: '何名様でしょうか？',
    ready: 'ありがとうございます。下のボタンを押すとWhatsAppで予約が送信され、担当者が車と正確な料金を確認します。',
    lead: 'こんにちは。ウェブサイトからの予約',
    big: '16名を超える団体には複数台をご用意し、担当者が車列を手配します。',
  },
};

export function detectLang(text, fallback) {
  if (/[\u3040-\u30ff]/.test(text)) return 'ja';
  if (/[\u4e00-\u9fff]/.test(text)) return fallback === 'ja' ? 'ja' : 'zh';
  if (/[әғқңөұүһі]/i.test(text)) return 'kz';
  if (/[а-яё]/i.test(text)) return fallback === 'kz' ? 'kz' : 'ru';
  if (/[a-z]{3,}/i.test(text)) return 'en';
  return fallback || 'ru';
}

export function localReply({ lang, page, messages }) {
  const users = messages.filter((m) => m.role === 'user').map((m) => m.content);
  const last = users[users.length - 1] || '';
  const all = users.join('\n');
  const L = T[detectLang(last, lang)] || T.ru;

  const hasDate = R.date.test(all);
  const pm = all.match(PAX);
  const pax = pm ? +(pm[1] || pm[3] || pm[4] || pm[5]) : 0;
  const flags = Object.fromEntries(['airport', 'wedding', 'group', 'price', 'fleet', 'day'].map((k) => [k, R[k].test(all)]));

  // машины, названные клиентом (последнее сообщение важнее)
  let named = Object.keys(CAR_KEYS).filter((s) => CAR_KEYS[s].test(last));
  if (!named.length) {
    if (GENERIC.camry.test(last)) named = ['toyota-camry-80', 'toyota-camry-75'];
    else if (GENERIC.lexus.test(last)) named = ['lexus-lx-600', 'lexus-lx-570'];
    else if (GENERIC.cruiser.test(last)) named = ['toyota-land-cruiser-300', 'toyota-land-cruiser-200'];
  }
  // на странице модели — эта модель по умолчанию
  const pageCar = KB.cars.find((c) => page && page.includes('/cars/' + c.slug));

  if (users.length === 1 && R.thanks.test(last) && last.length < 30) return L.thanks;
  if (users.length === 1 && R.hello.test(last.trim()) && last.length < 25) return L.hello;

  let picks, intro;
  if (named.length) { picks = named; intro = L.pick.car; }
  else if (pax > 16) { picks = ['mercedes-sprinter', 'mercedes-v-class']; intro = L.big; }
  else if (pax > 7) { picks = ['mercedes-sprinter']; intro = L.pick.group; }
  else if (pax >= 5) { picks = ['mercedes-v-class', 'lexus-lx-600', 'toyota-land-cruiser-300']; intro = null; }
  else if (flags.wedding) { picks = ['mercedes-s-class-w223', 'lexus-lx-600', 'toyota-land-cruiser-300']; intro = L.pick.wedding; }
  else if (flags.group) { picks = ['mercedes-v-class', 'mercedes-sprinter', 'mercedes-s-class-w223']; intro = L.pick.group; }
  else if (flags.airport) { picks = ['toyota-camry-80', 'mercedes-s-class-w223', 'mercedes-v-class']; intro = L.pick.airport; }
  else if (flags.day) { picks = ['mercedes-s-class-w222', 'lexus-lx-570', 'mercedes-v-class']; intro = L.pick.day; }
  else if (pageCar) { picks = [pageCar.slug]; intro = L.pick.car; }
  else if (flags.price) { picks = ['toyota-camry-75', 'mercedes-s-class-w223', 'mercedes-v-class']; intro = L.pick.price; }
  else { picks = ['mercedes-s-class-w223', 'lexus-lx-600', 'mercedes-v-class']; intro = flags.fleet ? L.pick.fleet : L.pick.any; }
  picks = picks.slice(0, 3);

  const parts = [];
  const readyNow = !(!hasDate) && (flags.airport || flags.wedding || flags.group || flags.day || named.length || pax || pageCar);
  if (readyNow && users.length > 1) intro = null;
  if (pax >= 5 && pax <= 7 && !named.length) parts.push(L.pax(pax, car(picks[0]).name));
  else if (intro) parts.push(intro);
  if (flags.price && picks.length > 1) {
    const min = KB.cars.reduce((a, c) => (c.hour < a.hour ? c : a));
    const minT = Math.min(...KB.cars.map((c) => c.transfer));
    parts.push(L.from(kzt(min.hour), kzt(minT)));
  }

  const needDate = !hasDate, needPax = !pax && !named.length && !flags.group;
  let lead = '';
  if (!needDate && (flags.airport || flags.wedding || flags.group || flags.day || named.length || pax || pageCar)) {
    parts.push(L.ready);
    const chosen = named.length ? named.map((s) => car(s).name).join(', ') + '. ' : pax >= 5 && pax <= 16 ? car(picks[0]).name + '. ' : pageCar ? pageCar.name + '. ' : '';
    const told = users.slice(-4).join('; ').replace(/\s+/g, ' ').slice(0, 400);
    lead = `<lead>${L.lead}: ${chosen}${told}</lead>`;
  } else {
    parts.push(needDate ? L.askDate : '');
    if (needPax && !needDate) parts.push(L.askPax);
  }
  return parts.filter(Boolean).join(L === T.zh || L === T.ja ? '' : ' ') + '\n' + picks.map((s) => `[[car:${s}]]`).join('\n') + (lead ? '\n' + lead : '');
}
