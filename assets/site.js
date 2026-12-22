/* Ventas Group — общий скрипт страниц */
(function(){
'use strict';
var VG=window.VG||{},T=VG.t||{};
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){return null;}}

/* ---------- WhatsApp и конверсии Google Ads ---------- */
function waLink(txt){return 'https://wa.me/'+VG.wa+'?text='+encodeURIComponent(txt||T.wa_default);}
VG.waLink=waLink;
$$('.wa-link').forEach(function(a){
  var car=a.getAttribute('data-wa-car');
  a.href=waLink(car?T.wa_car.replace('{name}',car):T.wa_default);
});
function trackLead(){if(typeof gtag!=='function')return;gtag('event','conversion',{'send_to':'AW-18645408599/jyYrCOSFotAdENe26bpF','value':1.0,'currency':'USD','transport_type':'beacon'});gtag('event','conversion',{'send_to':'AW-16876875188/PPubCNWt1YYcELTbwu8-','transport_type':'beacon'});}
VG.trackLead=trackLead;
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href*="wa.me/"], a[href^="tel:"]');
  if(a){trackLead();hit((a.getAttribute('href')||'').indexOf('tel:')===0?'call':'wa');}
},true);

/* ---------- отчёты о посетителях: Telegram-бот и панель статистики ---------- */
var API='https://ventas-group.vercel.app',T0=Date.now(),sent={},MDL='',OV='';
try{if(navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues)navigator.userAgentData.getHighEntropyValues(['model','platformVersion']).then(function(v){MDL=(v&&v.model)||'';OV=(v&&v.platformVersion)||'';}).catch(function(){});}catch(e){}
/* id устройства для защиты от скликивания: случайный, без личных данных, хранится в браузере */
var DID='';try{DID=localStorage.getItem('_vgd')||'';if(!/^[a-z0-9]{16}$/.test(DID)){DID=(Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g,'').slice(0,16);localStorage.setItem('_vgd',DID);}}catch(e){}
var HUMAN=false;
function hit(t){
  try{
    if(navigator.webdriver||!/(^|\.)ventasgroup\.kz$|^ventas-group\.vercel\.app$/.test(location.hostname))return;
    var st=window.sessionStorage,ls=window.localStorage;
    if(t==='pv'){if(st.getItem('_h1'))return;st.setItem('_h1','1');ls.setItem('_h1n',String((+ls.getItem('_h1n')||0)+1));}
    else{if(sent[t]&&Date.now()-sent[t]<60000)return;sent[t]=Date.now();}
    var q={},u=new URLSearchParams(location.search);
    ['gclid','gbraid','wbraid','utm_source','utm_campaign','source'].forEach(function(k){var v=u.get(k);if(v)q[k]=v.slice(0,80);});
    if(t==='pv')st.setItem('_h1q',JSON.stringify({q:q,r:document.referrer||''}));
    var first={};try{first=JSON.parse(st.getItem('_h1q')||'{}');}catch(e){}
    var data=JSON.stringify({t:t,p:location.pathname,r:first.r||document.referrer||'',q:first.q||q,n:+ls.getItem('_h1n')||1,d:t==='pv'?0:Math.round((Date.now()-T0)/1000),m:MDL.slice(0,60),ov:OV.slice(0,12),sw:screen.width,sh:screen.height,dpr:window.devicePixelRatio||1,tp:navigator.maxTouchPoints||0,did:DID});
    if(navigator.sendBeacon)navigator.sendBeacon(API+'/api/hit/',new Blob([data],{type:'text/plain;charset=UTF-8'}));
    else fetch(API+'/api/hit/',{method:'POST',headers:{'content-type':'text/plain;charset=UTF-8'},body:data,keepalive:true});
  }catch(e){}
}
VG.hit=hit;
/* «новый посетитель» засчитывается только после действия живого человека: роботы и превью ссылок в отчёты не попадают */
(function(){
  var done=false,moves=0,evs=['scroll','pointerdown','touchstart','keydown','mousemove','wheel'];
  function human(e){
    if(done)return;
    if(e.type==='mousemove'&&++moves<4)return;
    if(e.type==='scroll'&&(window.scrollY||0)<30)return;
    if(Date.now()-T0<600)return;
    done=true;HUMAN=true;evs.forEach(function(n){window.removeEventListener(n,human,true);});
    hit('pv');
  }
  evs.forEach(function(n){window.addEventListener(n,human,{capture:true,passive:true});});
})();
window.addEventListener('appinstalled',function(){hit('app');});
/* ---------- приложение на телефоне: service worker и кнопка установки ---------- */
if('serviceWorker' in navigator&&/(^|\.)ventasgroup\.kz$|^ventas-group\.vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)){
  window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});
}
var DEFER=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();DEFER=e;});
window.addEventListener('appinstalled',function(){try{if(typeof gtag==='function')gtag('event','app_install');}catch(e){}});
(function(){
  var btn=$('[data-install]');if(!btn)return;
  var st=$('[data-app-status]');
  function say(s){if(st){st.textContent=s;st.hidden=false;}}
  var ua=navigator.userAgent,ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var card=$(ios?'#app-ios':(/android/i.test(ua)?'#app-android':'#app-pc'));if(card)card.classList.add('on');
  var inApp=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  if(inApp){btn.hidden=true;say(T.app_inapp);return;}
  btn.addEventListener('click',function(){
    if(DEFER){var d=DEFER;DEFER=null;d.prompt();if(d.userChoice)d.userChoice.then(function(r){if(r&&r.outcome==='accepted'){say(T.app_done);btn.hidden=true;}}).catch(function(){});return;}
    say(ios?T.app_ios_hint:T.app_manual);
    var c=$(ios?'#app-ios':'#how');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});
  });
  window.addEventListener('appinstalled',function(){say(T.app_done);btn.hidden=true;});
})();
/* защита от скликивания: переход с рекламы отмечается сразу при загрузке, а при уходе — время на сайте и были ли действия */
(function(){
  try{
    if(navigator.webdriver||!/(^|\.)ventasgroup\.kz$|^ventas-group\.vercel\.app$/.test(location.hostname))return;
    var u=new URLSearchParams(location.search),g=u.get('gclid')||u.get('gbraid')||u.get('wbraid');
    if(!g)return;
    var st=window.sessionStorage,key='_vga'+g.slice(-24);
    if(st.getItem(key))return;st.setItem(key,'1');
    function send(o){var data=JSON.stringify(o);if(navigator.sendBeacon)navigator.sendBeacon(API+'/api/hit/',new Blob([data],{type:'text/plain;charset=UTF-8'}));else fetch(API+'/api/hit/',{method:'POST',headers:{'content-type':'text/plain;charset=UTF-8'},body:data,keepalive:true});}
    send({t:'ad',p:location.pathname,q:{gclid:g.slice(0,80)},did:DID,m:MDL.slice(0,60),sw:screen.width,sh:screen.height,dpr:window.devicePixelRatio||1,tp:navigator.maxTouchPoints||0});
    var left=false;
    function leave(){if(left)return;left=true;send({t:'adx',d:Math.round((Date.now()-T0)/1000),h:HUMAN?1:0,did:DID,q:{gclid:g.slice(0,80)}});}
    window.addEventListener('pagehide',leave);
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')leave();});
  }catch(e){}
})();

