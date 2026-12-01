/* manus-reader v7 — pil-ner flyttar INTE läsaren: nästa scen fälls in där pil-ner-raden låg så
   man bara läser vidare. Pil-upp hoppar till förra scenens början (som förut).
   "Scenen innan"-raden ligger STILLA överst (ovanför scenens text) och
   "Scenen efter"-raden STILLA nederst (under scenens text). Ingen sticky: raderna följer med
   texten när man scrollar, så pil-upp försvinner uppåt när man börjar läsa och pil-ner dyker
   upp först när scenens text är slut. Var rad har "⟲ Till scen X" (visas när man bläddrat).
   Grannscener: skarp text (ingen blur), lätt nedtonad + guld vänsterlinje så man ser att det
   är kringliggande scener, inte den vi filmar. */
(function(){
  if(!window.GM_MANUS_ORDER || !window.GM_MANUS) return;
  var ORDER=window.GM_MANUS_ORDER, M=window.GM_MANUS;

  var css=''+
  '.scard .manusbody.m-ready{max-height:68vh;overflow-y:auto;-webkit-overflow-scrolling:touch;position:relative;}'+
  '.m-scene{opacity:.86;padding:2px 0 2px 12px;border-left:3px solid #E6D9A8;margin:4px 0;}'+
  '.m-scene .m-slug{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;'+
    'text-transform:uppercase;letter-spacing:.05em;font-size:12.5px;color:#6B665C;'+
    'margin:6px 0 4px;border-top:1px dashed #E4DFD2;padding-top:8px;}'+
  '.m-current{position:relative;}'+
  '.m-curhead,.m-curfoot{display:none;}'+
  '.manusbody.m-hasload .m-curhead, .manusbody.m-hasnext .m-curfoot{display:block;font-family:"Barlow Condensed","Arial Narrow",sans-serif;'+
    'font-weight:800;text-transform:uppercase;letter-spacing:.05em;font-size:12.5px;color:#E6B31E;'+
    'background:#17150F;padding:6px 11px;border-radius:6px;margin:8px 0 10px;}'+
  '.m-navtop,.m-navbot{position:static;background:#FAF7EF;}'+
  '.m-navtop{padding:2px 0 6px;margin-bottom:6px;border-bottom:1px solid #E4DFD2;}'+
  '.m-navbot{padding:6px 62px 2px 0;margin-top:6px;border-top:1px solid #E4DFD2;}'+
  '.m-navrow{display:flex;gap:6px;margin:4px 0;}'+
  '.m-navrow .go{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 10px;'+
    'background:#FBF7EC;border:1px dashed #E6B31E;border-radius:9px;cursor:pointer;user-select:none;'+
    'font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;letter-spacing:.03em;'+
    'text-transform:uppercase;font-size:12.5px;color:#8a5a00;}'+
  '.m-navrow .go:active{background:#f0e4c4;}'+
  '.m-navrow .go[hidden]{display:none;}'+
  '.m-navrow .go .chev{font-size:15px;line-height:1;}'+
  '.m-navrow .back{flex:0 0 auto;display:none;align-items:center;gap:6px;padding:8px 13px;'+
    'background:#17150F;color:#E6B31E;border-radius:9px;cursor:pointer;user-select:none;'+
    'font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;letter-spacing:.03em;'+
    'text-transform:uppercase;font-size:12px;}'+
  '.manusbody.m-hasload .m-navrow .back{display:flex;}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  function sceneNode(num){
    var d=M[num]; if(!d) return null;
    var wrap=document.createElement('div'); wrap.className='m-scene';
    var slug=document.createElement('div'); slug.className='m-slug';
    slug.textContent='Scen '+num+(d.slug?' · '+d.slug:'');
    wrap.appendChild(slug);
    var bd=document.createElement('div'); bd.innerHTML=d.html||''; wrap.appendChild(bd);
    return wrap;
  }

  function build(card){
    if(card.__mreader) return;
    var num=(card.getAttribute('data-key')||'').replace('scene-','');
    var idx=ORDER.indexOf(num);
    var body=card.querySelector('.manusbody');
    if(idx<0 || !body){ card.__mreader=true; return; }
    card.__mreader=true;

    var cur=document.createElement('div'); cur.className='m-current';
    while(body.firstChild) cur.appendChild(body.firstChild);
    // Tillagda scener/plockbilder utan inlagt manus: hämta scenens manus automatiskt ur manusdatan,
    // så att även extrascener får manus + pil upp/ner.
    if(!cur.querySelector('.replik,.action,.rollnamn') && M[num] && M[num].html){
      var inj=document.createElement('div'); inj.innerHTML=M[num].html; cur.appendChild(inj);
    }
    var curHead=document.createElement('div'); curHead.className='m-curhead';
    curHead.textContent='▶ Scen '+num+' · scenen vi filmar';
    cur.insertBefore(curHead, cur.firstChild);   // syns när grannscener laddats – visar var scenen börjar igen
    var curFoot=document.createElement('div'); curFoot.className='m-curfoot';
    curFoot.textContent='▲ Scen '+num+' slut · scenen vi filmar';
    cur.appendChild(curFoot);                     // syns när nästa scen laddats – visar var scenen slutar
    var prevHost=document.createElement('div'); prevHost.className='m-prevhost';
    var nextHost=document.createElement('div'); nextHost.className='m-nexthost';

    function mkrow(cls){
      var row=document.createElement('div'); row.className='m-navrow '+cls;
      var go=document.createElement('div'); go.className='go';
      var back=document.createElement('div'); back.className='back';
      back.innerHTML='<span>⟲</span> Till scen '+num;
      row.appendChild(go); row.appendChild(back);
      return {row:row, go:go, back:back};
    }
    var rUp=mkrow('up'), rDown=mkrow('down');
    var navTop=document.createElement('div'); navTop.className='m-navtop'; navTop.appendChild(rUp.row);
    var navBot=document.createElement('div'); navBot.className='m-navbot'; navBot.appendChild(rDown.row);

    body.appendChild(navTop);   // överst
    body.appendChild(prevHost);
    body.appendChild(cur);
    body.appendChild(nextHost);
    body.appendChild(navBot);   // nederst
    body.classList.add('m-ready');

    var pPtr, nPtr;
    function nextValid(p,dir){ while(p>=0 && p<ORDER.length){ if(M[ORDER[p]]) return p; p+=dir; } return -1; }
    function refresh(){
      if(pPtr>=0){ rUp.go.hidden=false; rUp.go.innerHTML='<span class="chev">▲</span> Scenen innan · scen '+ORDER[pPtr]; }
      else rUp.go.hidden=true;
      if(nPtr>=0){ rDown.go.hidden=false; rDown.go.innerHTML='<span class="chev">▼</span> Scenen efter · scen '+ORDER[nPtr]; }
      else rDown.go.hidden=true;
      body.classList.toggle('m-hasload', !!(prevHost.children.length||nextHost.children.length));
      body.classList.toggle('m-hasnext', !!nextHost.children.length);
    }
    function reset(scroll){
      prevHost.innerHTML=''; nextHost.innerHTML='';
      pPtr=nextValid(idx-1,-1); nPtr=nextValid(idx+1,1); refresh();
      if(scroll){
        body.scrollTop=0;
        var navbar=document.querySelector('.topnav'), hd=document.querySelector('header');
        var off=(navbar?navbar.offsetHeight:0)+(hd?hd.offsetHeight:0)+10;
        window.scrollBy({top:cur.getBoundingClientRect().top-off, behavior:'smooth'});
      }
    }
    rUp.go.addEventListener('click',function(e){
      e.preventDefault(); e.stopPropagation();
      if(pPtr<0) return;
      var node=sceneNode(ORDER[pPtr]); if(!node) return;
      prevHost.insertBefore(node, prevHost.firstChild);
      pPtr=nextValid(pPtr-1,-1); refresh();
      body.scrollTop=Math.max(0, node.offsetTop-navTop.offsetHeight-4);
    });
    rDown.go.addEventListener('click',function(e){
      e.preventDefault(); e.stopPropagation();
      if(nPtr<0) return;
      var node=sceneNode(ORDER[nPtr]); if(!node) return;
      var keep=body.scrollTop;            // flytta inte läsaren alls
      nextHost.appendChild(node);         // nästa scen fälls in där pil-ner låg
      nPtr=nextValid(nPtr+1,1); refresh();
      body.scrollTop=keep;                // behåll exakt samma position
    });
    rUp.back.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); reset(true); });
    rDown.back.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); reset(true); });

    reset(false);
  }

  function wire(){
    document.querySelectorAll('.scard[data-key^="scene-"]').forEach(function(card){
      card.addEventListener('toggle',function(){ if(card.open) build(card); });
      if(card.open) build(card);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',wire); else wire();
})();
