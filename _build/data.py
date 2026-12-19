# Данные сайта Ventas Group. Цены — в тенге (числа), конвертация делается на сайте по курсу НБ РК.
SITE = 'https://ventasgroup.kz'
PHONE = '+77066660010'
PHONE_FMT = '+7 706 666 00 10'
PHONE2 = '+77077773885'
PHONE2_FMT = '+7 707 777 38 85'
WA = '77066660010'
EMAIL = 'ventasgroupkz@gmail.com'
INSTAGRAM = 'https://www.instagram.com/ventas.group'
TELEGRAM = 'https://t.me/ventas_group'
GA4 = 'G-JGHNCKLW8F'
AW = 'AW-16876875188'
AW_LABEL = 'AW-16876875188/PPubCNWt1YYcELTbwu8-'
# тег Google из нового аккаунта Google Ads (AW-18645408599), ставится сразу после <head>
GTM = 'GTM-NN85QQZ4'
# конверсия «Контакт» нового аккаунта: клики «Позвонить» и WhatsApp (assets/site.js, trackLead)
AW_NEW_LABEL = 'AW-18645408599/jyYrCOSFotAdENe26bpF'

# code: папка в URL, hreflang, html lang, валюта отображения, локаль для Intl
LANGS = [
    dict(code='ru', path='', hreflang='ru', html='ru', cur='KZT', locale='ru-RU', label='RU', name='Русский'),
    dict(code='kz', path='kz/', hreflang='kk', html='kk', cur='KZT', locale='kk-KZ', label='KZ', name='Қазақша'),
    dict(code='en', path='en/', hreflang='en', html='en', cur='USD', locale='en-US', label='EN', name='English'),
    dict(code='zh', path='zh/', hreflang='zh-Hans', html='zh-Hans', cur='CNY', locale='zh-CN', label='中文', name='中文'),
    dict(code='ja', path='ja/', hreflang='ja', html='ja', cur='JPY', locale='ja-JP', label='日本語', name='日本語'),
]

CATS = [('sedans', 'cat_sedans'), ('suv', 'cat_suv'), ('vans', 'cat_vans')]

