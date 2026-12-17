// Встроенный консультант Ventas Group: бесплатно, без внешнего ИИ, на 5 языках.
// Отвечает на вопросы по сайту и нише (оплата, водители, аэропорт, делегации, курс, контакты),
// считает стоимость (часы, трансфер, день), сравнивает машины, показывает карточки [[car:slug]] и собирает заявку <lead>.
// Все факты — только с сайта (KB); чего нет на сайте — честно отправляет к менеджеру.
import { KB } from './_kb.js';

const CY = 'а-яёәғқңөұүһі';

/* ---------------- распознавание ---------------- */
const RX = {
  hello: /^(привет|здравств|добр(ый|ое|ого)|салем|сәлем|ассалау|hello|hi\b|hey|good (morning|day|evening)|你好|您好|こんにちは|こんばんは)/i,
  thanks: /спасибо|благодар|рахмет|thank|谢谢|多谢|ありがとう/i,
  bye: /до свидания|пока\b|сау бол|bye|再见|さようなら/i,
  airport: /аэропорт|аэрапорт|прил[её]т|прилета|рейс|вылет|вокзал|поезд|әуежай|airport|flight|terminal|railway|train station|机场|接机|送机|航班|火车站|空港|フライト|駅/i,
  wedding: new RegExp(`свадь|(^|[^${CY}])той(?!от)|невест|жених|выписк|юбиле|wedding|bride|婚礼|婚车|結婚|ウェディング`, 'i'),
  group: /делегац|групп|корпоратив|форум|конференц|мероприят|саммит|выставк|іс-шара|delegation|group|event|conference|forum|summit|exhibition|代表团|团体|会议|活动|峰会|視察|団体|イベント|会議|サミット/i,
  day: /весь день|на день|полный день|целый день|сутки|на сутки|12 час|күні бойы|толық күн|full day|whole day|all day|entire day|全天|包车|一天|1日|一日|貸切/i,
  price: /цен|стоим|сколько|прайс|почем|расц|тариф|баға|қанша|құн|price|cost|how much|rate|fee|tariff|价格|多少钱|费用|收费|料金|いくら|値段|価格/i,
  fleet: /как(ие|ой|ая) (у вас )?(машин|авто|модел)|какие у вас|какие есть|какие машины|что есть|автопарк|список|модели|все машины|қандай көлік|көліктер|fleet|which cars|what cars|models|car list|有什么车|哪些车|车型|車両|どんな車|車種|ラインナップ/i,
  compare: /отлича|разниц|лучше|сравн|(^|\s)или(\s|$)|vs\.?|versus|айырмашы|қайсысы|difference|better|compare|\bor\b|区别|哪个好|比较|还是|違い|比較|どちら/i,
  specs: /характерист|оснащ|двигател|мотор|салон|комплектац|wi-?fi|вай-?фай|багаж|чемодан|(^|\s)мест|вмест|сколько (человек|пассаж)|сипаттам|орын|specs|features|engine|interior|luggage|suitcase|seats|capacity|配置|发动机|行李|座位|几个人|装備|エンジン|荷物|座席|何人/i,
  pay: /оплат|налич|карт(ой|а\b|у\b)|kaspi|каспи|безнал|предоплат|төле|қолма-қол|\bpay|payment|cash|card|invoice|付款|支付|现金|刷卡|发票|支払|現金|カード|請求書/i,
  contract: /договор|юр(\.|идическ)|для компани|тоо\b|(^|\s)ип(\s|$)|закрыва|документ|шарт|заңды|contract|company|corporate|legal entity|documents|合同|公司|企业|契約|法人|書類/i,
  driver: /водител|шофер|шофёр|жүргізуш|driver|chauffeur|司机|ドライバー|運転手/i,
  lang: /язык|английск|китайск|японск|говорит|ағылшын|speak|english|chinese|japanese|language|说中文|会说|英语|语言|日本語|英語|中国語|話せ|言語/i,
  hours: /24\/?7|круглосут|ночью|ночн|рано утром|выходн|праздник|график|режим работ|тәулік|түнде|night|24 hours|weekend|holiday|working hours|夜间|24小时|周末|深夜|早朝|週末|営業時間/i,
  booking: /как (забронир|заказ|оформ)|бронир|заказать|оформить|брондау|тапсырыс|\bbook|reserve|reservation|预订|预约|怎么订|予約|申し込/i,
  advance: /заранее|за сколько|срочно|прямо сейчас|через час|алдын ала|шұғыл|in advance|how early|urgent|right now|asap|提前|马上|紧急|事前|急ぎ|今すぐ/i,
  currency: /курс|доллар|юан|иен|валют|usd|cny|jpy|бағам|exchange rate|dollar|yuan|\byen\b|currency|汇率|美元|人民币|日元|為替|ドル|人民元/i,
  contact: /контакт|телефон|номер|почт|email|e-mail|инстаграм|instagram|телеграм|telegram|ватсап|whatsapp|адрес|офис|байланыс|contact|phone|address|office|联系|电话|邮箱|地址|連絡|電話|住所/i,
  about: /о компании|кто вы|сколько лет|опыт|надежн|надёжн|отзыв|партн[её]р|клиент(ы|ов)|компания туралы|about (you|company)|who are you|experience|reliable|reviews|clients|partners|公司介绍|经验|客户|会社|実績|取引先/i,
  selfDrive: /без водител|сам(ому|а)? (за рул|вод|езд)|самостоятельно|жүргізушісіз|without (a )?driver|self[- ]drive|drive myself|自驾|不要司机|自分で運転|運転手なし/i,
  intercity: /межгород|в другой город|за город|област|алматы|караганд|бурабай|боровое|щучинск|кокшетау|павлодар|шымкент|қалааралық|intercity|another city|out of (the )?city|outside astana|borovoe|burabay|almaty|城际|外地|其他城市|郊外|他の都市|市外/i,
  child: /детск|кресл|бустер|реб[её]н|(^|\s)бала|child seat|baby seat|\bkids?\b|儿童座椅|孩子|チャイルドシート|子供/i,
  waiting: /ожидан|подожд|задерж|опоздан|күту|\bwait|delay|late\b|等待|延误|待機|遅延|遅れ/i,
  cancel: /отмен|перенес|перенос|бас тарт|cancel|reschedul|取消|改期|キャンセル|変更/i,
  decor: /украш|ленты|шар(ы|ик)|безендір|decorat|ribbon|装饰|彩带|装飾|リボン/i,
  sign: /табличк|встреч(а|у|ить) с имен|meet and greet|name sign|举牌|ネームボード/i,
  fuel: /бензин|топлив|что входит|входит ли|включено|жанармай|fuel|\bgas\b|included|extra charge|包含|包括|油费|含まれ|燃料|別料金/i,
  vip: /\bvip|вип|премиум|представит|элит|luxury|executive|premium|贵宾|豪华|高端|高級|エグゼクティブ/i,
  human: /менеджер|оператор|живой человек|позвоните мне|связаться|менеджермен|manager|human|operator|real person|call me|人工|客服|经理|担当者|オペレーター/i,
};
const PAX = /(\d{1,3})\s*(человек|чел\b|пассажир|гост|персон|адам|жолаушы|people|persons|pax|passengers|guests|ppl|人|名|位)|нас\s*(\d{1,3})|бізге?\s*(\d{1,3})|we are\s*(\d{1,3})|for\s*(\d{1,3})\s*(people|persons|pax|of us)/i;
const HRS = /(\d{1,2})\s*(часов|часа|час|ч(?![а-яё])|сағат|hours?|hrs?(?![a-z])|h(?![a-z])|小时|个小时|時間)/i;
const DATE = new RegExp([
  '\\d{1,2}[./]\\d{1,2}', '\\d{1,2}:\\d{2}',
  '\\d{1,2}\\s*(янв|фев|мар|апр|ма[яй]|июн|июл|авг|сен|окт|ноя|дек|қаң|ақп|нау|сәу|мам|мау|шіл|там|қыр|қаз|қар|жел)',
  'сегодня|завтра|послезавтра|бүгін|ертең|бүрсігүні|в (понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье)',
  'today|tomorrow|tonight|this (morning|evening|weekend)|next (week|monday|friday|saturday|sunday)|on (monday|tuesday|wednesday|thursday|friday|saturday|sunday)',
  '\\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?\\s*\\d', '\\d{1,2}(st|nd|rd|th)?\\s*(of\\s*)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)',
  '月\\s*\\d|\\d+\\s*月|\\d+\\s*[日号]|今天|明天|后天|今晚|今日|明日|明後日|今夜',
  '(^|\\s)(в|к)\\s*\\d{1,2}(\\s|$|[.,:])', '\\d{1,2}\\s*(am|pm|утра|вечера|дня|ночи)', '\\d{1,2}\\s*点', '\\d{1,2}\\s*時(?!間)',
].join('|'), 'i');

