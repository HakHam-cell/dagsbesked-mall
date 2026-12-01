/* now-scroll v1 — på dagens dagsbesked: scrolla automatiskt till den tidpunkt vi är på just nu
   (senaste scenen/bandet vars klockslag passerat). Rör inte andra dagar, och inte om en
   hash-länk (t.ex. inkorg/scenhopp) redan styr vart man ska. */
(function(){
  try{
    if(location.hash) return;                 // hash-navigation vinner
    var cur=document.querySelector('.topnav .navbtn-current[data-navdate]');
    if(!cur) return;
    var pageISO=cur.getAttribute('data-navdate');
    var now=new Date();
    var pad=function(n){ return (n<10?'0':'')+n; };
    var todayISO=now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate());
    if(pageISO!==todayISO) return;             // bara dagens sida
    var mins=now.getHours()*60+now.getMinutes();

    function collect(){
      var items=[];
      document.querySelectorAll('main .timeline .stop, main .timeline .band').forEach(function(el){
        var t=el.querySelector('.tid,.btid'); if(!t) return;
        var m=(t.textContent||'').match(/(\d{1,2}):(\d{2})/); if(!m) return;
        items.push({el:el, min:parseInt(m[1],10)*60+parseInt(m[2],10)});
      });
      return items;
    }
    function go(){
      var items=collect(); if(!items.length) return;
      var target=items[0];
      for(var i=0;i<items.length;i++){ if(items[i].min<=mins) target=items[i]; }
      var nav=document.querySelector('.topnav'), hd=document.querySelector('header');
      var off=(nav?nav.offsetHeight:0)+(hd?hd.offsetHeight:0)+8;
      var y=window.pageYOffset + target.el.getBoundingClientRect().top - off;
      window.scrollTo({top:y<0?0:y, behavior:'smooth'});
      // diskret markering av var vi är
      var card=target.el.querySelector('.scard')||target.el;
      if(card && card.style){ card.style.transition='outline .3s'; card.style.outline='2px solid #E6B31E'; card.style.outlineOffset='2px';
        setTimeout(function(){ card.style.outline='none'; }, 2600); }
    }
    // vänta in layout (bilder/typsnitt) innan vi scrollar
    if(document.readyState==='complete') setTimeout(go,400);
    else window.addEventListener('load', function(){ setTimeout(go,400); });
  }catch(e){}
})();

/* Klara dagar/flikar flyttas in bland "tidigare dagar" direkt – utan att vänta på midnatt.
   Lägg till fler klara objekt i DONE_HREFS (flikar) eller DONE_DATES (dagsknappar) nedan.
   "Manus Ida & Väntrum" och Dag 26 (5 okt) är klara. Körs efter den inline-script som
   byggt tidigare-dagar-gruppen, så knapparna hamnar sist i den gruppen (före toggeln). */
