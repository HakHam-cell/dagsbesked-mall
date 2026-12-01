/* scenlevel v2 — Scenlevel (svårighetsgrad) på dagsbeskedets scenkort.
   Punkt 1–6 i Carls förslag (10 okt).
   1) Färgad level-bricka med namn, 2) Högsta level överst på dagen,
   3) Kravlista (shotlist/floorplan/storyboard/rep/säkerhet) som bockas av — delad som rekvisitan,
   4) Faktor-editor i admin-läge som räknar ut leveln (+ justering ±1 med kommentar),
   5) Siffror per level på Siffror-sidan, 6) Tidsförslag per scen (uppstart + inspelning) med
      dag-varning när tiden inte räcker.

   Nivåtrappa: 0 = Easy, 1–2 = Medium, 3–4 = Hard, 5–6 = Extreme, 7+ = Nightmare.
   En röd faktor (stunt/eld/höjd/vatten/vapen) ger alltid lägst Extreme.
   Delad sync via samma Firebase som rekvisitan (admin skriver, alla läser). Faller tillbaka
   på localStorage om Firebase inte når fram, så sidan alltid funkar. Admin-läge: ?admin=... (projekt-admin).

   Seed-gradering nedan (LEVELS). Admin kan skriva över per scen via faktor-editorn. */