const CAR_KEYS = {
  'mercedes-s-class-w223': /w\s?223|\b223\b|майбах|maybach/i,
  'mercedes-s-class-w222': /w\s?222|\b222\b/i,
  'toyota-camry-80': /(camry|камри|凯美瑞|カムリ)\s*80/i,
  'toyota-camry-75': /(camry|камри|凯美瑞|カムリ)\s*7[05]/i,
  'lexus-lx-600': /(lx|лх|лекс\S*|雷克萨斯|レクサス)\s*600/i,
  'lexus-lx-570': /(lx|лх|лекс\S*|雷克萨斯|レクサス)\s*570/i,
  'toyota-land-cruiser-300': /(land cruiser|крузак\S*|ленд ?крузер\S*|lc|陆地巡洋舰|陆巡|ランクル|ランドクルーザー)\s*300|lc300/i,
  'toyota-land-cruiser-200': /(land cruiser|крузак\S*|ленд ?крузер\S*|lc|陆地巡洋舰|陆巡|ランクル|ランドクルーザー)\s*200|lc200/i,
  'mercedes-v-class': /v[- ]?class|v-класс|ви-класс|вито|виано|минивэн|минивен|v级|vクラス|ミニバン|minivan/i,
  'mercedes-sprinter': /sprinter|спринтер|микроавтобус|(^|\s)бус(\s|$)|автобус|minibus|\bbus\b|中巴|大巴|巴士|スプリンター|マイクロバス|バス/i,
};
const FAMILY = [
  [/s[- ]?class|s-класс|эска|мерс\S* s\b|s级|奔驰s|sクラス/i, ['mercedes-s-class-w223', 'mercedes-s-class-w222']],
  [/camry|камри|凯美瑞|カムリ/i, ['toyota-camry-80', 'toyota-camry-75']],
  [/lexus|лексус|(^|\s)лх(\s|$)|\blx\b|雷克萨斯|レクサス/i, ['lexus-lx-600', 'lexus-lx-570']],
  [/land cruiser|крузак|ленд ?крузер|陆地巡洋舰|陆巡|ランクル|ランドクルーザー/i, ['toyota-land-cruiser-300', 'toyota-land-cruiser-200']],
  [/мерседес|mercedes|(^|[^а-яё])мерс[а-яё]*|мерин|бенц|\bbenz\b|奔驰|メルセデス|ベンツ/i, ['mercedes-s-class-w223', 'mercedes-s-class-w222', 'mercedes-v-class']],
  [/тойота|toyota|丰田|トヨタ/i, ['toyota-land-cruiser-300', 'toyota-camry-80']],
  [/седан|sedan|轿车|セダン/i, ['mercedes-s-class-w223', 'toyota-camry-80', 'mercedes-s-class-w222']],
  [/внедорожник|джип|\bsuv\b|jeep|越野|ＳＵＶ/i, ['lexus-lx-600', 'toyota-land-cruiser-300', 'lexus-lx-570']],
  [/дешев|дешёв|недорог|бюджет|эконом|арзан|cheap|budget|affordable|便宜|实惠|安い|格安/i, ['toyota-camry-75', 'toyota-camry-80']],
  [/дорог|самый лучш|флагман|топов|қымбат|expensive|best car|flagship|最贵|最好|旗舰|高い|最高/i, ['mercedes-s-class-w223', 'lexus-lx-600']],
];

const car = (slug) => KB.cars.find((c) => c.slug === slug);
const fmt = (n) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₸';

