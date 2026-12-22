#!/usr/bin/env python3
"""Генератор сайта ventasgroup.kz: 5 языков x (главная + 10 страниц авто), sitemap, robots, llms.txt, база знаний чата.
Запуск из корня репозитория:  python3 _build/build.py
"""
import os, re, json, html, hashlib, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from data import *
from i18n import I

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TODAY = '2026-12-17'
E = html.escape
SPRITE = open(os.path.join(ROOT, '_build', 'sprite.html'), encoding='utf-8').read()


def ver(path):
    return hashlib.md5(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()[:8]


def kzt(n):
    return f'{n:,}'.replace(',', '\u00a0') + '\u00a0₸'


def pz(n, tag='span'):
    return f'<{tag} class="pz" data-kzt="{n}">{kzt(n)}</{tag}>'


def ic(name):
    return f'<svg class="ic"><use href="#i-{name}"/></svg>'


def home_url(L, absolute=False):
    u = '/' + L['path']
    return (SITE + u) if absolute else u


def car_url(L, car, absolute=False):
    u = '/' + L['path'] + 'cars/' + car['slug'] + '/'
    return (SITE + u) if absolute else u


def app_url(L, absolute=False):
    u = '/' + L['path'] + 'app/'
    return (SITE + u) if absolute else u


def nl2br(s):
    return '<br>'.join(E(x) for x in s.split('\n'))


def lc(s):
    # первая буква строчная, аббревиатуры (SUV) не трогаем
    return s if len(s) > 1 and s[1].isupper() else s[:1].lower() + s[1:]


def strip_tags(s):
    return re.sub(r'<[^>]+>', '', s).replace('\u00a0', ' ')


# ---------------------------------------------------------------- блоки
def head(L, title, desc, canonical, alts, jsonld, css_v, preload=None):
    t = I[L['code']]
    links = ''.join(f'<link rel="alternate" hreflang="{a["hreflang"]}" href="{u}" />\n' for a, u in alts)
    links += f'<link rel="alternate" hreflang="x-default" href="{alts[0][1]}" />\n'
    ogl = ''.join(f'<meta property="og:locale:alternate" content="{I[a["code"]]["og_locale"]}" />\n' for a, _ in alts if a['code'] != L['code'])
    pre = f'<link rel="preload" as="image" href="{preload}" fetchpriority="high" />\n' if preload else ''
    return f'''<!DOCTYPE html>
<html lang="{L['html']}">
<head>
<script async src="https://www.googletagmanager.com/gtm.js?id={GTM}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());</script>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<link rel="canonical" href="{canonical}" />
{links}<meta name="theme-color" content="#0A0A0A" />
<link rel="icon" href="/images/icon-192.png" type="image/png" />
<link rel="apple-touch-icon" href="/images/app-icon-180.png" />
<link rel="manifest" href="/manifest.webmanifest" />
<link rel="alternate" type="text/plain" title="LLM summary" href="/llms.txt" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Ventas Group" />
<meta property="og:title" content="{E(title)}" />
<meta property="og:description" content="{E(desc)}" />
<meta property="og:url" content="{canonical}" />
<meta property="og:image" content="{SITE}/images/hero-desktop.jpg" />
<meta property="og:locale" content="{t['og_locale']}" />
{ogl}<meta name="twitter:card" content="summary_large_image" />
{pre}<link rel="stylesheet" href="/assets/site.css?v={css_v}" />
<script async src="https://www.googletagmanager.com/gtag/js?id={GA4}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','{GA4}');gtag('config','{AW}');</script>
<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False, separators=(',', ':'))}</script>
</head>
<body>
{SPRITE}
'''


def lang_menu(L, alts):
    t = I[L['code']]
    items = ''.join(f'<a class="lang-item{" active" if a["code"] == L["code"] else ""}" href="{u.replace(SITE, "")}" hreflang="{a["hreflang"]}" lang="{a["html"]}">{a["name"]}</a>' for a, u in alts)
    return f'''<div class="lang" id="lang">
        <button class="lang-btn" id="langBtn" aria-label="{t['lang_aria']}"><span>{L['label']}</span>{ic('chev')}</button>
        <div class="lang-menu">{items}</div>
      </div>'''


def navbar(L, alts, home):
    t = I[L['code']]
    h = '' if home else home_url(L)
    nav = ''.join(f'<li><a href="{h}#{a}">{t[k]}</a></li>' for a, k in [('fleet', 'nav_fleet'), ('services', 'nav_services'), ('about', 'nav_about'), ('faq', 'nav_faq'), ('contacts', 'nav_contacts')])
    # меню: категории -> модели (ссылки на страницы авто)
    sub = ''
    for cid, ckey in CATS:
        models = ''.join(f'<a class="d-model" href="{car_url(L, c)}">{c["name"]}</a>' for c in CARS if c['cat'] == cid)
        sub += f'<button class="d-cat" data-cat="{cid}"><span>{t[ckey]}</span>{ic("chev")}</button><div class="d-models" data-models="{cid}">{models}</div>'
    dlang = ''.join(f'<a href="{u.replace(SITE, "")}" hreflang="{a["hreflang"]}" class="{"active" if a["code"] == L["code"] else ""}">{a["label"]}</a>' for a, u in alts)
    dl = ''.join(f'<li><a href="{h}#{a}" class="d-link">{t[k]}</a></li>' for a, k in [('services', 'nav_services'), ('about', 'nav_about'), ('partners', 'nav_partners'), ('faq', 'nav_faq'), ('contacts', 'nav_contacts')])
    return f'''<nav class="navbar" id="navbar">
  <div class="nav-inner">
    <a href="{home_url(L)}" class="nav-logo" aria-label="Ventas Group"><img src="/images/logo.png" alt="Ventas Group" class="logo-img" width="128" height="44" /></a>
    <ul class="nav-links">{nav}</ul>
    <div class="nav-actions">
      {lang_menu(L, alts)}
      <a href="tel:{PHONE}" class="nav-phone">{ic('phone')}<span>{PHONE_FMT}</span></a>
      <button class="burger" id="burger" aria-label="{t['menu_aria']}"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>
<div class="drawer-bg" id="drawerBg"></div>
<aside class="drawer" id="drawer">
  <button class="drawer-close" id="drawerClose" aria-label="{t['close_aria']}">{ic('x')}</button>
  <ul class="drawer-nav">
    <li><a href="{home_url(L)}" class="d-link">{t['nav_home']}</a></li>
    <li><button class="d-toggle" id="dFleetBtn"><span>{t['nav_fleet']}</span>{ic('chev')}</button><div class="d-sub" id="dFleetSub">{sub}</div></li>
    {dl}
    <li><a href="{app_url(L)}" class="d-link">{t['app_nav']}</a></li>
  </ul>
  <div class="drawer-bot">
    <div class="drawer-lang">{dlang}</div>
    <a href="tel:{PHONE}" class="drawer-tel">{ic('phone')} {PHONE_FMT}</a>
    <a href="#" class="drawer-wa wa-link" target="_blank" rel="noopener">{ic('wa')} WhatsApp</a>
  </div>
</aside>
'''


def car_block(L, car, active, heading='h3', link=True):
    t = I[L['code']]
    imgs = [f'/images/{car["pre"]}-0{k}.jpg' for k in range(1, car['n'] + 1)]
    thumbs = ''.join(
        f'<img src="/images/th/{car["pre"]}-0{k + 1}.jpg" data-full="{src}" class="thumb{" active" if k == 0 else ""}" alt="{E(car["name"])} — {t["photo"]} {k + 1}" loading="lazy" width="384" height="240" />'
        for k, src in enumerate(imgs))
    specs = ''.join(f'<li>{ic(a)}<span>{t[k]}</span></li>' for a, k in car['sp'])
    name = f'<a href="{car_url(L, car)}">{car["name"]}</a>' if link else car['name']
    more = f'<a class="car-more" href="{car_url(L, car)}">{t["more"]}{ic("right")}</a>' if link else ''
    alt = t['car_alt'].format(name=car['name'])
    return f'''<article class="car{' active' if active else ''}" data-car="{car['i']}">
  <div>
    <div class="gal-main">
      <img class="gal-img" src="{imgs[0]}" alt="{E(alt)}" {'' if not link else 'loading="lazy" '}width="800" height="500" />
      <div class="gal-zoom">{ic('zoom')}</div>
    </div>
    <div class="gal-thumbs" style="--n:{car['n']}">{thumbs}</div>
  </div>
  <div>
    <{heading} class="car-name">{name}</{heading}>
    <p class="car-class">{t[car['cls']]}</p>
    <p class="car-desc">{t[car['desc']]}</p>
    {more}
    <div class="prices">
      <div class="price"><span>{t['price_hour']}</span>{pz(car['p'][0], 'strong')}</div>
      <div class="price"><span>{t['price_transfer']}</span>{pz(car['p'][1], 'strong')}</div>
      <div class="price"><span>{t['price_day']}</span>{pz(car['p'][2], 'strong')}</div>
    </div>
    <button class="specs-btn"><span class="specs-lbl">{t['specs_show']}</span>{ic('chev')}</button>
    <ul class="specs">{specs}</ul>
    <div class="car-cta">
      <a href="#" data-wa-car="{E(car['name'])}" target="_blank" rel="noopener" class="btn btn-wa wa-link">{ic('wa')}<span>{t['book']}</span></a>
      <a href="tel:{PHONE}" class="btn btn-ghost">{ic('phone')}<span>{t['call_short']}</span></a>
    </div>
  </div>
</article>'''


def rate_box():
    return '<div class="rate" id="rateBox" aria-live="polite"></div>'


def faq_html(items):
    return '<div class="faq">' + ''.join(
        f'<details><summary>{E(q)}{ic("chev")}</summary><div class="faq-a">{a}</div></details>' for q, a in items) + '</div>'


def contacts(L):
    t = I[L['code']]
    return f'''<section class="sec contact" id="contacts">
  <div class="container">
    <div class="contact-grid">
      <div>
        <div class="sec-head" style="margin-bottom:20px">
          <h2 class="sec-title">{t['c_title']}</h2>
        </div>
        <div class="contact-list">
          <a href="tel:{PHONE}" class="contact-item">{ic('phone')}<div><span class="ci-l">{t['c_book']}</span><span class="ci-v">{PHONE_FMT}</span></div></a>
          <a href="tel:{PHONE2}" class="contact-item">{ic('phone')}<div><span class="ci-l">{t['c_coop']}</span><span class="ci-v">{PHONE2_FMT}</span></div></a>
          <a href="mailto:{EMAIL}" class="contact-item">{ic('mail')}<div><span class="ci-l">{t['c_mail']}</span><span class="ci-v">{EMAIL}</span></div></a>
          <a href="{INSTAGRAM}" target="_blank" rel="noopener" class="contact-item">{ic('ig')}<div><span class="ci-l">Instagram</span><span class="ci-v">@ventas.group</span></div></a>
        </div>
      </div>
      <div class="contact-cta">
        <h3>{t['cta_title']}</h3>
        <p>{t['cta_desc']}</p>
        <a href="#" class="btn btn-wa wa-link" target="_blank" rel="noopener">{ic('wa')}<span>{t['cta_wa']}</span></a>
        <a href="tel:{PHONE}" class="btn btn-ghost">{ic('phone')}<span>{t['cta_call']}</span></a>
      </div>
    </div>
  </div>
</section>'''


def footer(L, home, js_v):
    t = I[L['code']]
    h = '' if home else home_url(L)
    nav = ''.join(f'<a href="{h}#{a}">{t[k]}</a>' for a, k in [('fleet', 'nav_fleet'), ('services', 'nav_services'), ('about', 'nav_about'), ('partners', 'nav_partners'), ('faq', 'nav_faq'), ('contacts', 'nav_contacts')])
    keys = ['rate_note', 'rate_to_kzt', 'rate_to_cur', 'rate_wait', 'rate_fail', 'cur_name_USD', 'cur_name_CNY', 'cur_name_JPY', 'cur_name_KZT',
            'chat_title', 'chat_sub', 'chat_hello', 'chat_ph', 'chat_send', 'chat_new', 'chat_wa', 'chat_err', 'chat_note', 'chips', 'close_aria',
            'wa_default', 'wa_car', 'specs_show', 'specs_hide', 'price_hour', 'price_transfer', 'price_day', 'chat_more', 'book',
            'app_done', 'app_ios_hint', 'app_inapp', 'app_manual']
    cfg = dict(lang=L['code'], cur=L['cur'], locale=L['locale'], wa=WA, home=home_url(L), cv=ver('assets/chat.js'), t={k: t[k] for k in keys},
               cars=[dict(s=c['slug'], n=c['name'], k=[c['tab'], c['name']], img=f'/images/th/{c["pre"]}-01.jpg', p=c['p'], u=car_url(L, c), x=c['pax']) for c in CARS])
    return f'''<footer class="footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">
        <img src="/images/logo.png" alt="Ventas Group" class="footer-logo" loading="lazy" width="122" height="42" />
        <p>{t['footer_tag']}</p>
      </div>
      <nav class="footer-nav">{nav}<a href="{app_url(L)}">{t['app_nav']}</a></nav>
      <div class="footer-soc">
        <a href="{INSTAGRAM}" target="_blank" rel="noopener" aria-label="Instagram">{ic('ig')}</a>
        <a href="#" class="wa-link" target="_blank" rel="noopener" aria-label="WhatsApp">{ic('wa')}</a>
        <a href="{TELEGRAM}" target="_blank" rel="noopener" aria-label="Telegram">{ic('tg')}</a>
        <a href="tel:{PHONE}" aria-label="Phone">{ic('phone')}</a>
      </div>
    </div>
    <div class="footer-bot">
      <p>{t['footer_copy']}</p>
      <p>{t['footer_dev']} — <a href="https://www.anuken.kz/" target="_blank" rel="noopener">Anuken</a></p>
    </div>
  </div>
</footer>
<div class="floats">
  <button class="float float-up" id="upBtn" aria-label="{t['up_aria']}">{ic('up')}</button>
  <button class="float float-ai" id="aiBtn" aria-label="{t['chat_open']}">{ic('chat')}<span>{t['chat_open']}</span></button>
  <a href="#" class="float float-wa wa-link" target="_blank" rel="noopener" aria-label="WhatsApp">{ic('wa')}</a>
</div>
<div class="lb" id="lb" role="dialog" aria-modal="true">
  <div class="lb-bg" data-lb="close"></div>
  <button class="lb-btn lb-close" data-lb="close" aria-label="{t['close_aria']}">{ic('x')}</button>
  <button class="lb-btn lb-prev" data-lb="prev" aria-label="{t['prev_aria']}">{ic('left')}</button>
  <button class="lb-btn lb-next" data-lb="next" aria-label="{t['next_aria']}">{ic('right')}</button>
  <img id="lbImg" src="data:," alt="" />
  <div class="lb-count" id="lbCount">1 / 1</div>
</div>
<script>window.VG={json.dumps(cfg, ensure_ascii=False)};</script>
<script src="/assets/site.js?v={js_v}" defer></script>
</body>
</html>
'''


# ---------------------------------------------------------------- JSON-LD
def org_ld(L):
    t = I[L['code']]
    return {
        '@type': ['AutoRental', 'LocalBusiness'], '@id': SITE + '/#org', 'name': 'Ventas Group',
        'url': SITE + '/', 'logo': SITE + '/images/logo.png', 'image': SITE + '/images/hero-desktop.jpg',
        'description': t['about_text'], 'telephone': PHONE, 'email': EMAIL,
        'address': {'@type': 'PostalAddress', 'addressLocality': 'Astana', 'addressCountry': 'KZ'},
        'areaServed': {'@type': 'City', 'name': 'Astana'},
        'openingHoursSpecification': {'@type': 'OpeningHoursSpecification', 'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], 'opens': '00:00', 'closes': '23:59'},
        'priceRange': '8000–400000 KZT', 'currenciesAccepted': 'KZT', 'knowsLanguage': ['ru', 'kk', 'en'],
        'sameAs': [INSTAGRAM, TELEGRAM],
        'contactPoint': [{'@type': 'ContactPoint', 'telephone': PHONE, 'contactType': 'reservations', 'availableLanguage': ['Russian', 'Kazakh', 'English']},
                         {'@type': 'ContactPoint', 'telephone': PHONE2, 'contactType': 'sales'}],
    }


def offers_ld(L, car):
    t = I[L['code']]
    out = []
    for k, unit, n in [('price_hour', 'HUR', car['p'][0]), ('price_transfer', None, car['p'][1]), ('price_day', 'DAY', car['p'][2])]:
        o = {'@type': 'Offer', 'name': f"{car['name']} — {t[k]}", 'price': n, 'priceCurrency': 'KZT', 'availability': 'https://schema.org/InStock'}
        if unit:
            o['priceSpecification'] = {'@type': 'UnitPriceSpecification', 'price': n, 'priceCurrency': 'KZT', 'unitCode': unit, 'referenceQuantity': {'@type': 'QuantitativeValue', 'value': 12 if unit == 'DAY' else 1, 'unitCode': 'HUR'}}
        out.append(o)
    return out


def faq_ld(items):
    return {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip_tags(a)}} for q, a in items]}


