// Курсы валют к тенге: сначала Национальный банк РК, запасной источник — open.er-api.com
let cache = null; // {at, data}
const TTL = 60 * 60 * 1000;
const WANT = ['USD', 'CNY', 'JPY', 'EUR', 'RUB'];

function almatyDate() {
  // YYYY-MM-DD по времени Алматы (UTC+5)
  return new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
}

async function fromNbrk() {
  const d = almatyDate();
  const [y, m, day] = d.split('-');
  const url = `https://nationalbank.kz/rss/get_rates.cfm?fdate=${day}.${m}.${y}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(5000), headers: { 'User-Agent': 'Mozilla/5.0 ventasgroup.kz' } });
  if (!r.ok) throw new Error('nbrk ' + r.status);
  const xml = await r.text();
  const rates = {};
  for (const item of xml.split(/<item>/i).slice(1)) {
    const code = (item.match(/<title>\s*([A-Z]{3})\s*<\/title>/i) || [])[1];
    const val = parseFloat(((item.match(/<description>\s*([\d.,]+)\s*<\/description>/i) || [])[1] || '').replace(',', '.'));
    const quant = parseFloat((item.match(/<quant>\s*([\d.]+)\s*<\/quant>/i) || [])[1] || '1') || 1;
    if (code && val > 0 && WANT.includes(code.toUpperCase())) rates[code.toUpperCase()] = +(val / quant).toFixed(4);
  }
  const date = ((xml.match(/<date>\s*(\d{2})\.(\d{2})\.(\d{4})\s*<\/date>/i) || []).slice(1).reverse().join('-')) || d;
  if (!rates.USD) throw new Error('nbrk no USD');
  return { date, source: 'nbrk', rates };
}

async function fromErApi() {
  const r = await fetch('https://open.er-api.com/v6/latest/KZT', { signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error('erapi ' + r.status);
  const j = await r.json();
  const rates = {};
  for (const c of WANT) if (j.rates && j.rates[c] > 0) rates[c] = +(1 / j.rates[c]).toFixed(4);
  if (!rates.USD) throw new Error('erapi no USD');
  const date = j.time_last_update_unix ? new Date(j.time_last_update_unix * 1000).toISOString().slice(0, 10) : almatyDate();
  return { date, source: 'er-api', rates };
}

export async function getRates() {
  if (cache && Date.now() - cache.at < TTL) return cache.data;
  let data = null;
  try { data = await fromNbrk(); } catch (e) { console.warn('rates: nbrk failed', e.message); }
  if (data) {
    // если в RSS НБ РК нет какой-то валюты — добираем из запасного источника
    const missing = WANT.filter((c) => !data.rates[c]);
    if (missing.length) { try { const b = await fromErApi(); for (const c of missing) if (b.rates[c]) data.rates[c] = b.rates[c]; } catch (e) {} }
  } else {
    try { data = await fromErApi(); } catch (e) { console.warn('rates: er-api failed', e.message); }
  }
  if (data) cache = { at: Date.now(), data };
  else if (cache) data = cache.data;
  return data;
}
