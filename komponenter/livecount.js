/* livecount v2 — liten alltid-närvarande badge: "X inne just nu · Y besök totalt".
   Bygger på samma Firebase (ditt-projekt) som resten av sajten. Degraderar tyst om Firebase ej nås.

   Nyheter i v2:
   - "Våra egna" räknas bort: admin-enheter (projekt-admin) och flikar som flaggats med ?nocount=DIN_ADMINNYCKEL
     (sparas i localStorage som projekt-nocount) registrerar varken närvaro, besök eller unika.
   - Unika besökare räknas per sida och totalt (anonymt, via localStorage-vakt per webbläsare).
   - Admin ser en extrarad på varje sida: "Sida: N unika · Unika totalt: M". Vanliga besökare ser den aldrig. */
(function(){
  // ---------- flaggor: admin / nocount (våra egna) ----------
  var isAdmin=false, isNocount=false;
  try{ if(localStorage.getItem("projekt-admin")==="1") isAdmin=true; }catch(e){}
  try{
    if(/[?&]nocount=DIN_ADMINNYCKEL(\b|&|$)/.test(location.search)){ localStorage.setItem("projekt-nocount","1"); }
    if(localStorage.getItem("projekt-nocount")==="1") isNocount=true;
  }catch(e){}
  var internal = isAdmin || isNocount;   // "våra egna" – räknas aldrig

  // stabil sid-nyckel (Firebase-säker)
  var pageKey=(location.pathname||"/").replace(/[.#$\[\]\/]+/g,"_");
  if(!pageKey) pageKey="_";

  // ---------- badge (CSS + DOM) ----------
  try{
    var css='#gm-live{position:fixed;right:10px;bottom:10px;z-index:99999;'
      +'background:rgba(23,21,15,.86);color:#E6B31E;'
      +'font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:12px;letter-spacing:.02em;'
      +'padding:5px 11px;border-radius:14px;box-shadow:0 2px 10px rgba(0,0,0,.35);'
      +'display:flex;flex-direction:column;align-items:flex-end;gap:2px;pointer-events:none;opacity:.93;line-height:1.15;}'
      +'#gm-live .gm-row{display:flex;align-items:center;gap:7px;}'
      +'#gm-live .gm-dot{width:7px;height:7px;border-radius:50%;background:#2E9B2E;animation:gm-live-pulse 2s infinite;flex:0 0 auto;}'
      +'#gm-live b{color:#fff;font-weight:800;}'
      +'#gm-live .gm-sep{opacity:.5;}'
      +'#gm-live .gm-admin{font-size:10.5px;color:#E6B31E;opacity:.95;display:flex;align-items:center;gap:6px;'
      +'border-top:1px solid rgba(230,179,30,.28);margin-top:2px;padding-top:3px;}'
      +'#gm-live .gm-admin .gm-tag{opacity:.7;font-weight:700;}'
      +'@keyframes gm-live-pulse{0%{box-shadow:0 0 0 0 rgba(46,155,46,.7);}70%{box-shadow:0 0 0 6px rgba(46,155,46,0);}100%{box-shadow:0 0 0 0 rgba(46,155,46,0);}}'
      +'@media (max-width:600px){#gm-live{opacity:.58;font-size:11px;padding:4px 9px;right:7px;bottom:7px;border-radius:12px;}'
      +'#gm-live .gm-dot{width:6px;height:6px;}#gm-live .gm-admin{font-size:9.5px;}}'
      +'@media print{#gm-live{display:none;}}';
    var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
    var el=document.createElement('div'); el.id='gm-live';
    var html='<div class="gm-row"><span class="gm-dot"></span><span><b id="gm-live-now">–</b> inne</span>'
      +'<span class="gm-sep">·</span><span><b id="gm-live-tot">–</b> besök</span></div>';
    if(isAdmin){
      html+='<div class="gm-admin"><span class="gm-tag">Denna sida:</span><span><b id="gm-live-upage">–</b> unika</span>'
        +'<span class="gm-sep">·</span><span><b id="gm-live-utot">–</b> unika totalt</span></div>';
    }
    el.innerHTML=html;
    function mount(){ if(document.body && !document.getElementById('gm-live')) document.body.appendChild(el); }
    if(document.body) mount(); else document.addEventListener('DOMContentLoaded',mount);
  }catch(e){ return; }

  // ---------- Firebase: närvaro + total + unika ----------
  try{
    Promise.all([
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js")
    ]).then(function(m){
      var appm=m[0], dbm=m[1];
      var cfg={apiKey:"DIN_FIREBASE_APIKEY",authDomain:"ditt-projekt.firebaseapp.com",
        databaseURL:"https://DITT-PROJEKT-default-rtdb.europe-west1.firebasedatabase.app",
        projectId:"ditt-projekt",storageBucket:"ditt-projekt.firebasestorage.app",
        messagingSenderId:"DITT_SENDER_ID",appId:"1:DITT_SENDER_ID:web:e960187f6c42f3aaeff9cd"};
      var app; try{ app=appm.initializeApp(cfg,"livecount"); }catch(e){ try{ app=appm.getApp("livecount"); }catch(e2){ app=appm.initializeApp(cfg); } }
      var db=dbm.getDatabase(app);
      var ref=dbm.ref, onValue=dbm.onValue, set=dbm.set, remove=dbm.remove, onDisconnect=dbm.onDisconnect, runTransaction=dbm.runTransaction;

      // --- närvaro (presence) --- (våra egna registrerar INTE närvaro)
      if(!internal){
        var id=Math.random().toString(36).slice(2)+Date.now().toString(36);
        var meRef=ref(db,"presence/"+id);
        function beat(){ try{ set(meRef,{t:Date.now()}); }catch(e){} }
        try{ onDisconnect(meRef).remove(); }catch(e){}
        beat(); setInterval(beat,20000);
        window.addEventListener('beforeunload', function(){ try{ remove(meRef); }catch(e){} });
        document.addEventListener('visibilitychange', function(){ if(!document.hidden) beat(); });
      }
      onValue(ref(db,"presence"), function(snap){
        var v=snap.val()||{}, now=Date.now(), n=0;
        Object.keys(v).forEach(function(k){ var r=v[k]; if(r&&r.t&&(now-r.t)<45000) n++;
          else if(r&&r.t&&(now-r.t)>300000){ try{ remove(ref(db,"presence/"+k)); }catch(e){} } });
        var e=document.getElementById('gm-live-now'); if(e) e.textContent=(n||1);
      });

      // --- total besök (en gång per sidladdning; våra egna räknas inte) ---
      if(!internal){ try{ runTransaction(ref(db,"stats/totalVisits"), function(c){ return (c||0)+1; }); }catch(e){} }
      onValue(ref(db,"stats/totalVisits"), function(snap){
        var t=snap.val()||0; var e=document.getElementById('gm-live-tot');
        if(e) e.textContent=Number(t).toLocaleString('sv-SE');
      });

      // --- unika besökare (anonymt, en gång per webbläsare; vakt i localStorage; våra egna räknas inte) ---
      function countUniqueOnce(storeKey, dbPath){
        try{
          if(internal) return;
          if(localStorage.getItem(storeKey)==="1") return;
          runTransaction(ref(db,dbPath), function(c){ return (c||0)+1; });
          localStorage.setItem(storeKey,"1");
        }catch(e){}
      }
      countUniqueOnce("gmu_all","uniq/total");
      countUniqueOnce("gmu_"+pageKey,"uniq/pages/"+pageKey);

      // --- admin-rad: visa unika per sida + unika totalt (bara för admin) ---
      if(isAdmin){
        onValue(ref(db,"uniq/pages/"+pageKey), function(snap){
          var e=document.getElementById('gm-live-upage'); if(e) e.textContent=Number(snap.val()||0).toLocaleString('sv-SE');
        });
        onValue(ref(db,"uniq/total"), function(snap){
          var e=document.getElementById('gm-live-utot'); if(e) e.textContent=Number(snap.val()||0).toLocaleString('sv-SE');
        });
      }
    }).catch(function(){ /* Firebase blockerad/okontaktbar – lämna "–" */ });
  }catch(e){}
})();