/* ---------- навбар, наверх, назад ---------- */
var navbar=$('#navbar'),upBtn=$('#upBtn');
function onScroll(){var y=window.scrollY;navbar.classList.toggle('scrolled',y>40);upBtn.classList.toggle('on',y>300);}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
upBtn.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
$$('[data-back]').forEach(function(b){
  b.addEventListener('click',function(e){
    var same=document.referrer&&document.referrer.indexOf(location.origin)===0;
    if(same&&history.length>1){e.preventDefault();history.back();}
  });
});
if(document.body.querySelector('.car-page'))navbar.classList.add('scrolled');


/* ---------- видео на главной: грузится после страницы ---------- */
(function(){
  var hv=$('.hero-video');if(!hv)return;
  var rm=window.matchMedia('(prefers-reduced-motion:reduce)').matches,sd=navigator.connection&&navigator.connection.saveData;
  if(rm||sd)return;
  function start(){
    hv.muted=true;hv.setAttribute('muted','');hv.setAttribute('autoplay','');
    hv.src=window.matchMedia('(max-width:768px)').matches?hv.dataset.m:hv.dataset.d;
    hv.addEventListener('playing',function(){hv.classList.add('on');},{once:true});
    var p=hv.play();if(p&&p.catch)p.catch(function(){});
  }
  if(document.readyState==='complete')setTimeout(start,150);else window.addEventListener('load',function(){setTimeout(start,150);});
})();