(function(){
  "use strict";

  /* ---------- Seed-gradering (de inspelningsdagar som är kvar) ---------- */
  var LEVELS = {
    /* --- Kvarvarande dagar (handgraderade) --- */
    "48":  {pts:1, factors:["statister20"], why:"Kostymklädda herrar runt bordet · statister (+1)"},
    "81":  {pts:0, factors:[], why:"Två roller · kontor · dag"},
    "21":  {pts:0, factors:[], why:"Två roller · kontor · dag"},
    "76":  {pts:2, factors:["engangs"], why:"Telefonen kastas i väggen · engångsmoment (+2)"},
    "82":  {pts:1, factors:["roller3_4"], why:"Tre roller (+1) · 4 sidor"},
    "41X": {pts:1, factors:["kamerafoljer"], why:"Går genom entré, trappa och korridorer (+1)"},
    "52E": {pts:2, factors:["nattinne","statister20"], why:"Natt inne (+1) · statister (+1) · MOS"},
    "64":  {pts:0, factors:[], why:"Inga roller · dag · gårdsplan"},
    "67":  {pts:7, red:true, factors:["roller3_4","statister20","stunt","fordon"], why:"Fyra roller (+1) · raggare som statister (+1) · slagsmål (+3) · bilen flyr (+2)"},
    "44B": {pts:7, red:true, factors:["eld","barndjur","tidsfonster"], why:"Explosion (+3) · barn (+2) · solnedgång 16:15 (+2)"},
    "44D": {pts:4, factors:["barndjur","nattute"], why:"Barn (+2) · mörker ute (+2)"},
    /* --- Retroaktiv förstagradering av tidigare scener (auto ur scriptan, kalibreras mot verklig tid) --- */
    "1": {pts:0, factors:[], why:"1 roll · dag · interiör"},
    "1A": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "1C": {pts:0, factors:[], why:"1 roll · dag · exteriör"},
    "1D": {pts:5, red:true, factors:["vatten","tidsfonster"], why:"Vatten (+3) · Tidsfönster (+2)"},
    "2": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "3": {pts:0, factors:[], why:"utan dialog · dag · interiör"},
    "4": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "4A": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "5": {pts:2, factors:["fordon"], why:"Fordon i rörelse (+2)"},
    "6": {pts:2, factors:["fordon"], why:"Fordon i rörelse (+2)"},
    "6X": {pts:2, factors:["fordon"], why:"Fordon i rörelse (+2)"},
    "7": {pts:3, factors:["fordon"], why:"Cykel i rörelse (+2) · allmän väg (+1)"},
    "8": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "9": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "10": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "11": {pts:0, factors:[], why:"utan dialog · dag · interiör"},
    "12": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "13": {pts:2, factors:["fordon"], why:"Fordon i rörelse (+2)"},
    "14": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "15": {pts:2, factors:["barndjur"], why:"Barn/djur (+2)"},
    "16": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "17": {pts:4, factors:["roller5","statister20"], why:"Sex roller (+2) · publik på ett femtiotal (+2)"},
    "18": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "18B": {pts:0, factors:[], why:"1 roll · dag · interiör"},
    "19": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "20A": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "22": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "23": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "23B": {pts:0, factors:[], why:"1 roll · dag · interiör"},
    "24": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "25": {pts:2, factors:["fordon"], why:"Fordon i rörelse (+2)"},
    "26": {pts:0, factors:[], why:"2 roller · dag · exteriör"},
    "27A": {pts:2, factors:["barndjur"], why:"Barn/djur (+2)"},
    "27B": {pts:3, factors:["barndjur","roller3_4"], why:"Barn/djur (+2) · 3–4 roller (+1)"},
    "28": {pts:0, factors:[], why:"1 roll · dag · interiör"},
    "29": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "30": {pts:3, red:true, factors:["hojd"], why:"Höjd (+3)"},
    "31": {pts:0, factors:[], why:"2 roller · kväll · exteriör"},
    "32": {pts:3, red:true, factors:["hojd"], why:"Höjd (+3)"},
    "32X": {pts:3, red:true, factors:["hojd"], why:"Höjd (+3)"},
    "33A": {pts:0, factors:[], why:"2 roller · kväll · interiör"},
    "33B": {pts:0, factors:[], why:"2 roller · kväll · interiör"},
    "33L": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "34": {pts:7, red:true, factors:["hojd","roller5","nattute"], why:"Höjd (+3) · 5+ roller (+2) · Natt utomhus (+2)"},
    "35": {pts:10, red:true, factors:["roller5","nattute","hojd","stunt"], why:"Sex roller (+2) · natt ute (+2) · höjd (+3) · stunt (+3)"},
    "36": {pts:4, factors:["roller5","nattute"], why:"5+ roller (+2) · Natt utomhus (+2)"},
    "39": {pts:0, factors:[], why:"1 roll · morgon · interiör"},
    "39A": {pts:0, factors:[], why:"2 roller · morgon · interiör"},
    "40": {pts:1, factors:["roller3_4"], why:"Spänd frukost · vid poolen (ej i vattnet)"},
    "41": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "42": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "43": {pts:3, factors:["barndjur","roller3_4"], why:"Barn/djur (+2) · 3–4 roller (+1)"},
    "44A": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "44C": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "44E": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "45": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "46": {pts:1, factors:["nattinne"], why:"Natt inomhus (+1)"},
    "47": {pts:0, factors:[], why:"1 roll · dag · interiör"},
    "49A": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "49B": {pts:0, factors:[], why:"Kort intercut · dag"},
    "50": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "50X": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "51": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "52A": {pts:2, factors:["fordon"], why:"Fordon i rörelse (+2)"},
    "52AB": {pts:3, red:true, factors:["vatten"], why:"Vatten (+3)"},
    "52AC": {pts:0, factors:[], why:"utan dialog · dag · interiör"},
    "52B": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "52D": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "52N": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "52P": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "52X": {pts:0, factors:[], why:"utan dialog · dag · interiör"},
    "53": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "54": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "55": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "56": {pts:3, red:true, factors:["vapen"], why:"Vapen (+3)"},
    "57": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "58": {pts:0, factors:[], why:"1 roll · dag · exteriör"},
    "59A": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "59B": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "60": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "61": {pts:2, factors:["fordon"], why:"Övningskörning · fordon i rörelse (+2)"},
    "63": {pts:6, red:true, factors:["roller3_4","vatten","tidsfonster"], why:"Tre roller (+1) · på vatten (+3) · kvällsljus (+2)"},
    "65": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "66": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "68": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "69": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "70": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "71": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "72": {pts:1, factors:["nattinne"], why:"Natt inomhus (+1)"},
    "73": {pts:5, red:true, factors:["hojd","nattute"], why:"Höjd (+3) · Natt utomhus (+2)"},
    "74": {pts:0, factors:[], why:"utan dialog · dag · interiör"},
    "75": {pts:2, factors:["roller3_4","nattinne"], why:"3–4 roller (+1) · Natt inomhus (+1)"},
    "77": {pts:1, factors:["nattinne"], why:"Natt inomhus (+1)"},
    "78": {pts:1, factors:["nattinne"], why:"Natt inomhus (+1)"},
    "79": {pts:0, factors:[], why:"utan dialog · dag · interiör"},
    "80": {pts:2, factors:["nattute"], why:"Natt utomhus (+2)"},
    "83": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "84": {pts:1, factors:["statister20"], why:"Går längs stranden (+1)"},
    "85": {pts:2, factors:["nattute"], why:"Natt utomhus (+2)"},
    "86A": {pts:1, factors:["nattinne"], why:"Natt inomhus (+1)"},
    "86B": {pts:4, factors:["nattute","fordon"], why:"Natt utomhus (+2) · Fordon i rörelse (+2)"},
    "87": {pts:5, red:true, factors:["eld","nattute"], why:"Eld/pyro (+3) · Natt utomhus (+2)"},
    "88": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "89": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "90": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "91": {pts:0, factors:[], why:"1 roll · dag · interiör"},
    "92": {pts:0, factors:[], why:"1 roll · dag · exteriör"},
    "93": {pts:0, factors:[], why:"1 roll · dag · interiör"},
    "94A": {pts:0, factors:[], why:"2 roller · dag · interiör"},
    "95": {pts:0, factors:[], why:"1 roll · kväll · interiör"},
    "96": {pts:0, factors:[], why:"2 roller · kväll · exteriör"},
    "97": {pts:0, factors:[], why:"2 roller · kväll · exteriör"},
    "98": {pts:1, factors:["statister20"], why:"Statister (+1)"},
    "99": {pts:0, factors:[], why:"1 roll · kväll · exteriör"},
    "100": {pts:0, factors:[], why:"2 roller · kväll · interiör"},
    "100A": {pts:0, factors:[], why:"utan dialog · kväll · exteriör"},
    "101": {pts:0, factors:[], why:"utan dialog · kväll · exteriör"},
    "101X": {pts:0, factors:[], why:"utan dialog · kväll · exteriör"},
    "102": {pts:5, red:true, factors:["nattute","vatten"], why:"Regn/väta (+3) · kväll ute (+2)"},
    "103": {pts:0, factors:[], why:"1 roll · kväll · interiör"},
    "104": {pts:4, red:true, factors:["eld","nattinne"], why:"Eld/pyro (+3) · Natt inomhus (+1)"},
    "107": {pts:1, factors:["nattinne"], why:"Natt inomhus (+1)"},
    "108": {pts:1, factors:["nattinne"], why:"Natt inomhus (+1)"},
    "109": {pts:1, factors:["nattinne"], why:"Natt inomhus (+1)"},
    "110": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "111": {pts:0, factors:[], why:"1 roll · dag · interiör"},
    "112": {pts:0, factors:[], why:"1 roll · dag · interiör"},
    "113": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "114": {pts:0, factors:[], why:"2 roller · dag · exteriör"},
    "115": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "116": {pts:2, factors:["fordon"], why:"Fordon i rörelse (+2)"},
    "117": {pts:0, factors:[], why:"En roll vid datorn · dag"},
    "118": {pts:1, factors:["roller3_4"], why:"3–4 roller (+1)"},
    "119": {pts:0, factors:[], why:"utan dialog · dag · interiör"},
    "120": {pts:0, factors:[], why:"utan dialog · dag · exteriör"},
    "1B": {pts:0, factors:[], why:"Edward sover · en kvinna smyger ut · dag · interiör"},
    "121X": {pts:0, factors:[], why:"Reservscen (om tid finns) · liten interiör 1/8"}
  };

  /* ---------- Nivåer: namn, färg, krav-lista per nivå ---------- */
  var LV = {
    1: {name:"Easy",      bg:"#1E8E3E", fg:"#fff",    tint:"#EAF5EC", under:"Underlag: manus räcker"},
    2: {name:"Medium",    bg:"#9FBE3B", fg:"#17150F", tint:"#F2F6E3", under:"Underlag: manus räcker · shotlist om regi vill"},
    3: {name:"Hard",      bg:"#F2C200", fg:"#17150F", tint:"#FDF4CC", under:"Genomgång på plats före första tagning"},
    4: {name:"Extreme",   bg:"#F0821E", fg:"#fff",    tint:"#FCEBD9", under:"Prepp & rep som egna rader"},
    5: {name:"Nightmare", bg:"#C0392B", fg:"#fff",    tint:"#F7E2DF", under:"HOD-möte i förväg · plan B"}
  };
  var KRAV = {
    shotlist:"Shotlist", floorplan:"Floorplan", storyboard:"Storyboard", rep:"Rep", sakerhet:"Säkerhetsgenomgång"
  };
  var KRAV_BY_RANK = {
    3:["shotlist"],
    4:["shotlist","floorplan","storyboard","rep"],
    5:["shotlist","floorplan","storyboard","rep","sakerhet"]
  };

  /* ---------- Faktorer för editorn (admin) ---------- */
  var FACTORS = [
    {g:"+1 poäng", items:[
      {k:"roller3_4", l:"3–4 skådespelare", p:1},
      {k:"kamerafoljer", l:"Kameran följer (går/rör sig)", p:1},
      {k:"nattinne", l:"Natt inomhus", p:1},
      {k:"statister20", l:"Upp till ~20 statister", p:1},
      {k:"besvarlig", l:"Besvärlig plats (trång/bärväg/spärras)", p:1}
    ]},
    {g:"+2 poäng", items:[
      {k:"roller5", l:"5+ skådespelare", p:2},
      {k:"nattute", l:"Natt utomhus", p:2},
      {k:"tidsfonster", l:"Tidsfönster (solnedgång/gryning/kort stund)", p:2},
      {k:"statister20p", l:"Fler än 20 statister", p:2},
      {k:"fordon", l:"Fordon i rörelse", p:2},
      {k:"barndjur", l:"Barn eller djur", p:2},
      {k:"specialteknik", l:"Specialteknik (kran/drönare/bilrigg)", p:2},
      {k:"engangs", l:"Engångsmoment (krossas/blöts/förstörs)", p:2}
    ]},
    {g:"+3 poäng · röd faktor", items:[
      {k:"stunt", l:"Stunt eller slagsmål", p:3, red:true},
      {k:"eld", l:"Eld / pyro / explosion", p:3, red:true},
      {k:"hojd", l:"Höjd (tak, ställning)", p:3, red:true},
      {k:"vatten", l:"Vatten (i/på vatten, regnmaskin)", p:3, red:true},
      {k:"vapen", l:"Vapen", p:3, red:true}
    ]}
  ];
  var FMETA={}; FACTORS.forEach(function(g){ g.items.forEach(function(it){ FMETA[it.k]=it; }); });

  /* ---------- Tidsnormer: UPPMÄTTA per level ur Resolve (tid per scen, dag 0–29) ---------- */
  var NORM = {
    uppstartMin: 103,       // snitt 1h43 (planerad scenstart → första bild), Siffror-sidan
    inspPerPage: 67,        // uppmätt snitt ≈67 min/manussida (alla graderade scener)
    // uppmätt inspelning per manussida + stickprov per level:
    measured: {
      1:{rate:71, n:53, setups:4.4, takes:9.1},
      2:{rate:72, n:40, setups:5.8, takes:12.4},
      3:{rate:60, n:6,  setups:5.3, takes:10.0},
      4:{rate:31, n:8,  setups:4.8, takes:7.4},
      5:{rate:106,n:2,  setups:11.0,takes:17.5}
    }
  };
  function inspRate(rank){ var m=NORM.measured[rank]; return (m&&m.rate)||NORM.inspPerPage; }

  /* ---------- Hjälp ---------- */
  function rankFromPts(pts, red){
    var r; if(pts<=0) r=1; else if(pts<=2) r=2; else if(pts<=4) r=3; else if(pts<=6) r=4; else r=5;
    if(red && r<4) r=4; return r;
  }
  function clampRank(r){ return r<1?1:(r>5?5:r); }
  function fmtMin(m){ m=Math.round(m); var h=Math.floor(m/60), mm=m%60; return h>0 ? (h+"h"+(mm<10?"0":"")+mm) : (mm+" min"); }

  /* ---------- Lager: Firebase (delat) + localStorage (fallback) ---------- */
  var STORE = {
    ready:false, snap:{}, cbs:[],
    onChange:function(cb){ this.cbs.push(cb); },
    emit:function(){ this.cbs.forEach(function(c){ try{c();}catch(e){} }); },
    lget:function(k){ try{ return JSON.parse(localStorage.getItem("sl:"+k)); }catch(e){ return null; } },
    lset:function(k,v){ try{ localStorage.setItem("sl:"+k, JSON.stringify(v)); }catch(e){} },
    isAdmin:function(){ try{ return localStorage.getItem("projekt-admin")==="1"; }catch(e){ return false; } },
    // level-override per scen
    getLevel:function(code){
      if(this.ready && this.snap.level && this.snap.level[code]!=null) return this.snap.level[code];
      return this.lget("level:"+code);
    },
    setLevel:function(code,obj){
      if(this.ready){ try{ this.fb.set(this.fb.ref(this.fb.db,"scenelevel/level/"+code), obj); }catch(e){} }
      this.lset("level:"+code, obj); this.emit();
    },
    // krav-status per scen
    getKrav:function(code,k){
      if(this.ready && this.snap.krav && this.snap.krav[code] && typeof this.snap.krav[code][k]==="boolean") return this.snap.krav[code][k];
      var v=this.lget("krav:"+code+":"+k); return v===true;
    },
    setKrav:function(code,k,val){
      if(this.ready){ try{ this.fb.set(this.fb.ref(this.fb.db,"scenelevel/krav/"+code+"/"+k), !!val); }catch(e){} }
      this.lset("krav:"+code+":"+k, !!val); this.emit();
    }
  };
  (function initFirebase(){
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
        var app; try{ app=appm.initializeApp(cfg,"scenelevel"); }catch(e){ app=appm.initializeApp(cfg); }
        STORE.fb={db:dbm.getDatabase(app), ref:dbm.ref, onValue:dbm.onValue, set:dbm.set};
        dbm.onValue(dbm.ref(STORE.fb.db,"scenelevel"), function(s){ STORE.snap=s.val()||{}; STORE.ready=true; STORE.emit(); });
      }).catch(function(){ /* localStorage-läge */ });
    }catch(e){}
  })();

  /* ---------- Effektiv gradering för en scen ---------- */
  function effective(code){
    var ov=STORE.getLevel(code);
    if(ov && ov.factors){
      var pts=0, red=false, whyparts=[];
      Object.keys(ov.factors).forEach(function(k){ if(ov.factors[k] && FMETA[k]){ pts+=FMETA[k].p; if(FMETA[k].red) red=true; whyparts.push(FMETA[k].l+" (+"+FMETA[k].p+")"); } });
      var base=rankFromPts(pts,red);
      var rank=clampRank(base + (ov.adjust||0));
      return {rank:rank, baseRank:base, pts:pts, red:red, adjust:ov.adjust||0, comment:ov.comment||"",
              why: whyparts.length? whyparts.join(" · ") : "Inga försvårande faktorer", custom:true, factors:ov.factors};
    }
    var seed=LEVELS[code]; if(!seed) return null;
    var fobj={}; (seed.factors||[]).forEach(function(k){ fobj[k]=true; });
    var base=rankFromPts(seed.pts||0, seed.red);
    return {rank:base, baseRank:base, pts:seed.pts||0, red:!!seed.red, adjust:0, comment:"",
            why:seed.why, custom:false, factors:fobj};
  }

  /* ---------- CSS ---------- */
  function injectCSS(){
    if(document.getElementById('scenlevel-css')) return;
    var st=document.createElement('style'); st.id='scenlevel-css';
    st.textContent=[
      '.lvlpill{display:inline-flex;align-items:center;gap:5px;font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;font-size:12px;letter-spacing:.06em;text-transform:uppercase;line-height:1;padding:4px 9px;border-radius:999px;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.18);}',
      '.lvlpill .lvl-dot{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.55;}',
      '.lvlpill--btn{cursor:pointer;-webkit-tap-highlight-color:rgba(0,0,0,.12);}',
      '.lvlpill .lvl-caret{font-size:10px;line-height:1;margin-left:1px;transition:transform .15s;opacity:.8;}',
      '.lvlpill.open .lvl-caret{transform:rotate(180deg);}',
      '.top .lvlpill{margin-left:6px;}',
      '.lvl-warnchip{display:inline-flex;align-items:center;gap:3px;margin-left:6px;font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;font-size:11px;letter-spacing:.03em;color:#8a5a00;background:#FFEEBB;border:1px solid #E6B31E;border-radius:999px;padding:2px 7px;}',
      '.lvlblock{display:none;border-top:1px dashed var(--line,#E4DFD2);margin-top:10px;padding-top:9px;border-left:4px solid #ccc;padding-left:10px;border-radius:2px;}',
      '.lvlblock.open{display:block;}',
      '.lvlblock .lvl-why{font-size:14px;color:var(--ink,#17150F);}',
      '.lvlblock .lvl-why b,.lvlblock .lvl-krav b,.lvlblock .lvl-tid b{font-weight:800;}',
      '.lvlblock .lvl-under{font-size:12.5px;color:var(--grey,#6B665C);margin-top:3px;}',
      '.lvlblock .lvl-tid{font-size:12.5px;color:var(--ink,#17150F);margin-top:7px;}',
      '.lvlblock .lvl-tid .note{color:var(--grey,#6B665C);}',
      '.lvl-kravlist{margin-top:9px;}',
      '.lvl-kravlist .kh{font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--grey,#6B665C);margin-bottom:4px;}',
      '.lvl-krav{display:flex;align-items:center;gap:8px;padding:5px 0;font-size:14px;border-bottom:1px dashed var(--line,#E4DFD2);}',
      '.lvl-krav:last-child{border-bottom:none;}',
      '.lvl-krav .box{width:16px;height:16px;flex:0 0 auto;border:2px solid var(--ink,#17150F);border-radius:4px;background:#fff;}',
      '.lvl-krav.admin{cursor:pointer;-webkit-tap-highlight-color:rgba(46,155,46,.2);}',
      '.lvl-krav.done .box{background:#2E9B2E;border-color:#2E9B2E;}',
      '.lvl-krav.done .box::after{content:"✓";color:#fff;font-size:11px;font-weight:800;display:block;text-align:center;line-height:13px;}',
      '.lvl-krav.done .kl{text-decoration:line-through;color:var(--grey,#6B665C);}',
      '.lvl-krav .miss{margin-left:auto;font-size:11px;font-weight:800;color:#C0392B;}',
      '.lvl-editor{margin-top:10px;border-top:1px dashed var(--line,#E4DFD2);padding-top:8px;}',
      '.lvl-editor summary{cursor:pointer;font-size:12px;font-weight:800;color:#2E6BA8;list-style:none;}',
      '.lvl-editor summary::-webkit-details-marker{display:none;}',
      '.lvl-editor .eg{margin-top:7px;}',
      '.lvl-editor .egh{font-size:10.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--grey,#6B665C);margin:6px 0 2px;}',
      '.lvl-editor label{display:flex;align-items:center;gap:7px;font-size:13px;padding:3px 0;cursor:pointer;}',
      '.lvl-editor .adjrow{display:flex;align-items:center;gap:8px;margin-top:9px;font-size:13px;}',
      '.lvl-editor .adjrow button{border:1px solid var(--ink,#17150F);background:#fff;border-radius:7px;width:26px;height:26px;font-weight:800;cursor:pointer;}',
      '.lvl-editor .lvl-comment{width:100%;margin-top:7px;font:inherit;font-size:13px;border:1px solid var(--line,#E4DFD2);border-radius:8px;padding:6px 8px;}',
      '.lvl-editor .ecalc{margin-top:8px;font-size:12.5px;font-weight:700;}',
      '.daylvl{display:inline-flex;align-items:center;gap:7px;margin-top:8px;font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#EDE8DC;}',
      '.daylvl .lvlpill{font-size:12px;}',
      '.lvl-daywarn{background:#FFE1E1;border:2px solid #C0392B;border-radius:12px;padding:11px 14px;margin:0 0 14px;font-size:14px;}',
      '.lvl-daywarn b{color:#C0392B;}',
      /* Siffror-sidan */
      '#scenlevel-siffror .sl-dist{display:flex;flex-direction:column;gap:7px;margin:10px 0 4px;}',
      '#scenlevel-siffror .sl-row{display:flex;align-items:center;gap:10px;}',
      '#scenlevel-siffror .sl-name{flex:0 0 96px;font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;font-size:14px;}',
      '#scenlevel-siffror .sl-bar{flex:1;height:16px;border-radius:8px;background:#eee;overflow:hidden;}',
      '#scenlevel-siffror .sl-bar span{display:block;height:100%;border-radius:8px;}',
      '#scenlevel-siffror .sl-cnt{flex:0 0 auto;font-weight:800;font-size:14px;}',
      '#scenlevel-siffror table{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px;}',
      '#scenlevel-siffror th,#scenlevel-siffror td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--line,#E4DFD2);}',
      '#scenlevel-siffror th{font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--grey,#6B665C);}'
    ].join('');
    document.head.appendChild(st);
  }

  function pill(rank, toggle){
    var m=LV[rank]; var s=document.createElement('span');
    s.className='lvlpill lvl-'+m.name.toLowerCase()+(toggle?' lvlpill--btn':'');
    s.style.background=m.bg; s.style.color=m.fg;
    s.innerHTML='<span class="lvl-dot"></span>'+m.name+(toggle?'<span class="lvl-caret">▾</span>':'');
    if(toggle){ s.setAttribute('role','button'); s.setAttribute('tabindex','0'); s.setAttribute('aria-expanded','false'); s.setAttribute('title','Visa varför / krav'); }
    return s;
  }

  function pagesFromMeta(card){
    var meta=card.querySelector('.meta'); if(!meta) return null;
    var t=meta.textContent||'';
    var m=t.match(/(\d+)\s*\/\s*(\d+)/); if(m) return parseInt(m[1],10)/parseInt(m[2],10);
    m=t.match(/(\d+)\s*sid/); if(m) return parseInt(m[1],10);
    return null;
  }

  /* ---------- Rendera ett scenkort ---------- */
  function renderCard(card, isPast){
    var code=(card.getAttribute('data-key')||'').replace('scene-','');
    var eff=effective(code); if(!eff) return null;
    var rank=eff.rank, m=LV[rank];
    // rensa ev. tidigare injektion (vid re-render) – men minns utfällt läge så vyn inte slår igen vid klick
    var old=card.querySelector('.lvlblock');
    var wasOpen = !!(old && old.classList.contains('open'));
    var edOld = old && old.querySelector('.lvl-editor');
    var edWasOpen = !!(edOld && edOld.hasAttribute('open'));
    if(old) old.parentNode.removeChild(old);
    card.querySelectorAll('.top .lvlpill, .top .lvl-warnchip').forEach(function(e){ e.parentNode.removeChild(e); });

    var pages=pagesFromMeta(card);
    var inspMin = (pages!=null) ? pages*inspRate(rank) : null;

    // krav
    var kravKeys = KRAV_BY_RANK[rank]||[];
    var missing = kravKeys.filter(function(k){ return !STORE.getKrav(code,k); });

    // --- block ---
    var sum=card.querySelector('summary'); if(!sum) return null;
    var anchor=sum.querySelector('.roller')||sum.querySelector('.radrow')||sum.querySelector('.beskr');
    var blk=document.createElement('div');
    blk.className='lvlblock lvl-'+m.name.toLowerCase();
    blk.style.borderLeftColor=m.bg; blk.style.background=m.tint;
    var html='<div class="lvl-why"><b>Varför:</b> '+eff.why+(eff.adjust?' <i>(justerad '+(eff.adjust>0?'+':'')+eff.adjust+(eff.comment?': '+eff.comment:'')+')</i>':'')+'</div>';
    if(!isPast){   // tidigare dagar: bara nivå-bedömning (ingen prep/tid – fanns inte vid inspelning)
      html+='<div class="lvl-under">'+m.under+'</div>';
      if(inspMin!=null){
        html+='<div class="lvl-tid"><b>Tidsförslag:</b> uppstart ≈ '+fmtMin(NORM.uppstartMin)+' + inspelning ≈ '+fmtMin(inspMin)+
              ' <span class="note">('+(Math.round(pages*8))+'/8 sidor · uppmätt '+inspRate(rank)+' min/sida för '+m.name+')</span></div>';
      }
    }
    blk.innerHTML=html;

    // krav-lista — bara kommande dagar
    if(!isPast && kravKeys.length){
      var kl=document.createElement('div'); kl.className='lvl-kravlist';
      kl.innerHTML='<div class="kh">Krav att bocka av</div>';
      var admin=STORE.isAdmin();
      kravKeys.forEach(function(k){
        var done=STORE.getKrav(code,k);
        var row=document.createElement('div'); row.className='lvl-krav'+(done?' done':'')+(admin?' admin':'');
        row.innerHTML='<span class="box"></span><span class="kl">'+KRAV[k]+'</span>'+(!done&&!admin?'<span class="miss">saknas</span>':'');
        row.style.cursor = STORE.isAdmin() ? 'pointer' : '';
        row.addEventListener('click', function(){ if(!STORE.isAdmin()) return; STORE.setKrav(code,k,!STORE.getKrav(code,k)); });
        kl.appendChild(row);
      });
      blk.appendChild(kl);
    }

    // admin: faktor-editor
    if(STORE.isAdmin()){
      var ed=document.createElement('details'); ed.className='lvl-editor';
      var cur=eff.factors||{};
      var inner='<summary>⚙ Ändra level (admin)</summary>';
      FACTORS.forEach(function(g){
        inner+='<div class="eg"><div class="egh">'+g.g+'</div>';
        g.items.forEach(function(it){
          inner+='<label><input type="checkbox" data-fk="'+it.k+'"'+(cur[it.k]?' checked':'')+'> '+it.l+'</label>';
        });
        inner+='</div>';
      });
      inner+='<div class="adjrow">Justera: <button type="button" data-adj="-1">−</button><span class="adjval">'+(eff.adjust>0?'+':'')+eff.adjust+'</span><button type="button" data-adj="1">+</button> steg</div>';
      inner+='<input type="text" class="lvl-comment" placeholder="Kommentar till justeringen" value="'+(eff.comment||'').replace(/"/g,'&quot;')+'">';
      inner+='<div class="ecalc"></div>';
      ed.innerHTML=inner;
      function readEditor(){
        var fobj={}; ed.querySelectorAll('input[data-fk]').forEach(function(ch){ if(ch.checked) fobj[ch.getAttribute('data-fk')]=true; });
        var adj=parseInt(ed.querySelector('.adjval').textContent,10)||0;
        var comment=ed.querySelector('.lvl-comment').value||'';
        return {factors:fobj, adjust:adj, comment:comment};
      }
      function calcPreview(){
        var o=readEditor(), pts=0, red=false;
        Object.keys(o.factors).forEach(function(k){ pts+=FMETA[k].p; if(FMETA[k].red) red=true; });
        var r=clampRank(rankFromPts(pts,red)+o.adjust);
        ed.querySelector('.ecalc').innerHTML='= '+pts+' poäng'+(red?' · röd faktor':'')+' → <b style="color:'+LV[r].bg+'">'+LV[r].name+'</b>';
      }
      ed.addEventListener('change', function(e){ if(e.target.matches('input[data-fk]')){ calcPreview(); save(); } });
      ed.addEventListener('click', function(e){ var a=e.target.getAttribute&&e.target.getAttribute('data-adj'); if(a){ e.preventDefault();
        var av=ed.querySelector('.adjval'); var n=(parseInt(av.textContent,10)||0)+parseInt(a,10); if(n>2)n=2; if(n<-2)n=-2; av.textContent=(n>0?'+':'')+n; calcPreview(); save(); } });
      var ct;
      ed.querySelector('.lvl-comment').addEventListener('input', function(){ clearTimeout(ct); ct=setTimeout(save,500); });
      function save(){ STORE.setLevel(code, readEditor()); }
      calcPreview();
      if(edWasOpen) ed.open=true;
      blk.appendChild(ed);
    }

    if(wasOpen) blk.classList.add('open');
    if(anchor) anchor.insertAdjacentElement('afterend', blk); else sum.appendChild(blk);

    // --- bricka + ev. varnchip i toppraden ---
    var top=card.querySelector('.top'); var metaEl=top&&top.querySelector('.meta');
    var pl=pill(rank, true);
    if(wasOpen){ pl.classList.add('open'); pl.setAttribute('aria-expanded','true'); }
    function toggleBlk(e){ if(e){ e.preventDefault(); e.stopPropagation(); } var open=blk.classList.toggle('open'); pl.classList.toggle('open', open); pl.setAttribute('aria-expanded', open?'true':'false'); }
    pl.addEventListener('click', toggleBlk);
    pl.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' ') toggleBlk(e); });
    if(top){ if(metaEl) metaEl.insertAdjacentElement('afterend', pl); else top.appendChild(pl);
      if(!isPast && missing.length){ var w=document.createElement('span'); w.className='lvl-warnchip'; w.textContent='⚠ '+missing.length+' krav kvar'; w.title='Tryck för att se kraven. Saknas: '+missing.map(function(k){return KRAV[k];}).join(', '); w.style.cursor='pointer'; w.setAttribute('role','button'); w.setAttribute('tabindex','0'); w.addEventListener('click', toggleBlk); w.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' ') toggleBlk(e); }); pl.insertAdjacentElement('afterend', w); }
    }
    return {rank:rank, inspMin: isPast?0:inspMin};
  }

  /* ---------- Dag-varning (punkt 6) ---------- */
  function parseHM(t){ var m=(t||'').match(/(\d{1,2}):(\d{2})/); return m? parseInt(m[1],10)*60+parseInt(m[2],10):null; }
  function dayWarning(sumInsp){
    try{
      var chips=document.querySelectorAll('main .chips .chip'); if(!chips.length) return;
      var samling=null, tack=null, lunch=0;
      chips.forEach(function(c){ var l=(c.querySelector('.l')||{}).textContent||''; var v=(c.querySelector('.v')||{}).textContent||'';
        if(/Samling|Vi ses/i.test(l)) samling=parseHM(v);
        if(/Tack för idag/i.test(l)) tack=parseHM(v);
        if(/Lunch/i.test(l)){ var mm=v.match(/(\d{1,2}):(\d{2}).*?(\d{1,2}):(\d{2})/); if(mm){ lunch=(parseInt(mm[3])*60+parseInt(mm[4]))-(parseInt(mm[1])*60+parseInt(mm[2])); } else { var mn=v.match(/(\d+)\s*min/); if(mn) lunch=parseInt(mn[1],10); } }
      });
      if(samling==null||tack==null) return;
      var avail=tack-samling-(lunch||0);
      var need=NORM.uppstartMin+sumInsp;
      var main=document.querySelector('main'); if(!main) return;
      if(need>avail*1.05){
        var d=document.createElement('div'); d.className='lvl-daywarn';
        d.innerHTML='<b>⚠ Tiden kan bli knapp.</b> Tidsförslaget (uppstart ≈ '+fmtMin(NORM.uppstartMin)+' + inspelning ≈ '+fmtMin(sumInsp)+' = '+fmtMin(need)+') är mer än arbetstiden ('+fmtMin(avail)+' efter lunch). <span style="color:#6B665C">Grovt förslag ur level & sidor – kalibreras.</span>';
        var firstH2=main.querySelector('h2'); if(firstH2) main.insertBefore(d, firstH2); else main.insertBefore(d, main.firstChild);
      }
    }catch(e){}
  }

  /* ---------- Siffror-sidan (punkt 5) ---------- */
  function renderSiffror(){
    var host=document.getElementById('scenlevel-siffror'); if(!host) return;
    var ranks={1:0,2:0,3:0,4:0,5:0}, tot=0;
    Object.keys(LEVELS).forEach(function(code){ var e=effective(code); if(e){ ranks[e.rank]++; tot++; } });
    var max=Math.max(1, ranks[1],ranks[2],ranks[3],ranks[4],ranks[5]);
    var dist='<div class="sl-dist">';
    [1,2,3,4,5].forEach(function(r){ var m=LV[r];
      dist+='<div class="sl-row"><span class="sl-name" style="color:'+m.bg+'">'+m.name+'</span>'+
            '<span class="sl-bar"><span style="width:'+Math.round(ranks[r]/max*100)+'%;background:'+m.bg+'"></span></span>'+
            '<span class="sl-cnt">'+ranks[r]+'</span></div>';
    });
    dist+='</div>';
    var tbl='<table><thead><tr><th>Level</th><th>Inspelning / sida (uppmätt)</th><th>Uppställn.</th><th>Tagningar</th><th>n</th></tr></thead><tbody>';
    [1,2,3,4,5].forEach(function(r){ var mm=NORM.measured[r];
      tbl+='<tr><td style="font-weight:800;color:'+LV[r].bg+'">'+LV[r].name+'</td><td>≈ '+fmtMin(mm.rate)+' <span style="color:#6B665C">('+mm.rate+' min)</span></td><td>'+mm.setups+'</td><td>'+mm.takes+'</td><td style="color:#6B665C">'+mm.n+'</td></tr>';
    });
    tbl+='</tbody></table>';
    host.innerHTML=
      '<h2 class="bl">Scenlevel 🎚️</h2>'+
      '<div class="notering" style="background:#E8F2FB;border-color:#cfe3f6;">Svårighetsgrad per scen (punkt 1–6 i förslaget). Brickorna syns på scenkorten. Fördelning för alla graderade scener ('+tot+' st) – de tidigare dagarna är en <b>retroaktiv förstagradering</b> (auto ur scriptan).</div>'+
      dist+
      '<div class="notering" style="margin-top:12px;">Nu <b>kalibrerat mot verklig tid per scen</b> (Resolve, dag 0–29): uppstart i snitt <b>'+fmtMin(NORM.uppstartMin)+'</b>, inspelning i snitt <b>≈ '+NORM.inspPerPage+' min/manussida</b>. <b>Lärdom:</b> tid per <i>sida</i> är ungefär lika för Easy–Hard (~60–72 min); Extreme ser lägre ut för att de scenerna var långa (få min/sida), och Nightmare bygger på bara 2 scener. Antal <b>uppställningar & tagningar</b> stiger tydligare med nivån – de speglar svårigheten bättre än min/sida.</div>'+
      tbl;
  }

  /* En passerad (redan filmad) dag: tidsförslag/krav/varning visas inte – bara nivå-bedömningen. */
  function isPastDay(){
    try{
      var cur=document.querySelector('.topnav .navbtn-current[data-navdate]');
      if(!cur) return false;
      var p=cur.getAttribute('data-navdate').split('-');
      var d=new Date(+p[0],+p[1]-1,+p[2]); d.setHours(0,0,0,0);
      var now=new Date(); now.setHours(0,0,0,0);
      return d<now;
    }catch(e){ return false; }
  }

  /* ---------- Kör ---------- */
  function adminNavLink(){
    try{
      if(!STORE.isAdmin()) return;
      var nav=document.querySelector('.topnav'); if(!nav) return;
      if(nav.querySelector('a[href="/analys/"]')) return;
      var a=document.createElement('a'); a.className='navbtn'; a.href='/analys/';
      a.style.background='#17150F'; a.style.borderColor='#17150F';
      a.innerHTML='<span class="nb-label" style="color:#E6B31E;">\uD83D\uDCCA Data</span>';
      nav.appendChild(a);
    }catch(e){}
  }

  function run(){
    injectCSS();
    adminNavLink();
    renderSiffror();
    var past=isPastDay();
    var cards=document.querySelectorAll('.scard[data-key^="scene-"], .card[data-key^="scene-"]');
    var dayMax=0, sumInsp=0, any=false;
    cards.forEach(function(card){
      var res=renderCard(card, past);
      if(res){ any=true; if(res.rank>dayMax) dayMax=res.rank; if(res.inspMin) sumInsp+=res.inspMin; }
    });
    // Högsta level i sidhuvudet
    var header=document.querySelector('header');
    if(header){ var oldd=header.querySelector('.daylvl'); if(oldd) oldd.parentNode.removeChild(oldd);
      if(dayMax>0){ var nl=header.querySelector('.nextline'); var d=document.createElement('div'); d.className='daylvl'; d.innerHTML='Högsta level: '; d.appendChild(pill(dayMax)); if(nl) nl.insertAdjacentElement('afterend', d); else header.appendChild(d); }
    }
    // Dag-varning — bara kommande dagar
    var oldw=document.querySelector('.lvl-daywarn'); if(oldw) oldw.parentNode.removeChild(oldw);
    if(!past && any && sumInsp>0) dayWarning(sumInsp);
  }

  STORE.onChange(function(){ try{ run(); }catch(e){} });
  // känn av ?admin direkt så admin-läget gäller redan vid första renderingen (annars blev krav-raderna klickbara först efter omladdning)
  try{ if(/[?&]admin=DIN_ADMINNYCKEL/.test(location.search)) localStorage.setItem("projekt-admin","1"); }catch(e){}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
})();
