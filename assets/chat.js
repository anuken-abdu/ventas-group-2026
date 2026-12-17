/* Ventas Group — ИИ-консультант */
(function(){
'use strict';
var VG=window.VG||{},T=VG.t||{};
var KEY='vg_chat_'+VG.lang,history_=[],busy=false,el={};
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v);}catch(e){return null;}}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function ic(n){return '<svg class="ic"><use href="#i-'+n+'"/></svg>';}

/* ссылки: только на свой сайт и WhatsApp, **жирный** */
function rich(text){
  var h=esc(text);
  h=h.replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>');
  h=h.replace(/(https?:\/\/(?:www\.)?(?:ventasgroup\.kz|wa\.me)[^\s<)]*)/g,function(u){
    var shown=u.replace(/^https?:\/\/(www\.)?/,'');if(shown.length>42)shown=shown.slice(0,40)+'…';
    return '<a href="'+u+'"'+(u.indexOf('wa.me')>-1?' target="_blank" rel="noopener"':'')+'>'+shown+'</a>';
  });
  return h;
}
function splitLead(text){
  var i=text.indexOf('<lead>');
  if(i===-1)return {text:text,lead:null};
  var j=text.indexOf('</lead>',i);
  return {text:(text.slice(0,i)+(j>-1?text.slice(j+7):'')).trim(),lead:j>-1?text.slice(i+6,j).trim():null,partial:j===-1};
}

function build(){
  var w=document.createElement('div');
  w.className='chat';w.setAttribute('role','dialog');w.setAttribute('aria-label',T.chat_title);
  w.innerHTML=
   '<div class="chat-h"><div class="chat-av">'+ic('spark')+'</div><div class="chat-hd"><b>'+esc(T.chat_title)+'</b><span>'+esc(T.chat_sub)+'</span></div>'+
   '<button class="chat-x" aria-label="'+esc(T.close_aria)+'">'+ic('x')+'</button></div>'+
   '<div class="chat-b" aria-live="polite"></div>'+
   '<div class="chips"></div>'+
   '<form class="chat-f"><textarea rows="1" maxlength="1000" placeholder="'+esc(T.chat_ph)+'" aria-label="'+esc(T.chat_ph)+'"></textarea>'+
   '<button class="chat-send" type="submit" aria-label="'+esc(T.chat_send)+'">'+ic('send')+'</button></form>'+
   '<div class="chat-meta"><span>'+esc(T.chat_note)+'</span><button type="button" class="chat-new">'+esc(T.chat_new)+'</button></div>';
  document.body.appendChild(w);
  el.w=w;el.body=w.querySelector('.chat-b');el.chips=w.querySelector('.chips');el.form=w.querySelector('form');
  el.ta=w.querySelector('textarea');el.send=w.querySelector('.chat-send');
  w.querySelector('.chat-x').addEventListener('click',close);
  w.querySelector('.chat-new').addEventListener('click',reset);
  el.form.addEventListener('submit',function(e){e.preventDefault();submit();});
  el.ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&window.matchMedia('(min-width:769px)').matches){e.preventDefault();submit();}});
  el.ta.addEventListener('input',grow);
  (T.chips||[]).forEach(function(c){var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=c;b.addEventListener('click',function(){el.ta.value=c;submit();});el.chips.appendChild(b);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&w.classList.contains('on'))close();});
  window.addEventListener('popstate',function(){if(w.classList.contains('on'))close(true);});
  try{history_=JSON.parse(ss(KEY)||'[]');}catch(e){history_=[];}
  render();
}
function grow(){el.ta.style.height='auto';el.ta.style.height=Math.min(el.ta.scrollHeight,120)+'px';}
function isMobile(){return window.matchMedia('(max-width:768px)').matches;}

function addBubble(cls,html){var d=document.createElement('div');d.className='msg '+cls;d.innerHTML=html;el.body.appendChild(d);return d;}
function addWa(text){
  var a=document.createElement('a');a.className='msg-wa';a.target='_blank';a.rel='noopener';
  a.href=VG.waLink?VG.waLink(text):'https://wa.me/'+VG.wa+'?text='+encodeURIComponent(text||'');
  a.innerHTML=ic('wa')+'<span>'+esc(T.chat_wa)+'</span>';
  el.body.appendChild(a);
}
function scroll(){el.body.scrollTop=el.body.scrollHeight;}
function render(){
  el.body.innerHTML='';
  addBubble('bot',rich(T.chat_hello));
  history_.forEach(function(m){
    if(m.role==='user')addBubble('me',esc(m.content));
    else{var p=splitLead(m.content);if(p.text)addBubble('bot',rich(p.text));if(p.lead)addWa(p.lead);}
  });
  el.chips.style.display=history_.length?'none':'flex';
  scroll();
}
function save(){ss(KEY,JSON.stringify(history_.slice(-30)));}
function reset(){if(busy)return;history_=[];save();render();el.ta.focus();}

function submit(){
  var text=el.ta.value.trim();
  if(!text||busy)return;
  el.ta.value='';grow();
  history_.push({role:'user',content:text});save();
  addBubble('me',esc(text));el.chips.style.display='none';
  if(typeof gtag==='function')gtag('event','ai_chat_message',{lang:VG.lang});
  ask();
}

function ask(){
  busy=true;el.send.disabled=true;
  var bub=addBubble('bot typing','…');scroll();
  var full='';
  fetch('/api/chat/',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({lang:VG.lang,cur:VG.cur,page:location.pathname,messages:history_.slice(-16)})})
  .then(function(r){
    if(!r.ok||!r.body)throw new Error('http '+r.status);
    var reader=r.body.getReader(),dec=new TextDecoder();
    function pump(){return reader.read().then(function(x){
      if(x.done)return;
      full+=dec.decode(x.value,{stream:true});
      var p=splitLead(full);
      bub.classList.remove('typing');bub.innerHTML=rich(p.text||'…');scroll();
      return pump();
    });}
    return pump();
  })
  .then(function(){
    full=full.trim();
    if(!full)throw new Error('empty');
    var p=splitLead(full);
    bub.innerHTML=rich(p.text||'');if(!p.text)bub.remove();
    if(p.lead){addWa(p.lead);if(typeof gtag==='function')gtag('event','ai_chat_lead',{lang:VG.lang});}
    history_.push({role:'assistant',content:full});save();
  })
  .catch(function(){
    bub.classList.remove('typing');bub.innerHTML=esc(T.chat_err);addWa(T.wa_default);
    history_.pop();save();
  })
  .then(function(){busy=false;el.send.disabled=false;scroll();if(!isMobile())el.ta.focus();});
}

function open(){
  if(!el.w)build();
  el.w.classList.add('on');ss('vg_chat_open','1');
  if(isMobile()){document.body.classList.add('chat-lock');try{history.pushState({vgChat:1},'');}catch(e){}}
  else el.ta.focus();
  scroll();
  if(typeof gtag==='function')gtag('event','ai_chat_open',{lang:VG.lang});
}
function close(fromPop){
  el.w.classList.remove('on');ss('vg_chat_open',null);
  document.body.classList.remove('chat-lock');
  if(fromPop!==true&&isMobile()&&history.state&&history.state.vgChat){try{history.back();}catch(e){}}
}
window.VGChat={open:open,close:close};
})();