# p = [час, трансфер, день 12 ч] в тенге
CARS = [
    dict(i=0, slug='mercedes-s-class-w223', cat='sedans', name='Mercedes-Benz S-Class W223', tab='S-Class W223', cls='cls_lux', desc='d_w223',
         p=[40000, 55000, 400000], pre='mercedes-w223', n=8, pax=4, bags=3, uses=['use_vip', 'use_business', 'use_airport', 'use_special'],
         sp=[['users', 's_4p'], ['bag', 's_3b'], ['snow', 's_clim'], ['wifi', 's_wifi'], ['seat', 's_leather'], ['audio', 's_audio'], ['park', 's_park'], ['engine', 's_e_v6'], ['gear', 's_auto'], ['shield', 's_safe']]),
    dict(i=1, slug='mercedes-s-class-w222', cat='sedans', name='Mercedes-Benz S-Class W222', tab='S-Class W222', cls='cls_lux', desc='d_w222',
         p=[20000, 25000, 200000], pre='mercedes-w222', n=8, pax=4, bags=3, uses=['use_business', 'use_vip', 'use_airport', 'use_special'],
         sp=[['users', 's_4p'], ['bag', 's_3b'], ['snow', 's_clim'], ['wifi', 's_wifi'], ['seat', 's_leather'], ['audio', 's_audio'], ['park', 's_park'], ['engine', 's_e_v8'], ['gear', 's_auto'], ['shield', 's_safe']]),
    dict(i=8, slug='toyota-camry-80', cat='sedans', name='Toyota Camry 80', tab='Camry 80', cls='cls_sedan', desc='d_camry80',
         p=[10000, 12000, 100000], pre='toyota-camry80', n=5, pax=4, bags=3, uses=['use_business', 'use_airport', 'use_city'],
         sp=[['users', 's_4p'], ['bag', 's_3b'], ['snow', 's_clim'], ['bolt', 's_hybrid'], ['seat', 's_leather'], ['audio', 's_jbl'], ['park', 's_park'], ['engine', 's_e_25'], ['gear', 's_auto'], ['shield', 's_safe']]),
    dict(i=9, slug='toyota-camry-75', cat='sedans', name='Toyota Camry 75', tab='Camry 75', cls='cls_sedan', desc='d_camry70',
         p=[8000, 10000, 80000], pre='toyota-camry70', n=5, pax=4, bags=3, uses=['use_airport', 'use_city', 'use_business'],
         sp=[['users', 's_4p'], ['bag', 's_3b'], ['snow', 's_clim'], ['star', 's_popular'], ['seat', 's_leather'], ['audio', 's_audio2'], ['park', 's_park'], ['engine', 's_e_25'], ['gear', 's_auto'], ['shield', 's_safe']]),
    dict(i=4, slug='lexus-lx-600', cat='suv', name='Lexus LX 600', tab='Lexus LX 600', cls='cls_suv_lux', desc='d_lx600',
         p=[35000, 40000, 350000], pre='lexus-lx600', n=8, pax=7, bags=4, uses=['use_vip', 'use_events', 'use_airport', 'use_special'],
         sp=[['users', 's_7p'], ['bag', 's_4b'], ['snow', 's_clim'], ['shield', 's_4wd'], ['seat', 's_leather'], ['audio', 's_mark'], ['tv', 's_screen'], ['engine', 's_e_v6t'], ['gear', 's_auto'], ['mountain', 's_offroad']]),
    dict(i=5, slug='lexus-lx-570', cat='suv', name='Lexus LX 570', tab='Lexus LX 570', cls='cls_suv_lux', desc='d_lx570',
         p=[25000, 30000, 250000], pre='lexus-lx570', n=7, pax=7, bags=4, uses=['use_vip', 'use_events', 'use_airport'],
         sp=[['users', 's_7p'], ['bag', 's_4b'], ['snow', 's_clim'], ['shield', 's_4wd'], ['seat', 's_leather'], ['audio', 's_mark'], ['tv', 's_screen'], ['engine', 's_e_v8_57'], ['gear', 's_auto'], ['mountain', 's_offroad']]),
    dict(i=6, slug='toyota-land-cruiser-300', cat='suv', name='Toyota Land Cruiser 300', tab='Land Cruiser 300', cls='cls_suv_prem', desc='d_lc300',
         p=[30000, 35000, 300000], pre='toyota-lc300', n=6, pax=7, bags=4, uses=['use_vip', 'use_events', 'use_airport'],
         sp=[['users', 's_7p'], ['bag', 's_4b'], ['snow', 's_clim'], ['shield', 's_4wd'], ['seat', 's_leather'], ['audio', 's_jbl'], ['tv', 's_screen'], ['engine', 's_e_v6t'], ['gear', 's_auto'], ['mountain', 's_offroad']]),
    dict(i=7, slug='toyota-land-cruiser-200', cat='suv', name='Toyota Land Cruiser 200', tab='Land Cruiser 200', cls='cls_suv_prem', desc='d_lc200',
         p=[20000, 25000, 200000], pre='toyota-lc200', n=7, pax=7, bags=4, uses=['use_business', 'use_events', 'use_airport'],
         sp=[['users', 's_7p'], ['bag', 's_4b'], ['snow', 's_clim'], ['shield', 's_4wd'], ['seat', 's_leather'], ['audio', 's_jbl'], ['tv', 's_screen'], ['engine', 's_e_v8_46'], ['gear', 's_auto'], ['mountain', 's_offroad']]),
    dict(i=2, slug='mercedes-v-class', cat='vans', name='Mercedes-Benz V-Class', tab='V-Class', cls='cls_minivan', desc='d_vclass',
         p=[20000, 25000, 200000], pre='mercedes-vclass', n=8, pax=6, bags=6, uses=['use_group', 'use_vip', 'use_airport', 'use_events'],
         sp=[['users', 's_6p'], ['bag', 's_6b'], ['snow', 's_clim'], ['tv', 's_media'], ['seat', 's_captain'], ['audio', 's_audio'], ['door', 's_slide'], ['engine', 's_e_v4'], ['gear', 's_auto'], ['wifi', 's_wifi']]),
    dict(i=3, slug='mercedes-sprinter', cat='vans', name='Mercedes-Benz Sprinter', tab='Sprinter', cls='cls_bus', desc='d_sprinter',
         p=[20000, 30000, 200000], pre='mercedes-sprinter', n=8, pax=16, bags=16, uses=['use_group', 'use_events', 'use_airport'],
         sp=[['users', 's_16p'], ['bag', 's_16b'], ['snow', 's_clim'], ['audio', 's_audio2'], ['seat', 's_recline'], ['bulb', 's_led'], ['usb', 's_usb'], ['engine', 's_e_d'], ['gear', 's_auto'], ['shield', 's_safe']]),
]

PARTNERS = [
    ('https://bi.group', 'bi-group.png', 'BI GROUP'), ('https://balqymyz.kz', 'balqymyz.png', 'BalQymyz'),
    ('https://qazexpocongress.kz', 'qazexpocongress.png', 'QazExpoCongress'), ('https://kazakhmys.kz', 'sk-kazakhmys.png', 'СК Казахмыс'),
    ('https://bazisaero.ru', 'bazis-aero.png', 'Bazis Aero'), ('https://kazakhminerals.com', 'kazakh-minerals.png', 'Казах Минералс'),
    ('https://kostanay-minerals.kz', 'kostanay-minerals.png', 'Костанайские Минералы'), ('https://kazrost.kz', 'kazrost.png', 'KAZROST'),
    ('https://qazaqgaz.kz', 'kaztransgas.png', 'КазТрансГаз'), ('https://www.erg.kz', 'erg.png', 'ERG'),
    ('https://tur-ai.kz', 'tur-ai.png', 'Tur-Ai'), ('https://inovatech.kz', 'inova-tech.png', 'Inova Tech'),
    ('https://grandoreon.kz', 'grand-oreon.png', 'Grand Oreon'), ('https://enegix.kz', 'enegix-service.png', 'Enegix Service'),
    ('https://gazenergy.kz', 'gaz-energy-solution.png', 'Gaz Energy Solution'), ('https://climateexpert.kz', 'climate-expert.png', 'Climate Expert'),
    ('https://partnerstravel.kz', 'partners-travel-advisor.png', 'Travel Advisor Kazakhstan'), ('https://n-travel.kz', 'n-travel.png', 'N-travel'),
    ('https://magistral.kz', 'magistral.png', 'Магистраль'), ('https://kpe.com.kz', 'kpe.png', 'Kazakhstan Paramount Engineering'),
]
