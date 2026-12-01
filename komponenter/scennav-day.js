/* EXEMPELFILMEN – "scen innan / scen efter" på dagsbesked.
   Fristående: egen bildvisare + egen stil. Kräver /scennav/scenes.js (window.GM_SCENES). */
(function(){
  var SC = window.GM_SCENES || [];
  if(!SC.length) return;
  var idx={}; SC.forEach(function(s,i){ idx[s.code]=i; });

  // ---- stil (ljust dagsbesked-tema) ----
  var css = ''
   + '.scennav{display:flex;gap:8px;margin:9px 0 2px;align-items:stretch}'
   + '.scennav .sn{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.035);border:1px solid rgba(0,0,0,.14);border-radius:9px;padding:5px 8px;cursor:pointer;-webkit-tap-highlight-color:transparent}'
   + '.scennav .sn:active{background:rgba(0,0,0,.08)}'
   + '.scennav .sn.empty{opacity:.45;cursor:default}'
   + '.scennav .sn.next{flex-direction:row-reverse;text-align:right}'
   + '.scennav .sn .th{width:48px;height:36px;flex:0 0 auto;border-radius:5px;background:#e7e2d6 center/cover no-repeat;border:1px solid rgba(0,0,0,.18)}'
   + '.scennav .sn .th.no{background:#ece8dd}'
   + '.scennav.scennav-self{margin:9px 0 0}'
   + '.scennav .sn.self{background:rgba(230,179,30,.12);border-color:rgba(230,179,30,.6)}'
   + '.scennav .sn.self .k{color:#9a7b14}'
   + '.scennav .sn .lab{min-width:0;line-height:1.15}'
   + '.scennav .sn .k{font-size:9px;letter-spacing:.06em;text-transform:uppercase;color:#8a8270}'
   + '.scennav .sn .v{font-size:13px;font-weight:700;color:#17150F;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
   + '@media(max-width:420px){.scennav .sn .th{width:42px;height:32px}.scennav .sn .v{font-size:12px}}'
   + '#snLb{position:fixed;inset:0;z-index:9999;background:rgba(12,11,8,.94);display:none;align-items:center;justify-content:center}'
   + '#snLb.open{display:flex}'
   + '#snLb img{max-width:94vw;max-height:82vh;border-radius:8px;box-shadow:0 6px 40px rgba(0,0,0,.6)}'
   + '#snLb .x{position:absolute;top:14px;right:16px;font-size:30px;line-height:1;color:#fff;background:none;border:none;cursor:pointer;padding:6px}'
   + '#snLb .nav{position:absolute;top:50%;transform:translateY(-50%);font-size:40px;color:#fff;background:rgba(0,0,0,.35);border:none;cursor:pointer;padding:8px 14px;border-radius:10px;user-select:none}'
   + '#snLb .nav.prev{left:12px}#snLb .nav.next{right:12px}'
   + '#snLb .cnt{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:#fff;font-size:13px}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  // ---- egen bildvisare ----
  var lb=document.createElement('div'); lb.id='snLb';
  lb.innerHTML='<button class="x" aria-label="Stäng">×</button><button class="nav prev" aria-label="Föregående">‹</button><img alt=""><button class="nav next" aria-label="Nästa">›</button><div class="cnt"></div>';
  document.body.appendChild(lb);
  var lImg=lb.querySelector('img'), lCnt=lb.querySelector('.cnt');
  var cur=[], ci=0;
  function show(){ lImg.src=cur[ci]; lCnt.textContent=cur.length>1?(ci+1)+' / '+cur.length:''; }
  function open(imgs){ if(!imgs||!imgs.length) return; cur=imgs; ci=0; show(); lb.classList.add('open'); }
  function close(){ lb.classList.remove('open'); lImg.src=''; }
  lb.querySelector('.x').onclick=close;
  lb.onclick=function(e){ if(e.target===lb) close(); };
  lb.querySelector('.prev').onclick=function(e){ e.stopPropagation(); ci=(ci-1+cur.length)%cur.length; show(); };
  lb.querySelector('.next').onclick=function(e){ e.stopPropagation(); ci=(ci+1)%cur.length; show(); };
  document.addEventListener('keydown',function(e){
    if(!lb.classList.contains('open')) return;
    if(e.key==='Escape') close();
    else if(e.key==='ArrowLeft'){ ci=(ci-1+cur.length)%cur.length; show(); }
    else if(e.key==='ArrowRight'){ ci=(ci+1)%cur.length; show(); }
  });

  // ---- injektera ----
  function neighbor(code,d){ var i=idx[code]; if(i==null) return null; var j=i+d; return (j>=0&&j<SC.length)?SC[j]:null; }
  function cell(dir,n){
    var span=document.createElement('span'); span.className='sn '+dir;
    var hasImg=n && n.imgs && n.imgs.length>0;
    if(!n) span.className+=' empty';
    var th=document.createElement('span'); th.className='th'+(hasImg?'':' no');
    if(hasImg) th.style.backgroundImage="url('"+n.imgs[0]+"')";
    var lab=document.createElement('span'); lab.className='lab';
    var k=document.createElement('span'); k.className='k'; k.textContent=(dir==='prev'?'‹ Scen innan':'Scen efter ›');
    var v=document.createElement('span'); v.className='v'; v.textContent=n?('Scen '+n.code):'—';
    lab.appendChild(k); lab.appendChild(v);
    span.appendChild(th); span.appendChild(lab);
    if(hasImg) span.addEventListener('click',function(e){ e.stopPropagation(); e.preventDefault(); open(n.imgs); });
    return span;
  }
  // Egen cell: bilder som tillhör SJÄLVA scenen (för scener vi redan tagit delar av).
  function selfCell(code){
    var i=idx[code]; if(i==null) return null;
    var s=SC[i]; if(!s || !s.imgs || !s.imgs.length) return null;
    var span=document.createElement('span'); span.className='sn self';
    var th=document.createElement('span'); th.className='th';
    th.style.backgroundImage="url('"+s.imgs[0]+"')";
    var lab=document.createElement('span'); lab.className='lab';
    var k=document.createElement('span'); k.className='k'; k.textContent='📷 Bilder från scenen';
    var v=document.createElement('span'); v.className='v';
    v.textContent='Scen '+code+' · '+s.imgs.length+(s.imgs.length>1?' bilder':' bild');
    lab.appendChild(k); lab.appendChild(v);
    span.appendChild(th); span.appendChild(lab);
    span.addEventListener('click',function(e){ e.stopPropagation(); e.preventDefault(); open(s.imgs); });
    return span;
  }
  function build(){
    var cards=[].slice.call(document.querySelectorAll('.scard[data-key^="scene-"]'));
    cards.forEach(function(card){
      var sc=card.querySelector('.scen'); if(!sc) return;
      var code=sc.textContent.trim();
      if(idx[code]==null) return;
      var sum=card.querySelector('summary'); if(!sum || sum.querySelector('.scennav')) return;
      var ovP=card.getAttribute("data-prevscene"), ovN=card.getAttribute("data-nextscene");
      var prev = ovP ? (idx[ovP]!=null?SC[idx[ovP]]:null) : neighbor(code,-1);
      var next = ovN ? (idx[ovN]!=null?SC[idx[ovN]]:null) : neighbor(code,1);
      var self=selfCell(code);
      if(!prev && !next && !self) return;
      var hint=sum.querySelector('.manushint');
      // Egen rad med scenens EGNA bilder (om vi tagit delar av scenen) – överst.
      if(self){
        var selfRow=document.createElement('div'); selfRow.className='scennav scennav-self';
        selfRow.appendChild(self);
        if(hint) sum.insertBefore(selfRow, hint); else sum.appendChild(selfRow);
      }
      // "Scen innan / Scen efter" OVANFÖR "Manus ›" så manuset vecklar ut utan hopp.
      if(prev || next){
        var nav=document.createElement('div'); nav.className='scennav';
        nav.appendChild(cell('prev',prev)); nav.appendChild(cell('next',next));
        if(hint) sum.insertBefore(nav, hint); else sum.appendChild(nav);
      }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build); else build();
})();
