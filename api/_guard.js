// Защита от скликивания рекламы Google: каждый переход с рекламы (gclid) записывается сразу, ещё до действий посетителя.
// Правила автоблокировки (только если с этого IP сегодня не было звонка или WhatsApp):
//   3 и больше перехода с рекламы с одного IP за день;
//   3 и больше перехода с рекламы с одного устройства за день, даже с разных IP (блокируются все его IP);
//   2 и больше «пустых» перехода с одного IP за день: ушёл за несколько секунд, ничего не нажав и не прокрутив.
// Заблокированные IP попадают в общий список «ban» (кнопка «Блокировка» в боте) — его вставляют в Google Ads → Исключение IP-адресов.
import { redis, chats, tg, day, PANEL } from "./_stats.js";

const TTL = 172800; // счётчики за день живут двое суток
export const RULES = { ip: 3, device: 3, empty: 2 };
const s = (v, n) => String(v == null ? "" : v).replace(/[<>&]/g, "").slice(0, n);
const IPRE = /^(\d{1,3}\.){3}\d{1,3}$|^[0-9a-f:]{3,45}$/i;

// IP посетителя: через казахстанский сервер-прокладку он приходит в X-Client-IP
export function clientIp(req) {
  return s(String(req.headers["x-client-ip"] || req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "").split(",")[0].trim(), 45);
}
const didOf = (b) => (/^[a-z0-9]{8,32}$/i.test(String(b.did || "")) ? String(b.did) : "");

async function notify(text, ips) {
  if (!process.env.TG_BOT_TOKEN) return;
  const list = await chats();
  const rows = ips.slice(0, 5).map((ip) => [{ text: (ips.length > 1 ? "Разблокировать " + ip : "Разблокировать этот IP"), callback_data: "unban:" + ip }]);
  await Promise.all(list.map((chat) => tg("sendMessage", {
    chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true,
    reply_markup: { inline_keyboard: [...rows, [{ text: "Список IP для Google Ads", callback_data: "banlist:1" }],
      [+chat > 0 ? { text: "Панель статистики", web_app: { url: PANEL } } : { text: "Панель статистики", url: PANEL }]] },
  })));
}

async function autoban(ips, reason, info) {
  const d = day(0), out = [];
  for (const ip of ips) {
    if (!IPRE.test(ip)) continue;
    const r = await redis([["SISMEMBER", "ban", ip], ["SISMEMBER", "adlead:" + d, ip]]);
    if (!r || +r[0] === 1 || +r[1] === 1) continue; // уже в списке или с этого IP был звонок — не трогаем
    await redis([["SADD", "ban", ip], ["SADD", "autoban", ip], ["HINCRBY", "d:" + d, "fraud", 1], ["EXPIRE", "d:" + d, 60 * 60 * 24 * 400],
      ["LPUSH", "fraud", JSON.stringify({ ts: Date.now(), ip, reason, city: info.city, dev: info.dev })], ["LTRIM", "fraud", 0, 199]]);
    out.push(ip);
  }
  if (out.length) {
    const one = out.length === 1;
    const lines = ["<b>Защита от скликивания</b>", one ? `IP <code>${out[0]}</code> автоматически добавлен в список блокировки` : `${out.length} IP автоматически добавлены в список блокировки:\n<code>${out.join("\n")}</code>`, "", `Причина: ${reason}`];
    if (info.dev) lines.push(`Устройство: ${s(info.dev, 80)}`);
    if (info.city) lines.push(`Откуда: ${s(info.city, 60)}`);
    lines.push("", "Чтобы реклама перестала ему показываться, вставьте список из кнопки ниже в Google Ads: кампания → Настройки → Другие настройки → Исключение IP-адресов.");
    await notify(lines.join("\n"), out);
  }
  return out;
}