# ---------------------------------------------------------------- страницы
def home_faq(L):
    t = I[L['code']]
    h_min = min(c['p'][0] for c in CARS); t_min = min(c['p'][1] for c in CARS); d_min = min(c['p'][2] for c in CARS)
    w223 = CARS[0]['p'][0]
    return [(q, a.format(h_min=pz(h_min), t_min=pz(t_min), d_min=pz(d_min), w223_h=pz(w223))) for q, a in t['faq']]


def build_home(L, css_v, js_v):
    t = I[L['code']]
    alts = [(a, home_url(a, True)) for a in LANGS]
    faq = home_faq(L)
    ld = {'@context': 'https://schema.org', '@graph': [
        org_ld(L),
        {'@type': 'WebSite', '@id': SITE + '/#site', 'url': SITE + '/', 'name': 'Ventas Group', 'inLanguage': [a['hreflang'] for a in LANGS], 'publisher': {'@id': SITE + '/#org'}},
        {'@type': 'WebPage', 'url': home_url(L, True), 'name': t['meta_title'], 'description': t['meta_desc'], 'inLanguage': L['hreflang'], 'isPartOf': {'@id': SITE + '/#site'}, 'about': {'@id': SITE + '/#org'}},
        {'@type': 'OfferCatalog', 'name': t['fleet_title'], 'itemListElement': [
            {'@type': 'Service', 'name': t['car_h1'].format(name=c['name']), 'url': car_url(L, c, True), 'provider': {'@id': SITE + '/#org'}, 'offers': offers_ld(L, c)} for c in CARS]},
        faq_ld(faq),
    ]}
    tabs = ''.join(f'<button class="cat-tab{" active" if i == 0 else ""}" data-cat="{cid}">{t[k]}</button>' for i, (cid, k) in enumerate(CATS))
    panels = ''
    for ci, (cid, k) in enumerate(CATS):
        lst = [c for c in CARS if c['cat'] == cid]
        mt = ''.join(f'<button class="model-tab{" active" if mi == 0 else ""}" data-car="{c["i"]}">{c["tab"]}</button>' for mi, c in enumerate(lst))
        cars = ''.join(car_block(L, c, mi == 0) for mi, c in enumerate(lst))
        panels += f'<div class="cat-panel{" active" if ci == 0 else ""}" data-cat="{cid}"><div class="model-tabs">{mt}</div>{cars}</div>'
    adv = ''.join(f'<div class="adv-item"><h3>{t[k + "t"]}</h3><p>{t[k + "d"]}</p></div>' for k in ['adv1', 'adv2', 'adv3', 'adv4'])
    svc = ''.join(f'<div class="svc-card"><img src="/images/{img}.jpg" alt="{E(t[k + "t"])}" loading="lazy" width="960" height="600" /><div class="svc-body"><h3>{t[k + "t"]}</h3><p>{t[k + "d"]}</p></div></div>' for img, k in [('svc-transfer', 'svc1'), ('svc-vip', 'svc2'), ('svc-events', 'svc3')])
    facts = ''.join(f'<li><span>{t[k]}</span></li>' for k in ['f1', 'f2', 'f3', 'f4', 'f5'])
    exp = ''.join(f'<li><span>{t[k]}</span></li>' for k in ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'])
    logos = ''.join(f'<a href="{u}" target="_blank" rel="noopener" class="logo-item{" dark" if f in ("kostanay-minerals.png",) else ""}"><img src="/partners/{f}" alt="{E(n)}" loading="lazy" width="150" height="52" /></a>' for u, f, n in PARTNERS)
    body = head(L, t['meta_title'], t['meta_desc'], home_url(L, True), alts, ld, css_v) + navbar(L, alts, True) + f'''
<header class="hero" id="top">
  <div class="hero-media">
    <picture>
      <source media="(max-width:768px)" srcset="/images/hero-poster-mobile.jpg" />
      <img src="/images/hero-poster-desktop.jpg" alt="{E(t['hero_alt'])}" fetchpriority="high" width="1600" height="900" />
    </picture>
    <video class="hero-video" muted loop playsinline preload="none" aria-hidden="true" data-d="/images/hero-desktop.mp4" data-m="/images/hero-mobile.mp4"></video>
  </div>
  <div class="hero-shade"></div>
  <div class="hero-inner">
    <div class="container">
      <h1 class="hero-title">{nl2br(t['hero_title'])}</h1>
      <p class="hero-sub">{t['hero_sub']}</p>
      <div class="hero-cta"><a href="#" class="btn btn-gold wa-link" target="_blank" rel="noopener">{ic('wa')}<span>{t['hero_btn']}</span></a></div>
    </div>
  </div>
</header>

<section class="sec" id="fleet">
  <div class="container">
    <div class="sec-head center">
      <h2 class="sec-title">{t['fleet_title']}</h2>
      <p class="sec-desc">{t['fleet_desc']}</p>
    </div>
    {rate_box()}
    <div class="cat-tabs">{tabs}</div>
    <div id="catalog">{panels}</div>
  </div>
</section>

<section class="adv-sec"><div class="container"><div class="adv">{adv}</div></div></section>

<section class="sec sec-alt" id="services">
  <div class="container">
    <div class="sec-head center"><h2 class="sec-title">{t['svc_title']}</h2></div>
    <div class="svc">{svc}</div>
  </div>
</section>

<section class="sec" id="about">
  <div class="container">
    <div class="sec-head"><h2 class="sec-title">{t['about_eyebrow']}</h2></div>
    <p class="about-lead">{t['about_text']}</p>
    <div class="about-grid">
      <div>
        <p class="block-title">{t['about_facts']}</p>
        <ul class="list">{facts}</ul>
        <p class="block-title" style="margin-top:32px">{t['about_certs']}</p>
        <div class="certs">
          <div class="cert" data-cert="0"><img src="/images/serf1.jpg" alt="{E(t['cert_alt'])}" loading="lazy" width="300" height="400" /></div>
          <div class="cert" data-cert="1"><img src="/images/serf2.jpg" alt="{E(t['cert_alt'])}" loading="lazy" width="300" height="400" /></div>
          <div class="cert" data-cert="2"><img src="/images/serf3.jpg" alt="{E(t['letter_alt'])}" loading="lazy" width="300" height="400" /></div>
        </div>
      </div>
      <div>
        <p class="block-title">{t['about_exp']}</p>
        <ul class="list">{exp}</ul>
      </div>
    </div>
  </div>
</section>

<section class="sec sec-alt" id="partners">
  <div class="container">
    <div class="sec-head center"><h2 class="sec-title">{t['p_title']}</h2><p class="sec-desc">{t['p_desc']}</p></div>
    <div class="logos">{logos}</div>
    <p class="partners-note">{t['p_note']}</p>
  </div>
</section>

<section class="sec" id="faq">
  <div class="container">
    <div class="sec-head center"><h2 class="sec-title">{t['faq_title']}</h2></div>
    {faq_html(faq)}
  </div>
</section>

{contacts(L)}
''' + footer(L, True, js_v)
    write(L['path'] + 'index.html', body)


def build_car(L, car, css_v, js_v):
    t = I[L['code']]
    alts = [(a, car_url(a, car, True)) for a in LANGS]
    pax = t[car['sp'][0][1]]; bags = t[car['sp'][1][1]]
    f = dict(name=car['name'], h=kzt(car['p'][0]), t=kzt(car['p'][1]), d=kzt(car['p'][2]), pax=pax, bags=bags)
    fz = dict(f, h=pz(car['p'][0]), t=pz(car['p'][1]), d=pz(car['p'][2]))
    title = t['car_title'].format(**f)
    desc = t['car_meta'].format(**f)
    sep = '、' if L['code'] in ('zh', 'ja') else ', '
    uses = sep.join(t[u] for u in car['uses'])
    text = t['car_text'].format(name=car['name'], cls_l=lc(t[car['cls']]) if L['code'] in ('ru', 'kz', 'en') else t[car['cls']], pax_l=pax.lower() if L['code'] != 'en' else pax, bags_l=bags.lower() if L['code'] != 'en' else bags, uses=uses)
    faq = [(t['car_q1'].format(**f), t['car_a1'].format(**fz)), (t['car_q2'].format(**f), t['car_a2'].format(**fz)), (t['car_q3'].format(**f), t['car_a3'].format(**fz))]
    url = car_url(L, car, True)
    ld = {'@context': 'https://schema.org', '@graph': [
        org_ld(L),
        {'@type': 'Service', 'name': t['car_h1'].format(name=car['name']), 'description': strip_tags(text), 'url': url, 'serviceType': 'Chauffeur car rental',
         'image': [SITE + f'/images/{car["pre"]}-0{k}.jpg' for k in range(1, min(car['n'], 4) + 1)],
         'provider': {'@id': SITE + '/#org'}, 'areaServed': {'@type': 'City', 'name': 'Astana'}, 'offers': offers_ld(L, car)},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Ventas Group', 'item': home_url(L, True)},
            {'@type': 'ListItem', 'position': 2, 'name': t['nav_fleet'], 'item': home_url(L, True) + '#fleet'},
            {'@type': 'ListItem', 'position': 3, 'name': car['name'], 'item': url}]},
        faq_ld(faq),
    ]}
    others = ''.join(
        f'<a class="oc" href="{car_url(L, c)}"><img src="/images/th/{c["pre"]}-01.jpg" alt="{E(t["car_alt"].format(name=c["name"]))}" loading="lazy" width="384" height="240" /><div><b>{c["name"]}</b><span class="oc-p">{t["from_price"].format(h=pz(c["p"][0]))}</span></div></a>'
        for c in CARS if c['i'] != car['i'])
    body = head(L, title, desc, url, alts, ld, css_v, preload=f'/images/{car["pre"]}-01.jpg') + navbar(L, alts, False) + f'''
<main class="car-page">
  <div class="container">
    <div class="crumbs">
      <a href="{home_url(L)}#fleet" class="back-btn" data-back>{ic('left')}<span>{t['back']}</span></a>
      <ol><li><a href="{home_url(L)}">Ventas Group</a></li><li><a href="{home_url(L)}#fleet">{t['nav_fleet']}</a></li><li>{car['name']}</li></ol>
    </div>
    {car_block(L, dict(car, name=car['name']), True, heading='h1', link=False).replace(f'<h1 class="car-name">{car["name"]}</h1>', f'<h1 class="car-name">{E(t["car_h1"].format(name=car["name"]))}</h1>')}
    {rate_box()}
    <section class="car-copy">
      <h2 class="sec-title" style="font-size:clamp(22px,2.6vw,30px)">{t['car_about']}</h2>
      <p>{text}</p>
      {faq_html(faq)}
    </section>
  </div>
  <section class="sec">
    <div class="container">
      <div class="sec-head"><h2 class="sec-title" style="font-size:clamp(22px,2.6vw,30px)">{t['other_cars']}</h2></div>
      <div class="others">{others}</div>
    </div>
  </section>
</main>
{contacts(L)}
''' + footer(L, False, js_v)
    write(L['path'] + 'cars/' + car['slug'] + '/index.html', body)