/* ---------------- тексты ---------------- */
const T = {
  ru: {
    hello: 'Здравствуйте! Я консультант Ventas Group. Помогу выбрать автомобиль с водителем в Астане, посчитать стоимость и оформить заявку. Куда и когда нужна машина, сколько будет пассажиров?',
    thanks: 'Пожалуйста! Если что-то ещё нужно — спрашивайте, заявку можно отправить в WhatsApp прямо отсюда.',
    bye: 'Всего доброго! Будем рады видеть вас среди клиентов Ventas Group.',
    pick: { airport: 'Для встречи в аэропорту чаще всего берут эти автомобили.', wedding: 'Для свадьбы чаще всего выбирают эти автомобили.', group: 'Для делегаций и групп подойдут эти автомобили.', day: 'На целый день (12 часов) подойдут эти автомобили.', fleet: 'В автопарке 10 моделей: бизнес-седаны (S-Class W223 и W222, Camry 80 и 75), внедорожники (Lexus LX 600 и 570, Land Cruiser 300 и 200), минивэн V-Class и микроавтобус Sprinter на 16 мест. Ниже популярные варианты.' },
    pax: (n, s) => `На ${n} пассажиров лучше всего подойдёт ${s}.`,
    big: (n) => `На ${n} человек дадим несколько машин — например, Sprinter на 16 мест плюс V-Class, менеджер соберёт колонну и даст координатора.`,
    carLine: (c, cls, f) => `${c.name} — ${cls.toLowerCase()}, до ${c.seats} пассажиров и ${c.bags} чемоданов, от ${f(c.hour)} в час.`,
    feat: (c, list) => `В ${c.name}: ${list.map((x, i) => (i || true) && /^[А-ЯЁ][а-яё]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x).join(', ')}.`,
    calcH: (c, h, f) => `${c.name} на ${h} ч: ${h} × ${f(c.hour)} = ${f(c.hour * h)}.`,
    calcDayHint: (c, f) => `Если нужно 12 часов, выгоднее тариф «день» — ${f(c.day12h)}.`,
    calcT: (c, f) => `Трансфер на ${c.name} — ${f(c.transfer)}.`,
    cmp: (a, b, f) => `${a.name}: ${f(a.hour)} в час, до ${a.seats} пассажиров. ${b.name}: ${f(b.hour)} в час, до ${b.seats} пассажиров. ${a.hour >= b.hour ? a.name : b.name} — более статусный вариант, ${a.hour >= b.hour ? b.name : a.name} — дешевле.`,
    priceAll: (f) => `Цены с водителем: час — от ${f(8000)} (Camry 75) до ${f(40000)} (S-Class W223), трансфер — от ${f(10000)}, день (12 часов) — от ${f(80000)}.`,
    pay: 'Работаем по договору и безналичному расчёту: официальный договор, счёт и закрывающие документы, счёт готовим в тот же день. Другие способы оплаты (наличные, карта) уточнит менеджер.',
    contract: 'Да, работаем с компаниями: официальный договор, счёт, закрывающие документы, безналичный расчёт. Договор и счёт готовим в тот же день.',
    driver: 'Водители профессиональные: опыт работы с делегациями и VIP-гостями, деловой дресс-код, отлично знают город.',
    lang: 'Нужный язык укажите при заявке — менеджер подберёт водителя или координатора. Мы регулярно обслуживаем иностранные делегации: Китай, Турция, Корея, Иран, Ближний Восток.',
    hours: 'Работаем 24/7: ночные рейсы, ранние трансферы, срочная замена авто — на связи круглосуточно.',
    booking: 'Напишите дату, время, маршрут и число пассажиров — здесь в чате или в WhatsApp +7 706 666 00 10. Подберём свободную машину и назовём точную цену за 5 минут.',
    advance: 'Чем раньше, тем надёжнее — особенно на премиум-модели и даты форумов. Но работаем круглосуточно и часто подаём машину срочно: напишите время и место, менеджер скажет, что свободно.',
    currency: (r) => r ? `Курс Нацбанка РК на ${r.date}: 1 USD = ${r.USD} ₸, 1 CNY = ${r.CNY} ₸, 1 JPY = ${r.JPY} ₸. Цены установлены в тенге; на английской, китайской и японской версиях сайта они пересчитаны по этому курсу.` : 'Цены установлены в тенге; на английской, китайской и японской версиях сайта они пересчитываются по курсу Нацбанка РК на текущий день.',
    contact: 'Заказ авто: +7 706 666 00 10 (звонок и WhatsApp), сотрудничество: +7 707 777 38 85, почта ventasgroupkz@gmail.com, Instagram @ventas.group. Работаем 24/7.',
    about: 'Ventas Group 10 лет на рынке, собственный автопарк — более 50 машин бизнес и представительского класса. Обслуживали Astana International Forum 2025, саммит Китай — Центральная Азия 2025, юбилей BI GROUP; среди клиентов BI GROUP, ERG, QazaqGaz, Казахмыс, QazExpoCongress. Есть благодарственное письмо от Заместителя Премьер-Министра РК.',
    selfDrive: 'Мы сдаём автомобили только с водителем — без водителя аренды нет.',
    intercity: 'Основная работа — по Астане. Поездки за город и в другие города обсуждаются отдельно: напишите маршрут, менеджер скажет, возможно ли и сколько будет стоить.',
    child: 'Наличие детского кресла уточнит менеджер — укажите возраст ребёнка в заявке.',
    waiting: 'При встрече в аэропорту водитель ждёт рейс и следит за задержками. Условия платного ожидания в других случаях уточнит менеджер.',
    cancel: 'Условия переноса и отмены уточнит менеджер — напишите в WhatsApp +7 706 666 00 10.',
    decor: 'Украшение машины на свадьбу обсуждается с менеджером при заявке.',
    sign: 'Да, встречаем с табличкой, помогаем с багажом и ждём рейс.',
    fuel: 'В стоимость входит автомобиль с водителем. Что ещё включено в ваш маршрут, менеджер подтвердит вместе с точной ценой.',
    vip: 'Для VIP-гостей чаще всего берут Mercedes-Benz S-Class W223 или Lexus LX 600, для делегаций — V-Class и Sprinter. Водители с опытом VIP-обслуживания и деловым дресс-кодом.',
    human: 'Конечно: менеджер на связи 24/7 — +7 706 666 00 10 (звонок и WhatsApp).',
    unknown: 'Точно ответить на это может менеджер — он на связи 24/7 в WhatsApp +7 706 666 00 10. А я могу подобрать машину и посчитать стоимость: скажите, куда и когда нужна машина и сколько пассажиров.',
    askDate: 'На какую дату и время нужна машина и какой маршрут?',
    askPax: 'Сколько будет пассажиров?',
    ready: 'Отлично, всё записал. Нажмите кнопку ниже — заявка уйдёт в WhatsApp, менеджер подтвердит машину и точную стоимость.',
    lead: 'Здравствуйте! Заявка с сайта',
  },
  kz: {
    hello: 'Сәлеметсіз бе! Мен Ventas Group кеңесшісімін. Астанада жүргізушімен көлік таңдауға, бағасын есептеуге және өтінім беруге көмектесемін. Көлік қайда және қашан керек, неше жолаушы?',
    thanks: 'Оқасы жоқ! Тағы сұрақ болса жазыңыз, өтінімді осы жерден WhatsApp-қа жіберуге болады.',
    bye: 'Сау болыңыз! Ventas Group клиенттері арасында көруге қуаныштымыз.',
    pick: { airport: 'Әуежайдан қарсы алуға көбіне мына көліктерді алады.', wedding: 'Тойға көбіне мына көліктерді таңдайды.', group: 'Делегациялар мен топтарға мына көліктер лайық.', day: 'Толық күнге (12 сағат) мына көліктер лайық.', fleet: 'Автопаркте 10 модель: бизнес-седандар (S-Class W223 және W222, Camry 80 және 75), жол талғамайтындар (Lexus LX 600 және 570, Land Cruiser 300 және 200), V-Class минивэні және 16 орындық Sprinter. Төменде танымал нұсқалар.' },
    pax: (n, s) => `${n} жолаушыға ең қолайлысы — ${s}.`,
    big: (n) => `${n} адамға бірнеше көлік береміз — мысалы, 16 орындық Sprinter және V-Class, менеджер колонна құрып, үйлестіруші береді.`,
    carLine: (c, cls, f) => `${c.name} — ${cls.toLowerCase()}, ${c.seats} жолаушыға дейін, ${c.bags} чемодан, сағаты ${f(c.hour)} бастап.`,
    feat: (c, list) => `${c.name}: ${list.join(', ')}.`,
    calcH: (c, h, f) => `${c.name}, ${h} сағат: ${h} × ${f(c.hour)} = ${f(c.hour * h)}.`,
    calcDayHint: (c, f) => `12 сағат керек болса, «күн» тарифі тиімді — ${f(c.day12h)}.`,
    calcT: (c, f) => `${c.name} трансфері — ${f(c.transfer)}.`,
    cmp: (a, b, f) => `${a.name}: сағаты ${f(a.hour)}, ${a.seats} жолаушыға дейін. ${b.name}: сағаты ${f(b.hour)}, ${b.seats} жолаушыға дейін. ${a.hour >= b.hour ? a.name : b.name} — мәртебелірек, ${a.hour >= b.hour ? b.name : a.name} — арзанырақ.`,
    priceAll: (f) => `Жүргізушімен бағалар: сағаты ${f(8000)} (Camry 75) бастап ${f(40000)} (S-Class W223) дейін, трансфер — ${f(10000)} бастап, күн (12 сағат) — ${f(80000)} бастап.`,
    pay: 'Шарт және қолма-қол ақшасыз есеп бойынша жұмыс істейміз: ресми шарт, шот және жабу құжаттары, шотты сол күні дайындаймыз. Басқа төлем тәсілдерін менеджер нақтылайды.',
    contract: 'Иә, компаниялармен жұмыс істейміз: ресми шарт, шот, жабу құжаттары, қолма-қол ақшасыз есеп. Шарт пен шот сол күні дайын.',
    driver: 'Жүргізушілер кәсіби: делегациялармен және VIP-қонақтармен жұмыс тәжірибесі, іскери дресс-код, қаланы жақсы біледі.',
    lang: 'Қажетті тілді өтінімде көрсетіңіз — менеджер жүргізуші немесе үйлестіруші таңдайды. Шетелдік делегацияларға үнемі қызмет көрсетеміз.',
    hours: 'Тәулік бойы жұмыс істейміз: түнгі рейстер, ерте трансферлер, шұғыл ауыстыру.',
    booking: 'Күнін, уақытын, маршрутын және жолаушылар санын осы чатқа немесе WhatsApp +7 706 666 00 10 нөміріне жазыңыз. 5 минутта бос көлік пен нақты бағаны айтамыз.',
    advance: 'Неғұрлым ерте болса, соғұрлым сенімді, әсіресе премиум-модельдер мен форум күндеріне. Бірақ тәулік бойы жұмыс істейміз және жиі шұғыл береміз.',
    currency: (r) => r ? `ҚР Ұлттық банкінің ${r.date} бағамы: 1 USD = ${r.USD} ₸, 1 CNY = ${r.CNY} ₸, 1 JPY = ${r.JPY} ₸. Бағалар теңгемен белгіленген, ағылшын, қытай және жапон нұсқаларында осы бағаммен есептеледі.` : 'Бағалар теңгемен белгіленген, ағылшын, қытай және жапон нұсқаларында Ұлттық банк бағамымен есептеледі.',
    contact: 'Авто тапсырыс: +7 706 666 00 10 (қоңырау және WhatsApp), ынтымақтастық: +7 707 777 38 85, пошта ventasgroupkz@gmail.com, Instagram @ventas.group. Тәулік бойы.',
    about: 'Ventas Group нарықта 10 жыл, 50-ден астам меншікті бизнес және өкілдік класты көлік. Astana International Forum 2025, Қытай — Орталық Азия саммиті 2025 қызмет көрсеттік; клиенттер арасында BI GROUP, ERG, QazaqGaz, Қазақмыс.',
    selfDrive: 'Көліктерді тек жүргізушімен береміз — жүргізушісіз жалдау жоқ.',
    intercity: 'Негізгі жұмыс — Астана бойынша. Қала сыртына және басқа қалаларға сапарларды менеджер жеке талқылайды: маршрутты жазыңыз.',
    child: 'Балалар орындығын менеджер нақтылайды — өтінімде баланың жасын көрсетіңіз.',
    waiting: 'Әуежайда жүргізуші рейсті күтеді және кешігуді бақылайды. Басқа жағдайдағы ақылы күту шарттарын менеджер айтады.',
    cancel: 'Ауыстыру мен бас тарту шарттарын менеджер нақтылайды — WhatsApp +7 706 666 00 10.',
    decor: 'Тойға көлікті безендіруді өтінім кезінде менеджермен талқылайсыз.',
    sign: 'Иә, табличкамен қарсы аламыз, багажға көмектесеміз және рейсті күтеміз.',
    fuel: 'Бағаға жүргізушісі бар көлік кіреді. Маршрутыңызға тағы не кіретінін менеджер нақты бағамен бірге растайды.',
    vip: 'VIP-қонақтарға көбіне Mercedes-Benz S-Class W223 немесе Lexus LX 600, делегацияларға V-Class пен Sprinter алады.',
    human: 'Әрине: менеджер тәулік бойы байланыста — +7 706 666 00 10 (қоңырау және WhatsApp).',
    unknown: 'Бұған менеджер нақты жауап береді — WhatsApp +7 706 666 00 10, тәулік бойы. Ал мен көлік таңдап, бағасын есептей аламын: қайда, қашан және неше жолаушы?',
    askDate: 'Көлік қай күні, қай уақытта керек және маршрут қандай?',
    askPax: 'Неше жолаушы болады?',
    ready: 'Тамаша, бәрін жазып алдым. Төмендегі батырманы басыңыз — өтінім WhatsApp-қа кетеді, менеджер көлік пен нақты бағаны растайды.',
    lead: 'Сәлеметсіз бе! Сайттан өтінім',
  },
  en: {
    hello: 'Hello! I am the Ventas Group assistant. I can help you choose a car with a driver in Astana, estimate the price and send a booking request. Where and when do you need a car, and for how many passengers?',
    thanks: 'You are welcome! Ask anything else, or send your request to WhatsApp right from here.',
    bye: 'Goodbye, and welcome to Ventas Group any time.',
    pick: { airport: 'For an airport pickup clients usually choose these cars.', wedding: 'For weddings clients usually choose these cars.', group: 'For delegations and groups these cars work well.', day: 'For a full day (12 hours) these cars work well.', fleet: 'Our fleet has 10 models: business sedans (S-Class W223 and W222, Camry 80 and 75), SUVs (Lexus LX 600 and 570, Land Cruiser 300 and 200), the V-Class minivan and the 16-seat Sprinter. Popular options are below.' },
    pax: (n, s) => `For ${n} passengers the best fit is the ${s}.`,
    big: (n) => `For ${n} people we provide several cars, for example a 16-seat Sprinter plus a V-Class; a manager arranges the convoy and a coordinator.`,
    carLine: (c, cls, f) => `${c.name} (${cls}): up to ${c.seats} passengers and ${c.bags} suitcases, from ${f(c.hour)} per hour.`,
    feat: (c, list) => `The ${c.name} has: ${list.join(', ')}.`,
    calcH: (c, h, f) => `${c.name} for ${h} h: ${h} × ${f(c.hour)} = ${f(c.hour * h)}.`,
    calcDayHint: (c, f) => `For 12 hours the full-day rate is better: ${f(c.day12h)}.`,
    calcT: (c, f) => `A transfer in the ${c.name} costs ${f(c.transfer)}.`,
    cmp: (a, b, f) => `${a.name}: ${f(a.hour)} per hour, up to ${a.seats} passengers. ${b.name}: ${f(b.hour)} per hour, up to ${b.seats} passengers. The ${a.hour >= b.hour ? a.name : b.name} is the more prestigious choice, the ${a.hour >= b.hour ? b.name : a.name} is cheaper.`,
    priceAll: (f) => `Prices with a driver: from ${f(8000)} per hour (Camry 75) to ${f(40000)} (S-Class W223), transfers from ${f(10000)}, a full day (12 hours) from ${f(80000)}.`,
    pay: 'We work under contract with bank transfer: official contract, invoice and closing documents, invoice issued the same day. Other payment methods are confirmed by a manager.',
    contract: 'Yes, we work with companies: official contract, invoice, closing documents and bank transfer, prepared the same day.',
    driver: 'Our drivers are professionals with experience serving delegations and VIP guests, a business dress code and deep knowledge of the city.',
    lang: 'Tell us the language you need when booking and a manager will confirm a suitable driver or coordinator. We regularly serve foreign delegations from China, Turkey, Korea, Iran and the Middle East.',
    hours: 'We work 24/7: night flights, early transfers and urgent car replacement around the clock.',
    booking: 'Send the date, time, route and number of passengers here or on WhatsApp +7 706 666 00 10. We will offer an available car and the exact price within 5 minutes.',
    advance: 'The earlier, the safer, especially for premium models and forum dates. But we work 24/7 and often dispatch a car urgently: send the time and place.',
    currency: (r) => r ? `National Bank of Kazakhstan rate for ${r.date}: 1 USD = ${r.USD} ₸, 1 CNY = ${r.CNY} ₸, 1 JPY = ${r.JPY} ₸. Prices are set in tenge; the English, Chinese and Japanese pages convert them at this rate.` : 'Prices are set in tenge; the English, Chinese and Japanese pages convert them at the daily National Bank of Kazakhstan rate.',
    contact: 'Bookings: +7 706 666 00 10 (call and WhatsApp), partnerships: +7 707 777 38 85, email ventasgroupkz@gmail.com, Instagram @ventas.group. Open 24/7.',
    about: 'Ventas Group has 10 years on the market and its own fleet of more than 50 business and executive cars. We served the Astana International Forum 2025 and the China — Central Asia Summit 2025; clients include BI GROUP, ERG, QazaqGaz and Kazakhmys.',
    selfDrive: 'We rent cars only with a driver; self-drive rental is not available.',
    intercity: 'We mainly work in Astana. Trips out of the city or to other cities are discussed individually: send the route and a manager will confirm.',
    child: 'A manager will confirm a child seat; please mention the child\'s age in your request.',
    waiting: 'For airport pickups the driver tracks your flight and waits. Paid waiting terms in other cases are confirmed by a manager.',
    cancel: 'Rescheduling and cancellation terms are confirmed by a manager on WhatsApp +7 706 666 00 10.',
    decor: 'Wedding car decoration is discussed with a manager when booking.',
    sign: 'Yes, we meet you with a name sign, help with luggage and wait for your flight.',
    fuel: 'The price covers the car with a driver. A manager confirms what else is included for your route together with the exact price.',
    vip: 'For VIP guests clients usually choose the Mercedes-Benz S-Class W223 or Lexus LX 600, and the V-Class or Sprinter for delegations.',
    human: 'Of course: a manager is available 24/7 at +7 706 666 00 10 (call and WhatsApp).',
    unknown: 'A manager can answer this exactly on WhatsApp +7 706 666 00 10, 24/7. I can choose a car and estimate the price: where and when do you need it, and for how many passengers?',
    askDate: 'What date and time do you need the car, and what is the route?',
    askPax: 'How many passengers will there be?',
    ready: 'Great, I have everything. Tap the button below to send the request to WhatsApp; a manager will confirm the car and the exact price.',
    lead: 'Hello! Request from the website',
  },
  zh: {
    hello: '您好！我是Ventas Group的顾问。可以帮您挑选阿斯塔纳带司机的车辆、计算价格并提交预订。请问什么时间、在哪里用车，有几位乘客？',
    thanks: '不客气！如有其他问题请随时提问，也可以直接通过WhatsApp提交预订。',
    bye: '再见！欢迎随时联系Ventas Group。',
    pick: { airport: '机场接机客户通常选择以下车型。', wedding: '婚礼用车客户通常选择以下车型。', group: '代表团和团体推荐以下车型。', day: '全天（12小时）包车推荐以下车型。', fleet: '车队共10款车型：商务轿车（奔驰S级W223和W222、凯美瑞80和75）、越野车（雷克萨斯LX 600和570、陆地巡洋舰300和200）、奔驰V级商务车和16座Sprinter中巴。下方是热门选择。' },
    pax: (n, s) => `${n}位乘客最适合选择${s}。`,
    big: (n) => `${n}人我们会安排多辆车，例如16座Sprinter加V级，客户经理组织车队并配备协调员。`,
    carLine: (c, cls, f) => `${c.name}（${cls}）：最多${c.seats}位乘客、${c.bags}件行李，每小时${f(c.hour)}起。`,
    feat: (c, list) => `${c.name}配置：${list.join('、')}。`,
    calcH: (c, h, f) => `${c.name}用车${h}小时：${h} × ${f(c.hour)} = ${f(c.hour * h)}。`,
    calcDayHint: (c, f) => `如需12小时，全天价更划算：${f(c.day12h)}。`,
    calcT: (c, f) => `${c.name}单程接送${f(c.transfer)}。`,
    cmp: (a, b, f) => `${a.name}：每小时${f(a.hour)}，最多${a.seats}人。${b.name}：每小时${f(b.hour)}，最多${b.seats}人。${a.hour >= b.hour ? a.name : b.name}更显档次，${a.hour >= b.hour ? b.name : a.name}更实惠。`,
    priceAll: (f) => `带司机价格：每小时${f(8000)}（凯美瑞75）至${f(40000)}（S级W223），接送${f(10000)}起，全天（12小时）${f(80000)}起。`,
    pay: '我们支持签订合同和对公转账：正式合同、发票及结算文件，当天开具发票。其他支付方式请与客户经理确认。',
    contract: '可以，我们与企业合作：正式合同、发票、结算文件、对公转账，当天即可准备。',
    driver: '司机均为专业司机，有接待代表团和贵宾的经验，商务着装，熟悉城市道路。',
    lang: '预订时请注明所需语言，客户经理会为您确认合适的司机或协调员。我们多次接待中国代表团，包括2025中国—中亚峰会。',
    hours: '我们24小时服务：夜间航班、清晨接送、紧急换车。',
    booking: '请在此或通过WhatsApp +7 706 666 00 10发送日期、时间、路线和乘客人数，我们5分钟内为您匹配车辆并报价。',
    advance: '越早预订越稳妥，尤其是高端车型和论坛期间。但我们24小时服务，也经常紧急派车。',
    currency: (r) => r ? `哈萨克斯坦国家银行${r.date}汇率：1 USD = ${r.USD} ₸，1 CNY = ${r.CNY} ₸，1 JPY = ${r.JPY} ₸。价格以坚戈定价，英文、中文和日文页面按此汇率换算。` : '价格以坚戈定价，英文、中文和日文页面按哈萨克斯坦国家银行当日汇率换算。',
    contact: '预订用车：+7 706 666 00 10（电话和WhatsApp），商务合作：+7 707 777 38 85，邮箱ventasgroupkz@gmail.com，Instagram @ventas.group。24小时服务。',
    about: 'Ventas Group从业10年，自有车队50余辆商务及行政级车辆。曾服务2025阿斯塔纳国际论坛和2025中国—中亚峰会，客户包括BI GROUP、ERG、QazaqGaz、Kazakhmys。',
    selfDrive: '我们只提供带司机的租车服务，不提供自驾。',
    intercity: '我们主要在阿斯塔纳市内服务。出城或去其他城市需单独商议，请发送路线，客户经理会确认。',
    child: '儿童座椅请与客户经理确认，预订时请注明孩子年龄。',
    waiting: '机场接机时司机会跟踪航班并等候。其他情况下的等候费用请与客户经理确认。',
    cancel: '改期和取消条件请通过WhatsApp +7 706 666 00 10与客户经理确认。',
    decor: '婚车装饰可在预订时与客户经理商议。',
    sign: '是的，我们举牌接机，协助搬运行李，并等候航班。',
    fuel: '价格包含车辆和司机。您的路线还包含哪些内容，客户经理会连同准确价格一起确认。',
    vip: '贵宾接待通常选择奔驰S级W223或雷克萨斯LX 600，代表团选择V级和Sprinter。',
    human: '当然可以：客户经理24小时在线，+7 706 666 00 10（电话和WhatsApp）。',
    unknown: '这个问题客户经理可以准确回答，WhatsApp +7 706 666 00 10，24小时在线。我可以帮您选车和估价：请问什么时间、在哪里用车，几位乘客？',
    askDate: '请问用车日期、时间和路线是？',
    askPax: '请问有几位乘客？',
    ready: '好的，信息已记录。点击下方按钮即可通过WhatsApp提交预订，客户经理会确认车辆和准确价格。',
    lead: '您好！网站预订',
  },
  ja: {
    hello: 'こんにちは。Ventas Groupのアシスタントです。アスタナの運転手付きの車選び、料金の計算、予約のお手伝いをします。いつ、どこで、何名様でご利用ですか？',
    thanks: 'どういたしまして。ほかにご質問があればどうぞ。ここからWhatsAppで予約を送ることもできます。',
    bye: 'ありがとうございました。またのご利用をお待ちしております。',
    pick: { airport: '空港送迎には次の車がよく選ばれます。', wedding: '結婚式には次の車がよく選ばれます。', group: '視察団や団体には次の車がおすすめです。', day: '1日（12時間）貸切には次の車がおすすめです。', fleet: '車両は10モデル：ビジネスセダン（SクラスW223とW222、カムリ80と75）、SUV（レクサスLX 600と570、ランドクルーザー300と200）、Vクラスのミニバン、16人乗りスプリンター。下は人気の車です。' },
    pax: (n, s) => `${n}名様なら${s}が最適です。`,
    big: (n) => `${n}名様には複数台をご用意します。例えば16人乗りスプリンターとVクラス、担当者が車列とコーディネーターを手配します。`,
    carLine: (c, cls, f) => `${c.name}（${cls}）：乗客${c.seats}名まで、スーツケース${c.bags}個、1時間${f(c.hour)}から。`,
    feat: (c, list) => `${c.name}の装備：${list.join('、')}。`,
    calcH: (c, h, f) => `${c.name}を${h}時間：${h} × ${f(c.hour)} = ${f(c.hour * h)}。`,
    calcDayHint: (c, f) => `12時間なら1日料金がお得です：${f(c.day12h)}。`,
    calcT: (c, f) => `${c.name}の送迎は${f(c.transfer)}です。`,
    cmp: (a, b, f) => `${a.name}：1時間${f(a.hour)}、最大${a.seats}名。${b.name}：1時間${f(b.hour)}、最大${b.seats}名。${a.hour >= b.hour ? a.name : b.name}はより格上、${a.hour >= b.hour ? b.name : a.name}はお手頃です。`,
    priceAll: (f) => `運転手付き料金：1時間${f(8000)}（カムリ75）から${f(40000)}（SクラスW223）、送迎${f(10000)}から、1日（12時間）${f(80000)}から。`,
    pay: '契約書と銀行振込に対応しています。正式な契約書、請求書、各種書類をご用意し、請求書は当日発行します。その他の支払方法は担当者が確認します。',
    contract: 'はい、法人のお客様とは契約書、請求書、各種書類、銀行振込で取引しています。当日中にご用意します。',
    driver: 'ドライバーはプロで、視察団やVIPの送迎経験が豊富、ビジネスにふさわしい服装で市内の道路に精通しています。',
    lang: 'ご予約時に必要な言語をお知らせください。担当者が対応可能なドライバーまたはコーディネーターを確認します。',
    hours: '24時間対応です。深夜便、早朝送迎、緊急の車両交換にも対応します。',
    booking: '日付、時間、ルート、人数をここかWhatsApp +7 706 666 00 10にお送りください。5分以内に空き車両と正確な料金をご案内します。',
    advance: '早いほど確実です。特に高級モデルやフォーラム期間中は。24時間対応で、急ぎの配車も多くあります。',
    currency: (r) => r ? `カザフスタン国立銀行の${r.date}のレート：1 USD = ${r.USD} ₸、1 CNY = ${r.CNY} ₸、1 JPY = ${r.JPY} ₸。料金はテンゲで設定し、英語・中国語・日本語のページではこのレートで換算しています。` : '料金はテンゲで設定し、英語・中国語・日本語のページでは国立銀行の当日レートで換算しています。',
    contact: '予約：+7 706 666 00 10（電話・WhatsApp）、提携：+7 707 777 38 85、メール ventasgroupkz@gmail.com、Instagram @ventas.group。24時間対応。',
    about: 'Ventas Groupは創業10年、ビジネス・エグゼクティブクラスの車両を50台以上保有。アスタナ国際フォーラム2025、中国・中央アジアサミット2025で送迎を担当し、BI GROUP、ERG、QazaqGaz、Kazakhmysなどが取引先です。',
    selfDrive: '運転手付きのレンタルのみで、セルフドライブはありません。',
    intercity: '主にアスタナ市内で営業しています。市外や他都市への移動は個別にご相談ください。ルートをお送りいただければ担当者が確認します。',
    child: 'チャイルドシートは担当者が確認します。ご予約時にお子様の年齢をお知らせください。',
    waiting: '空港送迎ではフライトを確認して待機します。その他の待機料金は担当者が確認します。',
    cancel: '変更・キャンセルの条件はWhatsApp +7 706 666 00 10で担当者が確認します。',
    decor: '結婚式用の車の装飾はご予約時に担当者とご相談ください。',
    sign: 'はい、ネームボードでお出迎えし、荷物をお手伝いし、フライトを待機します。',
    fuel: '料金には車両と運転手が含まれます。ルートに含まれる内容は担当者が正確な料金とあわせて確認します。',
    vip: 'VIPにはメルセデス・ベンツSクラスW223またはレクサスLX 600、視察団にはVクラスとスプリンターがよく選ばれます。',
    human: 'もちろんです。担当者は24時間対応：+7 706 666 00 10（電話・WhatsApp）。',
    unknown: 'こちらは担当者が正確にお答えします（WhatsApp +7 706 666 00 10、24時間）。私は車選びと料金の計算をお手伝いできます。いつ、どこで、何名様ですか？',
    askDate: 'ご利用の日付、時間、ルートを教えてください。',
    askPax: '何名様でしょうか？',
    ready: 'ありがとうございます。下のボタンを押すとWhatsAppで予約が送信され、担当者が車と正確な料金を確認します。',
    lead: 'こんにちは。ウェブサイトからの予約',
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

function namedCars(text) {
  const exact = Object.keys(CAR_KEYS).filter((s) => CAR_KEYS[s].test(text));
  if (exact.length) return exact;
  for (const [rx, list] of FAMILY) if (rx.test(text)) return list;
  return [];
}

export function localReply({ lang, page, messages, rates, cur }) {
  const users = messages.filter((m) => m.role === 'user').map((m) => m.content);
  const last = users[users.length - 1] || '';
  const all = users.join('\n');
  const lc = detectLang(last, lang);
  const L = T[lc] || T.ru;
  const cjk = lc === 'zh' || lc === 'ja';
  const r = rates && rates.rates ? { ...rates.rates, date: String(rates.date || '').split('-').reverse().join('.') } : null;
  // цена: тенге + пересчёт для иностранной версии сайта
  const conv = cur && cur !== 'KZT' && r && r[cur];
  const f = (n) => {
    if (!conv) return fmt(n);
    const v = n / r[cur];
    const s = cur === 'USD' ? '$' + Math.round(v).toLocaleString('en-US') : '¥' + (cur === 'JPY' ? Math.round(v / 10) * 10 : Math.round(v)).toLocaleString('en-US');
    return `${fmt(n)} (≈ ${s})`;
  };

  const is = (k, t = last) => RX[k].test(t);
  const pm = all.match(PAX);
  const pax = pm ? +(pm.slice(1).find((x) => x && /^\d+$/.test(x)) || 0) : 0;
  const hm = last.match(HRS);
  const hours = hm ? +hm[1] : 0;
  const hasDate = DATE.test(all);
  const pageCar = KB.cars.find((c) => page && page.includes('/cars/' + c.slug));
  const named = namedCars(last);
  const namedBefore = named.length ? named : namedCars(users.slice(0, -1).join('\n'));

  // тема из прошлых сообщений (аэропорт, свадьба…) не перебивает машину, о которой уже идёт разговор
  const tp = (k) => is(k) || (!namedBefore.length && is(k, all));
  const parts = [];
  let picks = [];
  const add = (s) => { if (s && !parts.includes(s)) parts.push(s); };

  // короткие реплики
  if (is('thanks') && last.length < 40) return L.thanks;
  if (is('bye') && last.length < 30) return L.bye;
  if (is('hello') && last.trim().length < 30 && users.length === 1) return L.hello;

  // справочные ответы по нише (несколько тем в одном сообщении — несколько ответов)
  if (is('selfDrive')) add(L.selfDrive);
  if (is('pay')) add(L.pay); else if (is('contract')) add(L.contract);
  if (is('lang')) add(L.lang); else if (is('driver') && !is('selfDrive')) add(L.driver);
  if (is('hours')) add(L.hours);
  if (is('currency')) add(L.currency(r));
  if (is('contact')) add(L.contact);
  if (is('about')) add(L.about);
  if (is('intercity')) add(L.intercity);
  if (is('child')) add(L.child);
  if (is('waiting')) add(L.waiting);
  if (is('cancel')) add(L.cancel);
  if (is('decor')) add(L.decor);
  if (is('sign')) add(L.sign);
  if (is('fuel')) add(L.fuel);
  if (is('advance')) add(L.advance);
  if (is('human')) add(L.human);
  if (is('booking') && !hasDate) add(L.booking);
  const infoOnly = parts.length > 0;

  // подбор машин и расчёт
  const focus = named.length ? named : (pageCar && (is('price') || is('specs') || hours) ? [pageCar.slug] : []);
  if (focus.length) {
    picks = focus;
    const cs = focus.map(car).filter(Boolean);
    if (hours) { cs.slice(0, 2).forEach((c) => add(L.calcH(c, hours, f))); if (hours >= 9 && hours <= 12) add(L.calcDayHint(cs[0], f)); }
    else if (is('compare') && cs.length >= 2) add(L.cmp(cs[0], cs[1], f));
    else if (is('specs')) { add(L.carLine(cs[0], cs[0].cls_l[lc] || cs[0].cls, f)); add(L.feat(cs[0], (cs[0].feat_l[lc] || cs[0].features).slice(0, 8))); }
    else cs.slice(0, 2).forEach((c) => add(L.carLine(c, c.cls_l[lc] || c.cls, f)));
  } else if (pax > 16) { picks = ['mercedes-sprinter', 'mercedes-v-class']; add(L.big(pax)); }
  else if (pax > 7) { picks = ['mercedes-sprinter']; add(L.pax(pax, 'Mercedes-Benz Sprinter')); }
  else if (pax >= 5) { picks = ['mercedes-v-class', 'lexus-lx-600', 'toyota-land-cruiser-300']; add(L.pax(pax, 'Mercedes-Benz V-Class')); }
  else if (namedBefore.length && hours) { picks = [namedBefore[0]]; add(L.calcH(car(namedBefore[0]), hours, f)); }
  else if (tp('wedding')) { picks = ['mercedes-s-class-w223', 'lexus-lx-600', 'toyota-land-cruiser-300']; if (!infoOnly) add(L.pick.wedding); }
  else if (is('vip')) { picks = ['mercedes-s-class-w223', 'lexus-lx-600', 'mercedes-v-class']; add(L.vip); }
  else if (tp('group')) { picks = ['mercedes-v-class', 'mercedes-sprinter', 'mercedes-s-class-w223']; if (!infoOnly) add(L.pick.group); }
  else if (tp('airport')) { picks = ['toyota-camry-80', 'mercedes-s-class-w223', 'mercedes-v-class']; if (!infoOnly) add(L.pick.airport); }
  else if (tp('day')) { picks = ['mercedes-s-class-w222', 'lexus-lx-570', 'mercedes-v-class']; if (!infoOnly) add(L.pick.day); }
  else if (is('fleet')) { picks = ['mercedes-s-class-w223', 'lexus-lx-600', 'mercedes-v-class']; add(L.pick.fleet); }
  else if (namedBefore.length) picks = namedBefore.slice(0, 2);
  if (is('price') && !focus.length) { add(L.priceAll(f)); if (!picks.length) picks = ['toyota-camry-75', 'mercedes-s-class-w223', 'mercedes-v-class']; }

  // ничего не поняли
  if (!parts.length) {
    if (hasDate || pax) { if (!picks.length) picks = namedBefore.length ? namedBefore.slice(0, 2) : ['toyota-camry-80', 'mercedes-s-class-w223', 'mercedes-v-class']; }
    else return L.unknown;
  }

  // путь к заявке
  const topic = is('airport', all) || is('wedding', all) || is('group', all) || is('day', all) || namedBefore.length || pax || pageCar || hours;
  let lead = '';
  if (topic && hasDate) {
    add(L.ready);
    const chosen = namedBefore.length ? namedBefore.slice(0, 2).map((s) => car(s).name).join(', ') + '. ' : pageCar ? pageCar.name + '. ' : pax >= 5 ? car(picks[0]).name + '. ' : '';
    lead = `<lead>${L.lead}: ${chosen}${users.slice(-4).join('; ').replace(/\s+/g, ' ').slice(0, 400)}</lead>`;
  } else if (topic || picks.length) {
    if (!hasDate) add(L.askDate);
    else if (!pax && !namedBefore.length) add(L.askPax);
  }

  // те же карточки, что в прошлом ответе, не повторяем
  const prevA = [...messages].reverse().find((m) => m.role === 'assistant');
  const prev = prevA ? [...String(prevA.content).matchAll(/\[\[car:([a-z0-9-]+)\]\]/g)].map((x) => x[1]) : [];
  if (picks.length && prev.length && picks.slice(0, 3).join() === prev.slice(0, 3).join() && !lead) picks = [];

  return parts.join(cjk ? '' : ' ') + (picks.length ? '\n' + picks.slice(0, 3).map((s) => `[[car:${s}]]`).join('\n') : '') + (lead ? '\n' + lead : '');
}