/* ---------- меню ---------- */
var burger=$('#burger'),drawer=$('#drawer'),dbg=$('#drawerBg');
function openDrawer(){burger.classList.add('open');drawer.classList.add('on');dbg.classList.add('on');document.body.style.overflow='hidden';}
function closeDrawer(){burger.classList.remove('open');drawer.classList.remove('on');dbg.classList.remove('on');document.body.style.overflow='';}
burger.addEventListener('click',function(){drawer.classList.contains('on')?closeDrawer():openDrawer();});
dbg.addEventListener('click',closeDrawer);
$('#drawerClose').addEventListener('click',closeDrawer);
$$('.d-link,.d-model',drawer).forEach(function(a){a.addEventListener('click',closeDrawer);});
$('#dFleetBtn').addEventListener('click',function(){var o=this.classList.toggle('open');$('#dFleetSub').classList.toggle('open',o);});
$$('.d-cat').forEach(function(h){h.addEventListener('click',function(){var o=h.classList.toggle('open');$('.d-models[data-models="'+h.dataset.cat+'"]').classList.toggle('open',o);});});

var langBox=$('#lang');
$('#langBtn').addEventListener('click',function(e){e.stopPropagation();langBox.classList.toggle('open');});
document.addEventListener('click',function(){langBox.classList.remove('open');});

/* ---------- каталог ---------- */
$$('.cat-tab').forEach(function(tab){
  tab.addEventListener('click',function(){
    $$('.cat-tab').forEach(function(x){x.classList.toggle('active',x===tab);});
    $$('.cat-panel').forEach(function(p){p.classList.toggle('active',p.dataset.cat===tab.dataset.cat);});
  });
});
$$('.cat-panel').forEach(function(panel){
  $$('.model-tab',panel).forEach(function(tab){
    tab.addEventListener('click',function(){
      $$('.model-tab',panel).forEach(function(x){x.classList.toggle('active',x===tab);});
      $$('.car',panel).forEach(function(c){c.classList.toggle('active',c.dataset.car===tab.dataset.car);});
    });
  });
});
$$('.specs-btn').forEach(function(btn){
  btn.addEventListener('click',function(){
    var o=btn.classList.toggle('open');btn.nextElementSibling.classList.toggle('open',o);
    $('.specs-lbl',btn).textContent=o?T.specs_hide:T.specs_show;
  });
});
$$('.car').forEach(function(car){
  var main=$('.gal-img',car),thumbs=$$('.thumb',car);
  thumbs.forEach(function(th,i){
    th.addEventListener('click',function(){
      thumbs.forEach(function(x){x.classList.toggle('active',x===th);});
      main.style.opacity='0';
      setTimeout(function(){main.src=th.dataset.full;main.style.opacity='1';},140);
      car._idx=i;
    });
  });
  $('.gal-main',car).addEventListener('click',function(){lbOpen(thumbs.map(function(t){return t.dataset.full;}),car._idx||0);});
});

/* ---------- лайтбокс ---------- */
var lb=$('#lb'),lbImg=$('#lbImg'),lbSet=[],lbI=0;
function lbPaint(){lbImg.src=lbSet[lbI];$('#lbCount').textContent=(lbI+1)+' / '+lbSet.length;var m=lbSet.length>1;$('.lb-prev').style.display=$('.lb-next').style.display=m?'flex':'none';$('#lbCount').style.display=m?'block':'none';}
function lbOpen(set,i){lbSet=set;lbI=i||0;lb.classList.add('on');document.body.style.overflow='hidden';lbPaint();}
function lbNav(d){lbI=(lbI+d+lbSet.length)%lbSet.length;lbPaint();}
function lbClose(){lb.classList.remove('on');document.body.style.overflow='';}
lb.addEventListener('click',function(e){var b=e.target.closest('[data-lb]');if(!b)return;var a=b.dataset.lb;if(a==='close')lbClose();else lbNav(a==='next'?1:-1);});
document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')lbClose();if(e.key==='ArrowRight')lbNav(1);if(e.key==='ArrowLeft')lbNav(-1);});
(function(){var x0=0;lb.addEventListener('touchstart',function(e){x0=e.changedTouches[0].clientX;},{passive:true});lb.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50&&lbSet.length>1)lbNav(dx<0?1:-1);});})();
$$('.cert').forEach(function(c){c.addEventListener('click',function(){lbOpen($$('.cert img').map(function(i){return i.getAttribute('src');}),+c.dataset.cert);});});