def build_qr():
    import qrcode, qrcode.image.svg
    for L in LANGS:
        q = qrcode.QRCode(border=2, error_correction=qrcode.constants.ERROR_CORRECT_M, image_factory=qrcode.image.svg.SvgPathFillImage)
        q.add_data(app_url(L, True)); q.make(fit=True)
        svg = q.make_image().to_string(encoding='unicode')
        write(f'images/app-qr-{L["code"]}.svg', svg)


def build_app(L, css_v, js_v):
    t = I[L['code']]
    alts = [(a, app_url(a, True)) for a in LANGS]
    url = app_url(L, True)
    faq = [(q, E(a)) for q, a in t['app_faq']]
    ld = {'@context': 'https://schema.org', '@graph': [
        org_ld(L),
        {'@type': 'MobileApplication', 'name': 'Ventas Group', 'url': url, 'description': t['app_meta_desc'], 'operatingSystem': 'Android, iOS',
         'applicationCategory': 'TravelApplication', 'image': SITE + '/images/app-icon-512.png', 'inLanguage': [a['hreflang'] for a in LANGS],
         'offers': {'@type': 'Offer', 'price': 0, 'priceCurrency': 'KZT'}, 'publisher': {'@id': SITE + '/#org'}},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Ventas Group', 'item': home_url(L, True)},
            {'@type': 'ListItem', 'position': 2, 'name': t['app_nav'], 'item': url}]},
        faq_ld(faq),
    ]}
    feats = ''.join(f'<li>{ic("check")}<span>{E(x)}</span></li>' for x in t['app_f'])
    body = head(L, t['app_meta_title'], t['app_meta_desc'], url, alts, ld, css_v) + navbar(L, alts, False) + f"""
<main class="car-page app-page">
  <div class="container">
    <div class="crumbs">
      <a href="{home_url(L)}" class="back-btn" data-back>{ic('left')}<span>{t['back']}</span></a>
      <ol><li><a href="{home_url(L)}">Ventas Group</a></li><li>{t['app_nav']}</li></ol>
    </div>
    <section class="app-hero">
      <div>
        <h1 class="sec-title">{E(t['app_h1'])}</h1>
        <p class="app-lead">{E(t['app_lead'])}</p>
        <div class="app-btns">
          <button class="btn btn-gold" type="button" data-install>{ic('down')}<span>{E(t['app_btn'])}</span></button>
          <a class="btn btn-ghost" href="#how"><span>{E(t['app_how'])}</span></a>
        </div>
        <p class="app-st" data-app-status role="status" aria-live="polite" hidden></p>
      </div>
      <div class="app-art" aria-hidden="true">
        <img src="/images/app-icon-512.png" alt="" width="512" height="512" />
      </div>
    </section>
  </div>
  <section class="sec sec-alt" id="how">
    <div class="container">
      <div class="sec-head"><h2 class="sec-title">{E(t['app_how'])}</h2><p class="sec-desc">{E(t['app_how_d'])}</p></div>
      <div class="app-g">
        <div class="app-c" id="app-android"><h3>{E(t['app_and_t'])}</h3><p>{E(t['app_and_d'])}</p></div>
        <div class="app-c" id="app-ios"><h3>{E(t['app_ios_t'])}</h3><p>{E(t['app_ios_d'])}</p></div>
        <div class="app-c" id="app-pc"><h3>{E(t['app_pc_t'])}</h3><p>{E(t['app_pc_d'])}</p><img class="app-qr" src="/images/app-qr-{L['code']}.svg" width="180" height="180" alt="{E(t['app_qr_alt'])}" loading="lazy" /></div>
      </div>
    </div>
  </section>
  <section class="sec">
    <div class="container about-grid">
      <div><h2 class="sec-title" style="font-size:clamp(22px,2.6vw,30px);margin-bottom:16px">{E(t['app_feat_t'])}</h2><ul class="list">{feats}</ul></div>
      <div>{faq_html(faq)}</div>
    </div>
  </section>
</main>
{contacts(L)}
""" + footer(L, False, js_v)
    write(L['path'] + 'app/index.html', body)