// событие с сайта: ad — посетитель пришёл с рекламы, adx — ушёл (время на сайте и были ли действия)
export async function onAdEvent(b, ip, info) {
  if (!ip) return;
  const d = day(0), did = didOf(b);
  if (b.t === "ad") {
    const cmds = [["INCR", "adip:" + d + ":" + ip], ["EXPIRE", "adip:" + d + ":" + ip, TTL], ["HINCRBY", "d:" + d, "adclick", 1], ["EXPIRE", "d:" + d, 60 * 60 * 24 * 400]];
    if (did) cmds.push(["INCR", "addid:" + d + ":" + did], ["EXPIRE", "addid:" + d + ":" + did, TTL], ["SADD", "addidip:" + d + ":" + did, ip], ["EXPIRE", "addidip:" + d + ":" + did, TTL]);
    const r = await redis(cmds);
    if (!r) return;
    const nIp = +r[0] || 0, nDev = did ? +r[4] || 0 : 0;
    if (nIp >= RULES.ip) return autoban([ip], `${nIp} перехода с рекламы с одного IP за сегодня, без звонка и WhatsApp`, info);
    if (nDev >= RULES.device) {
      const r2 = await redis([["SMEMBERS", "addidip:" + d + ":" + did]]);
      const ips = (r2 && r2[0]) || [ip];
      return autoban(ips, `одно и то же устройство перешло по рекламе ${nDev} раза за сегодня` + (ips.length > 1 ? ` с ${ips.length} разных IP` : ""), info);
    }
    return;
  }
  if (b.t === "adx") {
    const sec = Math.max(0, Math.min(+b.d || 0, 86400)), human = +b.h === 1;
    if (human && sec >= 3) return;
    const r = await redis([["INCR", "adempty:" + d + ":" + ip], ["EXPIRE", "adempty:" + d + ":" + ip, TTL], ["HINCRBY", "d:" + d, "adempty", 1]]);
    const n = r ? +r[0] || 0 : 0;
    if (n >= RULES.empty) return autoban([ip], `${n} «пустых» перехода с рекламы за сегодня: уходит через ${sec} сек., ничего не нажав`, info);
  }
}

// звонок или WhatsApp от посетителя с рекламы: этот IP и устройство — живой клиент, автоблокировка его не трогает
export async function markLead(ip) {
  if (!ip) return;
  const d = day(0);
  await redis([["SADD", "adlead:" + d, ip], ["EXPIRE", "adlead:" + d, TTL]]);
}

// отчёт для бота: кнопка «Скликивание»
export async function report() {
  const ds = [0, 1, 2, 3, 4, 5, 6].map((i) => day(i));
  const r = await redis([...ds.map((x) => ["HGETALL", "d:" + x]), ["LRANGE", "fraud", 0, 9], ["SCARD", "ban"], ["SCARD", "autoban"]]);
  if (!r) return "Статистика появится после подключения базы.";
  const obj = (a) => { const o = {}; if (Array.isArray(a)) for (let i = 0; i < a.length; i += 2) o[a[i]] = +a[i + 1] || 0; return o; };
  const t = obj(r[0]), w = {};
  for (let i = 0; i < 7; i++) { const o = obj(r[i]); for (const k in o) w[k] = (w[k] || 0) + o[k]; }
  const ev = (r[7] || []).map((x) => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean);
  const tm = (ts) => new Date(ts).toLocaleString("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const leads = (o) => (o.call || 0) + (o.wa || 0);
  const out = [
    "<b>Защита от скликивания</b>", "",
    `<b>Сегодня</b>: переходов с рекламы ${t.adclick || 0}, пустых ${t.adempty || 0}, заблокировано IP ${t.fraud || 0}`,
    `<b>За 7 дней</b>: переходов с рекламы ${w.adclick || 0}, пустых ${w.adempty || 0}, заблокировано IP ${w.fraud || 0}, звонков и WhatsApp со всего сайта ${leads(w)}`,
    `В списке блокировки: ${+r[8] || 0} IP, из них автоматически ${+r[9] || 0}`,
  ];
  if (ev.length) out.push("", "<b>Последние блокировки</b>", ...ev.map((e) => `${tm(e.ts)}  <code>${s(e.ip, 45)}</code>\n${s(e.reason, 160)}${e.dev ? "\n" + s(e.dev, 80) : ""}${e.city ? ", " + s(e.city, 50) : ""}`));
  else out.push("", "Подозрительных переходов пока не было.");
  out.push("", `Правила: ${RULES.ip} перехода с рекламы с одного IP за день, ${RULES.device} перехода с одного устройства или ${RULES.empty} пустых перехода, и при этом ни звонка, ни WhatsApp. Кнопка «Блокировка» даёт список IP для Google Ads.`);
  return out.join("\n");
}