/* ---------- валюта: тенге -> USD / CNY / JPY по курсу НБ РК ---------- */
var box=$('#rateBox'),RATE=null,showKzt=false;
var kztFmt=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
function fmtKzt(n){return kztFmt.format(n).replace(/\s/g,'\u00a0')+'\u00a0₸';}
function fmtCur(n){
  var step=VG.cur==='JPY'?10:1;
  return new Intl.NumberFormat(VG.locale,{style:'currency',currency:VG.cur,maximumFractionDigits:0,minimumFractionDigits:0}).format(Math.round(n/step)*step);
}
function paintPrices(){
  var conv=RATE&&!showKzt;
  $$('.pz').forEach(function(el){var k=+el.dataset.kzt;el.textContent=conv?fmtCur(k/RATE.rate):fmtKzt(k);});
  if(!box)return;
  if(!RATE){return;}
  var d=new Date(RATE.date+'T12:00:00');
  var ds=isNaN(d)?RATE.date:new Intl.DateTimeFormat(VG.locale,{day:'numeric',month:'long',year:'numeric'}).format(d);
  var rs=new Intl.NumberFormat(VG.locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(RATE.rate);
  var note=T.rate_note.replace('{cur}',T['cur_name_'+VG.cur]).replace('{date}',ds).replace('{code}',VG.cur).replace('{rate}','<b>'+rs+'</b>');
  var sw=showKzt?T.rate_to_cur.replace('{cur}',T['cur_name_'+VG.cur]):T.rate_to_kzt;
  box.innerHTML=note+' <button type="button" class="rate-sw" id="rateSw">'+sw+'</button>';
  box.classList.add('on');
  $('#rateSw').addEventListener('click',function(){showKzt=!showKzt;store('vg_kzt',showKzt?'1':null);paintPrices();});
}
VG.priceText=function(kzt){return RATE&&!showKzt?fmtCur(kzt/RATE.rate):fmtKzt(kzt);};
if(VG.cur&&VG.cur!=='KZT'){
  showKzt=store('vg_kzt')==='1';
  var cached=null;try{cached=JSON.parse(store('vg_rates')||'null');}catch(e){}
  var fresh=cached&&cached.t&&(Date.now()-cached.t<3*3600e3);
  function use(data){
    var r=data&&data.rates&&data.rates[VG.cur];
    if(!r){if(box){box.textContent=T.rate_fail;box.classList.add('on');}return;}
    RATE={rate:r,date:data.date,source:data.source};VG.rate=RATE;paintPrices();
  }
  if(fresh)use(cached.d);
  else{
    if(box){box.textContent=T.rate_wait;box.classList.add('on');}
    fetch('/api/rates/').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){store('vg_rates',JSON.stringify({t:Date.now(),d:d}));use(d);})
    .catch(function(){if(cached)use(cached.d);else if(box){box.textContent=T.rate_fail;box.classList.add('on');}});
  }
}

/* ---------- ИИ-чат: скрипт грузится только по клику ---------- */
var aiBtn=$('#aiBtn'),chatLoading=false;
function openChat(){
  if(window.VGChat){window.VGChat.open();return;}
  if(chatLoading)return;chatLoading=true;
  var s=document.createElement('script');s.src='/assets/chat.js?v='+(VG.cv||'1');s.onload=function(){window.VGChat.open();};
  document.head.appendChild(s);
}
aiBtn.addEventListener('click',openChat);
VG.openChat=openChat;
try{if(sessionStorage.getItem('vg_chat_open')==='1'&&window.matchMedia('(min-width:769px)').matches)openChat();else sessionStorage.removeItem('vg_chat_open');}catch(e){}
})();