def write(rel, s):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(s)


# ---------------------------------------------------------------- служебные файлы
def build_meta():
    urls = []
    for kind, items in [('home', [None]), ('car', CARS)]:
        for it in items:
            alts = [(a, home_url(a, True) if kind == 'home' else car_url(a, it, True)) for a in LANGS]
            for a, u in alts:
                links = ''.join(f'<xhtml:link rel="alternate" hreflang="{b["hreflang"]}" href="{v}"/>' for b, v in alts)
                links += f'<xhtml:link rel="alternate" hreflang="x-default" href="{alts[0][1]}"/>'
                img = f'<image:image><image:loc>{SITE}/images/{(it["pre"] + "-01") if it else "hero-desktop"}.jpg</image:loc></image:image>'
                urls.append(f'<url><loc>{u}</loc><lastmod>{TODAY}</lastmod><changefreq>{"weekly" if kind == "home" else "monthly"}</changefreq><priority>{"1.0" if kind == "home" else "0.8"}</priority>{links}{img}</url>')
    for a in LANGS:
        alts = [(b, app_url(b, True)) for b in LANGS]
        links = ''.join(f'<xhtml:link rel="alternate" hreflang="{b["hreflang"]}" href="{v}"/>' for b, v in alts) + f'<xhtml:link rel="alternate" hreflang="x-default" href="{alts[0][1]}"/>'
        urls.append(f'<url><loc>{app_url(a, True)}</loc><lastmod>{TODAY}</lastmod><changefreq>monthly</changefreq><priority>0.5</priority>{links}</url>')
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + '\n'.join(urls) + '\n</urlset>\n')

    bots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'YandexBot', 'DuckAssistBot', 'meta-externalagent', 'Bytespider', 'Baiduspider']
    rb = ''.join(f'User-agent: {b}\nAllow: /\nDisallow: /api/\nDisallow: /stats/\n\n' for b in bots)
    write('robots.txt', f'# Ventas Group — открыто для поисковиков и ИИ-ассистентов\n{rb}User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /stats/\n\nSitemap: {SITE}/sitemap.xml\n')

    # панель статистики (не индексируется, в карту сайта не входит)
    names = {}
    for a in LANGS:
        names[home_url(a)] = 'Главная' + ('' if a is LANGS[0] else ' (' + a['code'].upper() + ')')
        for c in CARS:
            names[car_url(a, c)] = c['name'] + ('' if a is LANGS[0] else ' (' + a['code'].upper() + ')')
        names[app_url(a)] = 'Приложение' + ('' if a is LANGS[0] else ' (' + a['code'].upper() + ')')
    write('stats/index.html', open(os.path.join(ROOT, '_build', 'stats.html'), encoding='utf-8').read().replace('/*PAGES*/{}', json.dumps(names, ensure_ascii=False)))

    ru = I['ru']; en = I['en']
    lines = [f'# Ventas Group — аренда премиум автомобилей с водителем в Астане (Казахстан)', '',
             f'> {ru["about_text"]}', '',
             f'> {en["about_text"]}', '',
             '## Контакты / Contacts',
             f'- Заказ авто / Booking (WhatsApp, звонок): {PHONE_FMT}, https://wa.me/{WA}',
             f'- Сотрудничество / Partnerships: {PHONE2_FMT}',
             f'- Email: {EMAIL}', f'- Instagram: {INSTAGRAM}', f'- Telegram: {TELEGRAM}',
             '- Город / City: Астана (Astana), Казахстан; работа 24/7', '',
             '## Автопарк и цены (тенге, KZT) / Fleet and prices',
             'Формат: час / трансфер / день 12 часов. Format: hour / transfer / 12-hour day.']
    for c in CARS:
        lines.append(f'- [{c["name"]}]({car_url(LANGS[0], c, True)}): {ru[c["cls"]]}, {ru[c["sp"][0][1]]}, {ru[c["sp"][1][1]]}. {kzt(c["p"][0]).replace(chr(160), " ")} / {kzt(c["p"][1]).replace(chr(160), " ")} / {kzt(c["p"][2]).replace(chr(160), " ")}. EN: {car_url(LANGS[2], c, True)}')
    lines += ['', '## Услуги / Services']
    for k in ['svc1', 'svc2', 'svc3']:
        lines.append(f'- {ru[k + "t"]}: {ru[k + "d"]} ({en[k + "t"]})')
    lines += ['', '## Факты / Key facts'] + [f'- {ru[k]}' for k in ['f1', 'f2', 'f3', 'f4', 'f5']] + [f'- {ru[k]}' for k in ['e1', 'e2', 'e3', 'e4', 'e5', 'e6']]
    lines += ['- Клиенты и партнёры: ' + ', '.join(n for _, _, n in PARTNERS)]
    lines += ['', '## Частые вопросы / FAQ']
    for q, a in home_faq(LANGS[0]):
        lines.append(f'- {q} {strip_tags(a)}')
    lines += ['', '## Языки сайта / Site languages'] + [f'- {a["name"]}: {home_url(a, True)}' for a in LANGS]
    lines += ['', 'Цены на английской, китайской и японской версиях пересчитываются в USD, CNY и JPY по курсу Национального банка Казахстана на текущий день. Prices are set in KZT; the English, Chinese and Japanese pages convert them to USD, CNY and JPY at the daily National Bank of Kazakhstan rate.', '']
    write('llms.txt', '\n'.join(lines))

    # база знаний для ИИ-чата
    kb = dict(phone=PHONE_FMT, phone2=PHONE2_FMT, email=EMAIL, wa=WA, about_ru=ru['about_text'],
              facts=[ru[k] for k in ['f1', 'f2', 'f3', 'f4', 'f5', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6']],
              services=[f'{ru[k + "t"]}: {ru[k + "d"]}' for k in ['svc1', 'svc2', 'svc3']],
              advantages=[f'{ru[k + "t"]}: {ru[k + "d"]}' for k in ['adv1', 'adv2', 'adv3', 'adv4']],
              partners=[n for _, _, n in PARTNERS],
              cars=[dict(slug=c['slug'], tab=c['tab'], cls_l={l['code']: I[l['code']][c['cls']] for l in LANGS}, feat_l={l['code']: [I[l['code']][k] for _, k in c['sp'][2:]] for l in LANGS}, desc_l={l['code']: I[l['code']][c['desc']] for l in LANGS}, name=c['name'], cls=ru[c['cls']], seats=c['pax'], bags=c['bags'], hour=c['p'][0], transfer=c['p'][1], day12h=c['p'][2],
                         desc=ru[c['desc']], features=[ru[k] for _, k in c['sp'][2:]], url={a['code']: car_url(a, c, True) for a in LANGS}) for c in CARS])
    write('api/_kb.js', '// Сгенерировано _build/build.py — не редактировать вручную\nexport const KB = ' + json.dumps(kb, ensure_ascii=False, indent=1) + ';\n')

    man = dict(id='/', name='Ventas Group — аренда авто с водителем', short_name='Ventas Group',
               description='Аренда премиум автомобилей с водителем в Астане: автопарк с ценами, бронирование в WhatsApp и звонок в одно касание.',
               start_url='/?source=app', scope='/', display='standalone', orientation='portrait',
               background_color='#000000', theme_color='#0A0A0A', lang='ru', dir='ltr', categories=['travel', 'business'],
               icons=[dict(src='/images/app-icon-192.png', sizes='192x192', type='image/png', purpose='any'),
                      dict(src='/images/app-icon-512.png', sizes='512x512', type='image/png', purpose='any'),
                      dict(src='/images/app-icon-maskable-512.png', sizes='512x512', type='image/png', purpose='maskable')],
               shortcuts=[dict(name=I['ru']['nav_fleet'], url='/?source=app#fleet', icons=[dict(src='/images/app-icon-192.png', sizes='192x192')]),
                          dict(name=I['ru']['nav_contacts'], url='/?source=app#contacts', icons=[dict(src='/images/app-icon-192.png', sizes='192x192')])])
    write('manifest.webmanifest', json.dumps(man, ensure_ascii=False, indent=1))


def main():
    css_v = ver('assets/site.css'); js_v = ver('assets/site.js')
    for L in LANGS:
        build_home(L, css_v, js_v)
        for c in CARS:
            build_car(L, c, css_v, js_v)
        build_app(L, css_v, js_v)
    build_qr()
    build_meta()
    print('ok', len(LANGS) * (2 + len(CARS)), 'pages')


if __name__ == '__main__':
    main()