(function(){
  try{
    var DONE_HREFS=['/manus-ida-vantrum/','/manus-lorenadagen/'];        // klara flikar (utan eget datum)
    var DONE_DATES=['2026-10-05','2026-10-06','2026-10-07','2026-10-08','2026-10-09','2026-10-12','2026-10-17','2026-11-03'];                 // klara/avklarade dagsknappar – flyttas sist i "tidigare dagar" (Dag 31 / 3 nov filmad)
    function place(){
      var nav=document.querySelector('.topnav'); if(!nav) return;
      var toggle=document.getElementById('nav-earlier-left'); // sitter efter sista tidigare dagen
      function isDone(a){
        var h=a.getAttribute('href'); if(h && DONE_HREFS.indexOf(h)>=0) return true;
        var nd=a.getAttribute('data-navdate'); if(nd && DONE_DATES.indexOf(nd)>=0) return true;
        return false;
      }
      var done=[].slice.call(nav.querySelectorAll('a.navbtn')).filter(isDone);
      if(!done.length) return;
      done.forEach(function(a){ a.classList.add('nav-past'); });   // göms med övriga tidigare dagar
      if(toggle){ done.forEach(function(a){ nav.insertBefore(a, toggle); }); } // placera sist i gruppen
      // Står man på en klar dag/flik: fäll ut gruppen så man ser var man är (som övriga tidigare dagar).
      var cur=nav.querySelector('.navbtn-current');
      if(cur && isDone(cur)){
        nav.classList.remove('hide-past');
        [document.getElementById('nav-earlier-right'),document.getElementById('nav-earlier-left')].forEach(function(b){
          if(b){ var l=b.querySelector('.nb-label'); if(l) l.textContent='Stäng tidigare dagar'; }
        });
      }
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',place); else place();
  }catch(e){}
})();

/* "OBS idag" ska alltid ligga EFTER alla scener (timeline) men FÖRE "Rekvisita & props".
   Flyttas automatiskt på alla dagsbesked – gäller framöver utan manuell placering. */
(function(){
  try{
    function placeObs(){
      var h2s=document.querySelectorAll('main h2'); var obsH=null, rekH=null;
      for(var i=0;i<h2s.length;i++){
        var t=(h2s[i].textContent||'').trim().toLowerCase();
        if(!obsH && t.indexOf('obs idag')===0) obsH=h2s[i];
        if(!rekH && t.indexOf('rekvisita')===0) rekH=h2s[i];
      }
      if(!obsH || !rekH) return;
      var box=obsH.nextElementSibling;
      if(!box || !(box.className||'').split(' ').some(function(c){return c==='obs';})) box=null;
      var parent=rekH.parentNode; if(!parent) return;
      var already = box ? (box.nextElementSibling===rekH && obsH.nextElementSibling===box)
                        : (obsH.nextElementSibling===rekH);
      if(already) return;
      parent.insertBefore(obsH, rekH);
      if(box) parent.insertBefore(box, rekH);
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',placeObs); else placeObs();
  }catch(e){}
})();

/* Grön flik "Manus Lorenadagen" (repmaterial) placeras till VÄNSTER om onsdag (Dag 28, 7 okt) i toppnav. */
(function(){
  try{
    function placeLorena(){
      var nav=document.querySelector('.topnav'); if(!nav) return;
      if(nav.querySelector('a[href="/manus-lorenadagen/"]')) return; // redan inlagd
      var wed=nav.querySelector('a.navbtn[data-navdate="2026-10-07"]'); if(!wed) return;
      var a=document.createElement('a');
      a.className='navbtn navbtn-day nav-past';
      a.href='/manus-lorenadagen/';
      a.style.background='#1E8E3E'; a.style.borderColor='#1E8E3E';
      a.innerHTML='<span class="nb-label" style="color:#fff;">Manus Lorenadagen</span>';
      wed.parentNode.insertBefore(a, wed);
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',placeLorena); else placeLorena();
  }catch(e){}
})();

/* Attention-puls på gröna Möte-fliken (måndag 12 okt). */
(function(){
  try{
    function pulseMote(){
      return; // Möte 12 okt flyttat till tidigare dagar – ingen attention-puls längre
      var tabs=document.querySelectorAll('.topnav a[data-navdate="2026-10-12"]');
      if(!tabs.length) return;
      if(!document.getElementById('gm-mote-style')){
        var st=document.createElement('style'); st.id='gm-mote-style';
        st.textContent='@keyframes gm-mote-pulse{0%{box-shadow:0 0 0 0 rgba(30,142,62,.60),0 0 10px 1px rgba(30,142,62,.45)}70%{box-shadow:0 0 0 10px rgba(30,142,62,0),0 0 16px 4px rgba(30,142,62,.55)}100%{box-shadow:0 0 0 0 rgba(30,142,62,0),0 0 10px 1px rgba(30,142,62,.45)}}'
          +'.gm-mote-glow{animation:gm-mote-pulse 1.6s ease-out infinite;position:relative;z-index:2;}';
        document.head.appendChild(st);
      }
      for(var i=0;i<tabs.length;i++){ tabs[i].classList.add('gm-mote-glow'); }
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',pulseMote); else pulseMote();
  }catch(e){}
})();
/* Variant: två glas skålar (dubbelt), krossas naturligt och bubblet rinner ner – loop var 3:e sek (fredagens flik). */
(function(){
  try{
    function placeCheers(){
      var tabs=document.querySelectorAll('.topnav a[data-navdate="2026-10-09"]');
      if(!tabs.length) return;
      if(!document.getElementById('gm-cheers-style')){
        var st=document.createElement('style'); st.id='gm-cheers-style';
        st.textContent='.topnav{align-items:flex-end;padding-top:30px;}'+'.topnav a[data-navdate="2026-10-09"]{position:relative;overflow:visible;}'+'.topnav a[data-navdate="2026-10-09"] .nb-label{font-size:12px;opacity:.78;}'+'.topnav a[data-navdate="2026-10-09"] .nb-date{font-weight:800;}'+'.gm-cheers{position:absolute;left:50%;top:-31px;width:104px;height:42px;margin-left:-52px;pointer-events:none;z-index:6;}'+'.gm-g{position:absolute;bottom:4px;left:50%;margin-left:-9px;}'+'.gm-gi{transform-origin:50% 86%;display:block;}'+'.gm-g .fl{filter:drop-shadow(0 1px 1px rgba(0,0,0,.25));display:block;}'+'.gm-l{animation:gm-slide-l 3s ease-in-out infinite;}'+'.gm-r{animation:gm-slide-r 3s ease-in-out infinite;}'+'.gm-l .gm-gi{animation:gm-tilt-l 3s ease-in-out infinite;}'+'.gm-r .gm-gi{animation:gm-tilt-r 3s ease-in-out infinite;}'+'.gm-r .fl{transform:scaleX(-1);}'+'@keyframes gm-slide-l{0%{transform:translateX(-54px);opacity:0}12%{opacity:1}20%{transform:translateX(-7px)}38%{transform:translateX(-7px);opacity:1}43%{transform:translateX(-7px) translateY(4px);opacity:0}100%{opacity:0;transform:translateX(-54px)}}'+'@keyframes gm-slide-r{0%{transform:translateX(54px);opacity:0}12%{opacity:1}20%{transform:translateX(7px)}38%{transform:translateX(7px);opacity:1}43%{transform:translateX(7px) translateY(4px);opacity:0}100%{opacity:0;transform:translateX(54px)}}'+'@keyframes gm-tilt-l{0%,18%{transform:rotate(0)}23%{transform:rotate(17deg)}27%{transform:rotate(9deg)}31%{transform:rotate(17deg)}36%{transform:rotate(15deg)}41%{transform:rotate(26deg) scale(1.04)}44%{transform:rotate(38deg) scale(.9)}100%{transform:rotate(0)}}'+'@keyframes gm-tilt-r{0%,18%{transform:rotate(0)}23%{transform:rotate(-17deg)}27%{transform:rotate(-9deg)}31%{transform:rotate(-17deg)}36%{transform:rotate(-15deg)}41%{transform:rotate(-26deg) scale(1.04)}44%{transform:rotate(-38deg) scale(.9)}100%{transform:rotate(0)}}'+'.gm-spark{position:absolute;left:50%;top:-2px;margin-left:-8px;width:16px;height:16px;opacity:0;color:#FFF3B0;font-size:16px;line-height:16px;text-align:center;animation:gm-spark 3s ease-out infinite;text-shadow:0 0 7px #FFD23F;}'+'@keyframes gm-spark{0%,20%{opacity:0;transform:scale(.2)}24%{opacity:1;transform:scale(1.2)}27%{opacity:.2;transform:scale(.8)}31%{opacity:1;transform:scale(1.25)}35%{opacity:0;transform:scale(1.5)}100%{opacity:0}}'+'.gm-shards{position:absolute;left:50%;top:2px;}'+'.sh{position:absolute;left:0;top:0;opacity:0;clip-path:polygon(50% 0,100% 100%,0 100%);animation:gm-shard 3s ease-in infinite;}'+'@keyframes gm-shard{0%,39%{opacity:0;transform:translate(0,0) rotate(0)}43%{opacity:1;transform:translate(calc(var(--dx)*.35),calc(var(--dy)*.2)) rotate(calc(var(--r)*.3))}66%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}100%{opacity:0}}'+'.gm-drops{position:absolute;left:50%;top:6px;}'+'.dp{position:absolute;left:0;top:0;opacity:0;background:linear-gradient(#FDE07A,#EFAE1E);border-radius:50% 50% 50% 50%/62% 62% 38% 38%;box-shadow:0 0 4px rgba(239,174,30,.7);animation:gm-drop 3s ease-in infinite;animation-delay:var(--d);}'+'@keyframes gm-drop{0%,39%{opacity:0;transform:translate(var(--x),-4px) scale(.5)}44%{opacity:1;transform:translate(var(--x),2px) scale(1)}72%{opacity:0;transform:translate(calc(var(--x)*1.15),var(--f)) scale(1.05)}100%{opacity:0}}'+'.gm-pour{position:absolute;left:50%;top:4px;width:3px;height:0;margin-left:-1.5px;background:linear-gradient(#FDE07A,#EFAE1E);border-radius:2px;opacity:0;animation:gm-pour 3s ease-in infinite;}'+'@keyframes gm-pour{0%,40%{opacity:0;height:0}46%{opacity:.95;height:15px}62%{opacity:.55;height:26px}72%{opacity:0;height:30px}100%{opacity:0;height:0}}'+'@media(prefers-reduced-motion:reduce){.gm-l,.gm-r,.gm-l .gm-gi,.gm-r .gm-gi,.gm-spark,.sh,.dp,.gm-pour{animation:none}.gm-l{transform:translateX(-7px)}.gm-r{transform:translateX(7px)}.gm-l .gm-gi{transform:rotate(16deg)}.gm-r .gm-gi{transform:rotate(-16deg)}.sh,.dp,.gm-spark,.gm-pour{opacity:0}}';
        document.head.appendChild(st);
      }
      var FLUTE='<svg class="fl" viewBox="0 0 24 40" width="18" height="30" aria-hidden="true"><path d="M7 4 H17 L14 16 Q12 19.5 10 16 Z" fill="#F4C430"/><path d="M6.5 4 H17.5 L14.3 16.4 Q12 20 9.7 16.4 Z" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="1.25" stroke-linejoin="round"/><rect x="6.2" y="2.6" width="11.6" height="1.8" rx="0.9" fill="#fff"/><rect x="11.2" y="19" width="1.6" height="13" fill="#fff" opacity=".8"/><path d="M6.5 33 H17.5 L16.5 34.6 H7.5 Z" fill="#fff" opacity=".85"/><ellipse cx="12" cy="34.6" rx="6" ry="1.4" fill="#fff" opacity=".85"/><circle cx="10.6" cy="10" r="0.9" fill="#fff"/><circle cx="13.2" cy="7.6" r="0.7" fill="#fff"/><circle cx="12" cy="12.6" r="0.6" fill="#fff"/></svg>';
      var HTML='<div class="gm-cheers">'
        +'<div class="gm-pour"></div>'
        +'<div class="gm-g gm-l"><span class="gm-gi">'+FLUTE+'</span></div>'
        +'<div class="gm-g gm-r"><span class="gm-gi">'+FLUTE+'</span></div>'
        +'<div class="gm-spark">✦</div>'
        +'<div class="gm-shards"><i class="sh" style="--dx:2.8px;--dy:31.2px;--r:252deg;width:6px;height:6px;background:rgba(255,255,255,.92);"></i><i class="sh" style="--dx:16.4px;--dy:20.5px;--r:305deg;width:5px;height:5px;background:rgba(255,255,255,.92);"></i><i class="sh" style="--dx:-8.7px;--dy:32.2px;--r:-207deg;width:6px;height:6px;background:rgba(255,255,255,.92);"></i><i class="sh" style="--dx:-0.2px;--dy:17.3px;--r:338deg;width:5px;height:5px;background:#F4C430;"></i><i class="sh" style="--dx:2.2px;--dy:32.4px;--r:-351deg;width:5px;height:5px;background:rgba(255,255,255,.92);"></i><i class="sh" style="--dx:19.8px;--dy:39.8px;--r:-321deg;width:6px;height:6px;background:rgba(255,255,255,.92);"></i><i class="sh" style="--dx:-7.1px;--dy:21.8px;--r:211deg;width:6px;height:6px;background:rgba(255,255,255,.92);"></i><i class="sh" style="--dx:6.3px;--dy:29.3px;--r:177deg;width:4px;height:4px;background:rgba(255,255,255,.92);"></i><i class="sh" style="--dx:-5.4px;--dy:31.1px;--r:-146deg;width:4px;height:4px;background:rgba(255,255,255,.92);"></i></div>'
        +'<div class="gm-drops"><i class="dp" style="--x:9.2px;--f:33.2px;--d:0.0s;width:7px;height:11px;"></i><i class="dp" style="--x:-9.2px;--f:42.6px;--d:0.13s;width:7px;height:12px;"></i><i class="dp" style="--x:2.7px;--f:30.2px;--d:0.09s;width:6px;height:10px;"></i><i class="dp" style="--x:-3.6px;--f:44.0px;--d:0.15s;width:6px;height:9px;"></i><i class="dp" style="--x:-14.6px;--f:44.0px;--d:0.11s;width:7px;height:12px;"></i><i class="dp" style="--x:10.3px;--f:37.7px;--d:0.17s;width:7px;height:12px;"></i><i class="dp" style="--x:5.7px;--f:36.8px;--d:0.18s;width:6px;height:10px;"></i><i class="dp" style="--x:0.2px;--f:42.1px;--d:0.05s;width:7px;height:11px;"></i><i class="dp" style="--x:-5.5px;--f:33.0px;--d:0.19s;width:5px;height:7px;"></i><i class="dp" style="--x:6.4px;--f:32.8px;--d:0.12s;width:6px;height:11px;"></i><i class="dp" style="--x:6.7px;--f:43.0px;--d:0.07s;width:7px;height:11px;"></i></div>'
        +'</div>';
      for(var i=0;i<tabs.length;i++){ var ex=tabs[i].querySelector('.gm-cheers'); if(ex) ex.parentNode.removeChild(ex); tabs[i].insertAdjacentHTML('afterbegin',HTML); }
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',placeCheers); else placeCheers();
  }catch(e){}
})();
