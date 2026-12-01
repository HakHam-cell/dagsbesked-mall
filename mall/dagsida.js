/* DEMO – dagsbesked med ✏️ Ändra dagen, ▲▼ inom dagen och flytt mellan dagar.
   Allt sparas i den egna enheten (localStorage). Ingen delad lagring i demon. */
(function () {
  "use strict";

  var NYCKEL = "dagsbesked-v1";       // sparat läge för båda dagarna
  var UTKAST = "dagsbesked-utkast-v1"; // osparat utkast per dag
  var IDAG = new Date().toISOString().slice(0, 10);

  /* ---------- lagring ---------- */
  function las() {
    try { return JSON.parse(localStorage.getItem(NYCKEL) || "{}") || {}; }
    catch (e) { return {}; }
  }
  function skriv(s) {
    try { localStorage.setItem(NYCKEL, JSON.stringify(s)); } catch (e) {}
  }
  function lasUtkast(nr) {
    try { return JSON.parse(localStorage.getItem(UTKAST + "-" + nr) || "null"); }
    catch (e) { return null; }
  }
  function skrivUtkast(nr, d) {
    try { localStorage.setItem(UTKAST + "-" + nr, JSON.stringify(d)); } catch (e) {}
  }
  function raderaUtkast(nr) {
    try { localStorage.removeItem(UTKAST + "-" + nr); } catch (e) {}
  }

  /* Dagens läge = grunddata ur dagar.js + det användaren ändrat */
  function dag(nr) {
    var grund = window.DAGAR[nr];
    var sparat = las()[nr];
    var d = JSON.parse(JSON.stringify(grund));
    if (sparat) {
      ["samling", "lunch", "slut"].forEach(function (k) {
        if (sparat[k]) Object.keys(sparat[k]).forEach(function (f) { d[k][f] = sparat[k][f]; });
      });
      if (sparat.ingress !== undefined) d.ingress = sparat.ingress;
      if (sparat.meddelande !== undefined) d.meddelande = sparat.meddelande;
      if (sparat.obs) d.obs = sparat.obs.slice();
      if (sparat.andrat) d.andrat = sparat.andrat;
      if (sparat.andringar) d.andringar = JSON.parse(JSON.stringify(sparat.andringar));
      // scener: ordning, ändrade fält, hitflyttade och bortflyttade
      if (sparat.scener) {
        var karta = {};
        d.scener.forEach(function (s) { karta[s.kod] = s; });
        // scener som flyttats hit från den andra dagen
        Object.keys(window.DAGAR).forEach(function (annan) {
          if (annan === nr) return;
          window.DAGAR[annan].scener.forEach(function (s) {
            var k = JSON.parse(JSON.stringify(s));
            k.franDag = annan;
            karta[s.kod] = karta[s.kod] || k;
          });
        });
        var nya = [];
        sparat.scener.forEach(function (sp) {
          var s = karta[sp.kod];
          if (!s) return;
          s = JSON.parse(JSON.stringify(s));
          ["tid", "plats", "beskr", "flyttad", "flyttadDatum", "franDag", "andrat"].forEach(function (f) {
            if (sp[f] !== undefined) s[f] = sp[f];
          });
          nya.push(s);
        });
        d.scener = nya;
      }
      if (sparat.borta) d.borta = sparat.borta; // {kod: tillDag}
    }
    return d;
  }

  function sparaDag(nr, d) {
    var s = las();
    s[nr] = {
      samling: d.samling, lunch: d.lunch, slut: d.slut,
      ingress: d.ingress, meddelande: d.meddelande, obs: d.obs,
      andrat: d.andrat || IDAG,
      andringar: d.andringar || {},
      borta: d.borta || {},
      scener: d.scener.map(function (x) {
        return { kod: x.kod, tid: x.tid, plats: x.plats, beskr: x.beskr,
                 flyttad: x.flyttad, flyttadDatum: x.flyttadDatum,
                 franDag: x.franDag, andrat: x.andrat };
      })
    };
    skriv(s);
  }

  /* ---------- hjälp ---------- */
  function el(t, kl, txt) {
    var e = document.createElement(t);
    if (kl) e.className = kl;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function kartlank(fras) {
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(fras);
  }
  function kartbadd(fras) {
    return "https://maps.google.com/maps?q=" + encodeURIComponent(fras) + "&z=14&output=embed";
  }
  function sidor(d) {
    var n = 0;
    d.scener.forEach(function (s) {
      var m = /(\d+)\/8/.exec(s.typ || "");
      if (m) n += parseInt(m[1], 10);
    });
    return n + "/8 sidor";
  }
  function ingressText(d) {
    if (d.ingress) return d.ingress;
    var rad = "Samling " + d.samling.tid;
    if (d.samling.plats) rad += " · " + d.samling.plats;
    rad += " · " + d.scener.length + " scener";
    if (d.lunch.plats) rad += " → lunch " + d.lunch.tid + " " + d.lunch.plats;
    else rad += " → lunch " + d.lunch.tid;
    return rad;
  }
  function bricka(txt, datum) {
    var s = el("span", "chg-badge", txt);
    if (datum) s.title = "Ändrat " + datum;
    return s;
  }

  /* ändringar syns i en vecka */
  var VECKA = 7;
  function ferskt(datum) {
    if (!datum) return false;
    var d = new Date(datum + "T00:00:00"), nu = new Date(IDAG + "T00:00:00");
    return (nu - d) / 86400000 < VECKA;
  }
  /* markera ett fält som ändrat idag – om användaren valt att visa ändringen */
  function markera(d, nyckel) {
    d.rorda = d.rorda || {};
    d.rorda[nyckel] = true;
    if (d.visaAndring === false) return;
    d.andringar = d.andringar || {};
    d.andringar[nyckel] = IDAG;
  }
  /* låt valet slå igenom på allt som rörts i den här omgången */
  function tillampaVal(d) {
    var visa = d.visaAndring !== false;
    Object.keys(d.rorda || {}).forEach(function (k) {
      if (visa) { d.andringar = d.andringar || {}; d.andringar[k] = IDAG; }
      else if (d.andringar) { delete d.andringar[k]; }
    });
    d.scener.forEach(function (sc) {
      if (sc.flyttadDatum === IDAG && !visa) { sc.flyttadDatum = null; sc.flyttad = false; }
    });
  }
  function andrad(d, nyckel) {
    return !!(d.andringar && ferskt(d.andringar[nyckel]));
  }
  /* sätt gul ram på ett element om fältet ändrats senaste veckan */
  function mark(e, d, nyckel) {
    if (andrad(d, nyckel)) {
      e.classList.add("andrad");
      e.title = "Ändrat " + d.andringar[nyckel];
    }
    return e;
  }
  function dagenAndrad(nr) {
    var d = dag(nr);
    var a = d.andringar || {};
    return Object.keys(a).some(function (k) { return ferskt(a[k]); });
  }

  /* ---------- rendering ---------- */
  var ÄNDRA = false;
  var AKTUELL = null; // dagens arbetskopia i ändraläge

  function rendera() {
    var nr = document.body.getAttribute("data-dag");
    var d = ÄNDRA ? AKTUELL : dag(nr);
    var rot = document.getElementById("demo");
    rot.innerHTML = "";

    /* navigering */
    var nav = el("nav", "topnav");
    ["34", "35"].forEach(function (n) {
      var a = el("a", "navbtn navbtn-day" + (n === nr ? " navbtn-current" : ""));
      a.href = "/demo/dag-" + n + "/";
      a.setAttribute("data-navdate", window.DAGAR[n].datum);
      a.appendChild(el("span", "nb-label", "Dag " + n));
      a.appendChild(el("span", "nb-date", window.DAGAR[n].datumkort));
      if (dagenAndrad(n)) { a.appendChild(el("span", "navprick")); a.title = "Ändrad senaste veckan"; }
      nav.appendChild(a);
    });
    var sch = el("a", "navbtn navbtn-blue");
    sch.href = "/demo/schema/";
    sch.appendChild(el("span", "nb-label", "Schema"));
    nav.appendChild(sch);
    var t = el("a", "navbtn navbtn-neutral");
    t.href = "/"; t.appendChild(el("span", "nb-label", "Till Exempelfilmen"));
    nav.appendChild(t);
    rot.appendChild(nav);

    var demoband = el("div", "demoband");
    demoband.innerHTML = "DEMO · fiktiva dagar · ändringarna sparas bara i den här enheten";
    rot.appendChild(demoband);

    /* sidhuvud */
    var h = el("header");
    h.appendChild(el("div", "brand", "EXEMPELFILM AB · SISTA BUSSEN · DAGSBESKED"));
    var rad = el("div", "dayrow");
    var big = el("div", "daybig", "DAG ");
    big.appendChild(el("span", null, d.nr));
    rad.appendChild(big);
    rad.appendChild(el("div", "datum", d.datumkort));
    h.appendChild(rad);
    var ing = el("div", "nextline", ingressText(d));
    ing.id = "ingress";
    ["ingress", "samling.tid", "samling.plats", "lunch.tid", "lunch.plats"].forEach(function (k) { mark(ing, d, k); });
    h.appendChild(ing);
    rot.appendChild(h);

    var main = el("main");
    rot.appendChild(main);

    /* knapparna ligger bara längst ner på sidan */

    if (d.meddelande) {
      var m = el("div", "meddelande", d.meddelande);
      main.appendChild(m);
    }

    /* chips */
    var chips = el("div", "chips");
    var cSam = chip("Samling", d.samling.tid, d.samling.plats, d.samling.karta || d.samling.plats);
    if (andrad(d, "samling.tid") || andrad(d, "samling.plats")) mark(cSam, d, andrad(d, "samling.tid") ? "samling.tid" : "samling.plats");
    chips.appendChild(cSam);
    chips.appendChild(mark(chip("Tack för idag", d.slut.tid, sidor(d), null), d, "slut.tid"));
    var cLun = chip("Lunch & avslut", d.lunch.tid + (d.lunch.slut ? "–" + d.lunch.slut : ""),
                            d.lunch.plats || "ej bokat", d.lunch.karta || d.lunch.plats);
    ["lunch.tid", "lunch.slut", "lunch.plats"].forEach(function (k) { mark(cLun, d, k); });
    chips.appendChild(cLun);
    chips.appendChild(chip("Sol upp och ner", d.sol.tider, d.sol.ort, null));
    main.appendChild(chips);

    if (ÄNDRA) main.appendChild(andraPanel(d, nr));

    /* scener */
    if ((function () { var a = d.andringar || {}; return Object.keys(a).some(function (k) { return ferskt(a[k]); }); })()) {
      main.appendChild(el("div", "chg-legend", "Gulmarkerat = ändrat den senaste veckan"));
    }
    main.appendChild(el("h2", null, "Planerade scener"));
    if (ÄNDRA) {
      var hamta = el("div", "hamtarad");
      hamta.appendChild(el("span", "hl", "＋ Hämta en scen hit från en annan dag"));
      var sel = el("select", "dsel");
      sel.appendChild(new Option("Välj scen …", ""));
      Object.keys(window.DAGAR).forEach(function (annan) {
        if (annan === nr) return;
        var grupp = document.createElement("optgroup");
        grupp.label = "Dag " + annan + " · " + window.DAGAR[annan].datumkort;
        dag(annan).scener.forEach(function (s) {
          if (d.scener.some(function (x) { return x.kod === s.kod; })) return;
          grupp.appendChild(new Option("Scen " + s.kod + " – " + s.plats, annan + "|" + s.kod));
        });
        if (grupp.children.length) sel.appendChild(grupp);
      });
      sel.onchange = function () {
        if (!sel.value) return;
        var bit = sel.value.split("|"), franNr = bit[0], kod = bit[1];
        hamtaHit(nr, franNr, kod);
      };
      hamta.appendChild(sel);
      main.appendChild(hamta);
    }

    var tl = el("div", "timeline");
    main.appendChild(tl);

    var bandSamling = mark(el("div", "band"), d, "samling.tid");
    bandSamling.appendChild(el("span", "btid", d.samling.tid));
    bandSamling.appendChild(document.createTextNode("Samling" + (d.samling.plats ? " · " + d.samling.plats : "")));
    tl.appendChild(wrap(bandSamling));

    d.scener.forEach(function (s, i) {
      if (ÄNDRA) tl.appendChild(flyttList(d, nr, i));
      tl.appendChild(wrap(scenKort(s, nr, d)));
      if (d.lunch.tid && s.tid < d.lunch.tid && (!d.scener[i + 1] || d.scener[i + 1].tid > d.lunch.tid)) {
        var bl = mark(el("div", "band"), d, "lunch.tid");
        bl.appendChild(el("span", "btid", d.lunch.tid));
        bl.appendChild(document.createTextNode("LUNCH" + (d.lunch.plats ? " · " + d.lunch.plats : " · ej bokat")));
        tl.appendChild(wrap(bl));
      }
    });

    var bandSlut = mark(el("div", "band"), d, "slut.tid");
    bandSlut.appendChild(el("span", "btid", d.slut.tid));
    bandSlut.appendChild(document.createTextNode("Tack för idag"));
    tl.appendChild(wrap(bandSlut));

    /* bortflyttade scener */
    var borta = d.borta || {};
    Object.keys(borta).forEach(function (kod) {
      var p = el("div", "flyttadbort");
      p.innerHTML = "Scen <b>" + kod + "</b> är flyttad till Dag " + borta[kod] +
        ' <a href="/demo/dag-' + borta[kod] + '/">→</a>';
      tl.appendChild(wrap(p));
    });

    /* OBS */
    main.appendChild(el("h2", null, "OBS idag"));
    var obs = el("div", "obs");
    var ul = el("ul");
    d.obs.forEach(function (rad, i) {
      var li = el("li");
      if (ÄNDRA) {
        var ta = el("textarea", "dfield");
        ta.value = rad; ta.rows = 2;
        ta.oninput = function () { AKTUELL.obs[i] = ta.value; markera(AKTUELL, "obs." + i); sparaUtkast(); };
        li.appendChild(ta);
      } else {
        li.innerHTML = rad;
        if (andrad(d, "obs." + i)) {
          li.classList.add("andrad");
          li.appendChild(bricka("ÄNDRAD", d.andringar["obs." + i]));
        }
      }
      ul.appendChild(li);
    });
    obs.appendChild(ul);
    if (ÄNDRA) {
      var plus = el("button", "dbtn dbtn-liten", "＋ Lägg till rad");
      plus.onclick = function () { AKTUELL.obs.push(""); rendera(); };
      obs.appendChild(plus);
    }
    main.appendChild(obs);

    /* rekvisita */
    main.appendChild(el("h2", null, "Rekvisita & props idag"));
    main.appendChild(jagRad());
    var rekvKarta = lasRekv(nr);
    var antal = { tot: 0, fixad: 0, klar: 0 };
    d.scener.forEach(function (s) {
      if (!s.rekv || !s.rekv.length) return;
      var g = el("div", "rekvgrupp");
      var rh = el("div", "rh");
      rh.appendChild(el("span", "scen", s.kod));
      rh.appendChild(el("span", "n", s.plats));
      g.appendChild(rh);
      if (s.franDag) g.appendChild(el("div", "rekvfran", "↳ följde med scenen från Dag " + s.franDag));
      var u = el("ul");
      s.rekv.forEach(function (p, i) {
        var id = s.kod + "." + i;
        var st = rekvKarta[id] || {};
        var lage = st.lage || "oppen";
        antal.tot++;
        if (lage === "fixad") antal.fixad++;
        if (lage === "klar") { antal.klar++; antal.fixad++; }
        u.appendChild(rekvPost(nr, d, s, p, i, id, st, lage, rekvKarta));
      });
      g.appendChild(u);
      if (ÄNDRA) {
        var plus = el("button", "dbtn dbtn-liten", "＋ Lägg till rekvisita");
        plus.onclick = function () { s.rekv.push(["", "", ""]); markera(d, "rekv." + s.kod); rendera(); };
        g.appendChild(plus);
      }
      main.appendChild(g);
    });
    if (antal.tot) {
      var sum = el("div", "rekvsum",
        antal.klar + " av " + antal.tot + " klara" +
        (antal.fixad - antal.klar ? " · " + (antal.fixad - antal.klar) + " väntar på godkännande" : ""));
      main.appendChild(sum);
    }

    /* platser */
    main.appendChild(el("h2", null, "Platser"));
    var pl = el("div", "platser");
    d.platser.forEach(function (p, i) {
      var c;
      if (p[2]) {
        c = el("a", "chip chip-link");
        c.href = kartlank(p[2]); c.target = "_blank"; c.rel = "noopener";
        c.appendChild(el("span", "l", (i + 1) + " · " + p[0]));
        c.appendChild(el("div", "s", p[1] + " ↗"));
      } else {
        c = el("div", "chip");
        c.appendChild(el("span", "l", (i + 1) + " · " + p[0]));
        c.appendChild(el("div", "s", p[1]));
      }
      pl.appendChild(c);
    });
    main.appendChild(pl);

    /* kontakt */
    var kon = el("details", "contact");
    kon.appendChild(el("summary", null, "Kontaktuppgifter"));
    var kb = el("div", "contactbody");
    window.TEAM.forEach(function (p) {
      var r = el("div", "crow");
      var v = el("div");
      v.appendChild(el("div", "cn", p[0]));
      v.appendChild(el("div", "cr", p[1]));
      r.appendChild(v);
      r.appendChild(el("span", "cr", "nummer som på dagsidorna"));
      kb.appendChild(r);
    });
    kon.appendChild(kb);
    main.appendChild(kon);

    /* valet och knapparna allra längst ner */
    if (ÄNDRA) main.appendChild(valruta(d));
    var nedre = knapprad(nr, true);
    main.appendChild(nedre);

    if (TILL_BOTTEN) {
      TILL_BOTTEN = false;
      // två försök: kartornas rutor ändrar sidans höjd en stund efter renderingen
      setTimeout(function () { nedre.scrollIntoView({ block: "end" }); }, 60);
      setTimeout(function () { nedre.scrollIntoView({ block: "end" }); }, 450);
    }
  }

  var TILL_BOTTEN = false;

  function valruta(d) {
    var w = el("div", "dval");
    w.appendChild(el("div", "dvaltext", "Visa ändringarna i 7 dagar?"));
    var rad = el("div", "dvalknappar");
    [["Ja, markera", true], ["Nej, ändra tyst", false]].forEach(function (par) {
      var vald = (d.visaAndring !== false) === par[1];
      var b = el("button", "dbtn dbtn-val" + (vald ? " vald" : ""), par[0]);
      b.onclick = function () { d.visaAndring = par[1]; tillampaVal(d); TILL_BOTTEN = true; rendera(); };
      rad.appendChild(b);
    });
    w.appendChild(rad);
    w.appendChild(el("div", "dvalnot", d.visaAndring === false
      ? "Ändringen sparas utan gul markering och utan bricka."
      : "Det du ändrar får gul ram och ÄNDRAD-bricka i sju dagar."));
    return w;
  }

  function knapprad(nr, nertill) {
    var knappar = el("div", "demoknappar" + (nertill ? " demoknappar-ner" : ""));
    if (!ÄNDRA) {
      var b = el("button", "dbtn", "✏️ Ändra dagen");
      b.onclick = function () {
        AKTUELL = dag(nr); ÄNDRA = true; TILL_BOTTEN = nertill; rendera();
      };
      knappar.appendChild(b);
      var r = el("button", "dbtn dbtn-tyst", "↺ Återställ demon");
      r.onclick = function () {
        if (!confirm("Återställ båda dagarna till utgångsläget?")) return;
        localStorage.removeItem(NYCKEL); raderaUtkast("34"); raderaUtkast("35"); location.reload();
      };
      knappar.appendChild(r);
    } else {
      var sp = el("button", "dbtn dbtn-spara", "💾 Spara");
      sp.onclick = function () {
        AKTUELL.andrat = IDAG;
        tillampaVal(AKTUELL);
        sparaDag(nr, AKTUELL); raderaUtkast(nr);
        ÄNDRA = false; AKTUELL = null; TILL_BOTTEN = nertill; rendera();
      };
      var av = el("button", "dbtn dbtn-tyst", "Avbryt");
      av.onclick = function () {
        raderaUtkast(nr); ÄNDRA = false; AKTUELL = null; TILL_BOTTEN = nertill; rendera();
      };
      knappar.appendChild(sp); knappar.appendChild(av);
    }
    return knappar;
  }

  /* --- rekvisitans status: sparas direkt, utanför 💾 --- */
  function lasRekv(nr) {
    var allt = las();
    return (allt[nr] && allt[nr].rekvstatus) || {};
  }
  function sparaRekv(nr, karta) {
    var allt = las();
    allt[nr] = allt[nr] || {};
    allt[nr].rekvstatus = karta;
    skriv(allt);
  }
  function jagAr() {
    try { return localStorage.getItem("dagsbesked-jag") || ""; } catch (e) { return ""; }
  }
  function sattJag(v) {
    try { v ? localStorage.setItem("dagsbesked-jag", v) : localStorage.removeItem("dagsbesked-jag"); } catch (e) {}
  }
  function idagText() {
    var d = new Date();
    return d.getDate() + "/" + (d.getMonth() + 1);
  }

  /* vilken dag en scen hör hemma på enligt grunddata */
  function hemDag(kod) {
    var hem = null;
    Object.keys(window.DAGAR).forEach(function (n) {
      if (window.DAGAR[n].scener.some(function (s) { return s.kod === kod; })) hem = n;
    });
    return hem;
  }

  /* "Jag är …" – signaturen som sätts på bockarna, sparas i enheten */
  function jagRad() {
    var w = el("div", "jagrad");
    var namn = jagAr();
    w.appendChild(el("span", "jaglabel", "Jag är"));
    var sel = el("select", "dsel jagsel");
    sel.appendChild(new Option(namn ? "— byt namn —" : "välj ditt namn …", ""));
    (window.TEAM || []).forEach(function (p) {
      var o = new Option(p[0] + " · " + p[1], p[0]);
      if (p[0] === namn) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = function () { if (sel.value) { sattJag(sel.value); rendera(); } };
    w.appendChild(sel);
    if (namn) {
      w.appendChild(el("span", "jagnu", namn));
      var bort = el("button", "dbtn dbtn-liten dbtn-tyst", "Glöm");
      bort.onclick = function () { sattJag(""); rendera(); };
      w.appendChild(bort);
    } else {
      w.appendChild(el("span", "jagnot", "behövs för att kvittera rekvisita"));
    }
    return w;
  }

  /* en rekvisitapost med ansvarig och tre lägen: öppen → fixad → klar */
  function rekvPost(nr, d, scen, p, i, id, st, lage, karta) {
    var li = el("li", "rpost rpost-" + lage);
    var rad = el("div", "rtop");
    var namn = el("b", null, p[0] || "(namnlös)");
    rad.appendChild(namn);
    var ansvarig = (st.ansvarig !== undefined ? st.ansvarig : (p[2] || ""));
    rad.appendChild(el("span", "rans" + (ansvarig ? "" : " rans-tom"),
      ansvarig ? "Ansvarig: " + ansvarig : "Ingen ansvarig"));
    li.appendChild(rad);
    if (p[1]) li.appendChild(el("span", "not", p[1]));

    if (ÄNDRA) {
      var red = el("div", "rred");
      red.appendChild(falt("Rekvisita", p[0], function (v) { p[0] = v; markera(d, "rekv." + id); }));
      red.appendChild(falt("Not", p[1], function (v) { p[1] = v; markera(d, "rekv." + id); }));
      var w = el("label", "dwrap");
      w.appendChild(el("span", "dlabel", "Ansvarig"));
      var sel = el("select", "dsel");
      sel.appendChild(new Option("— ingen —", ""));
      (window.TEAM || []).forEach(function (t) {
        var o = new Option(t[0] + " · " + t[1], t[0]);
        if (t[0] === ansvarig) o.selected = true;
        sel.appendChild(o);
      });
      var annan = new Option("Annan …", "__annan");
      sel.appendChild(annan);
      sel.onchange = function () {
        var v = sel.value;
        if (v === "__annan") { v = prompt("Vem ansvarar?", ansvarig || "") || ""; }
        var k = lasRekv(nr); k[id] = k[id] || {}; k[id].ansvarig = v;
        sparaRekv(nr, k); markera(d, "rekv." + id); rendera();
      };
      w.appendChild(sel);
      red.appendChild(w);
      var ta = el("button", "dbtn dbtn-liten dbtn-tyst", "Ta bort raden");
      ta.onclick = function () { scen.rekv.splice(i, 1); markera(d, "rekv." + scen.kod); rendera(); };
      red.appendChild(ta);
      li.appendChild(red);
      return li;
    }

    var rad2 = el("div", "rstatus");
    if (lage === "fixad") {
      rad2.appendChild(el("span", "rbricka rbricka-fixad",
        "FIXAD" + (st.fixadAv ? " av " + st.fixadAv : "") + (st.fixadNar ? " · " + st.fixadNar : "")));
    }
    if (lage === "klar") {
      rad2.appendChild(el("span", "rbricka rbricka-klar",
        "KLAR" + (st.klarAv ? " · godkänd av " + st.klarAv : "")));
      if (st.fixadAv) rad2.appendChild(el("span", "rspar", "fixad av " + st.fixadAv));
    }
    function stall(nyttLage, extra) {
      var k = lasRekv(nr);
      k[id] = Object.assign({}, k[id] || {}, extra || {});
      k[id].lage = nyttLage;
      if (ansvarig && k[id].ansvarig === undefined) k[id].ansvarig = ansvarig;
      sparaRekv(nr, k);
      rendera();
    }
    function kravNamn() {
      if (jagAr()) return true;
      var v = prompt("Vem är du? Namnet sätts på kvitteringen.", "");
      if (!v) return false;
      sattJag(v); return true;
    }
    if (lage === "oppen") {
      var b = el("button", "rbtn", "✓ Fixad");
      b.onclick = function () {
        if (!kravNamn()) return;
        stall("fixad", { fixadAv: jagAr(), fixadNar: idagText() });
      };
      rad2.appendChild(b);
    } else if (lage === "fixad") {
      var g = el("button", "rbtn rbtn-klar", "Godkänn");
      g.onclick = function () {
        if (!kravNamn()) return;
        stall("klar", { klarAv: jagAr(), klarNar: idagText() });
      };
      rad2.appendChild(g);
      var a = el("button", "rbtn rbtn-tyst", "Ångra");
      a.onclick = function () { stall("oppen", { fixadAv: null, fixadNar: null }); };
      rad2.appendChild(a);
    } else {
      var a2 = el("button", "rbtn rbtn-tyst", "Ångra");
      a2.onclick = function () { stall("fixad", { klarAv: null, klarNar: null }); };
      rad2.appendChild(a2);
    }
    li.appendChild(rad2);
    return li;
  }

  function wrap(inner) { var s = el("div", "stop"); s.appendChild(inner); return s; }

  function chip(etikett, varde, under, kartfras) {
    var c;
    if (kartfras && !ÄNDRA) {
      c = el("a", "chip chip-link");
      c.href = kartlank(kartfras); c.target = "_blank"; c.rel = "noopener";
    } else {
      c = el("div", "chip");
    }
    c.appendChild(el("span", "l", etikett));
    c.appendChild(el("div", "v", varde));
    if (under) c.appendChild(el("div", "s", under + (kartfras && !ÄNDRA ? " ↗" : "")));
    return c;
  }

  /* ---------- ändraläget ---------- */
  function sparaUtkast() {
    if (ÄNDRA && AKTUELL) skrivUtkast(document.body.getAttribute("data-dag"), AKTUELL);
  }
  // alias för stavfel i render
  window.sparaUtkast = sparaUtkast;

  function falt(etikett, varde, vidAndring, hint) {
    var w = el("label", "dwrap");
    w.appendChild(el("span", "dlabel", etikett));
    var i = el("input", "dfield");
    i.type = "text"; i.value = varde || "";
    if (hint) i.placeholder = hint;
    i.oninput = function () { vidAndring(i.value); sparaUtkast(); };
    w.appendChild(i);
    return w;
  }

  function andraPanel(d, nr) {
    var p = el("div", "dpanel");
    p.appendChild(el("div", "dhead", "Tider"));
    var g1 = el("div", "dgrid");
    g1.appendChild(falt("Samling", d.samling.tid, function (v) { d.samling.tid = v; markera(d, "samling.tid"); uppdateraIngress(d); }, "08:00"));
    g1.appendChild(falt("Lunch", d.lunch.tid, function (v) { d.lunch.tid = v; markera(d, "lunch.tid"); uppdateraIngress(d); }, "12:30"));
    g1.appendChild(falt("Lunch slut", d.lunch.slut, function (v) { d.lunch.slut = v; markera(d, "lunch.slut"); }, "13:15"));
    g1.appendChild(falt("Tack för idag", d.slut.tid, function (v) { d.slut.tid = v; markera(d, "slut.tid"); }, "17:00"));
    p.appendChild(g1);

    p.appendChild(el("div", "dhead", "Platser och kartor"));
    var g2 = el("div", "dgrid");
    g2.appendChild(falt("Samlingsplats", d.samling.plats, function (v) {
      d.samling.plats = v; d.samling.karta = d.samling.karta || "";
      markera(d, "samling.plats");
      uppdateraIngress(d); visaKarta("karta-samling", v || d.samling.karta);
    }, "Götene kommunhus"));
    g2.appendChild(falt("Karta: samling", d.samling.karta, function (v) {
      d.samling.karta = v; visaKarta("karta-samling", v || d.samling.plats);
    }, "namn, adress eller kartlänk"));
    g2.appendChild(falt("Lunchställe", d.lunch.plats, function (v) {
      d.lunch.plats = v; markera(d, "lunch.plats"); uppdateraIngress(d); visaKarta("karta-lunch", v || d.lunch.karta);
    }, "Kiviks Musteri"));
    g2.appendChild(falt("Karta: lunch", d.lunch.karta, function (v) {
      d.lunch.karta = v; visaKarta("karta-lunch", v || d.lunch.plats);
    }, "namn, adress eller kartlänk"));
    p.appendChild(g2);

    var kartor = el("div", "dkartor");
    kartor.appendChild(kartruta("karta-samling", "Samling", d.samling.karta || d.samling.plats));
    kartor.appendChild(kartruta("karta-lunch", "Lunch", d.lunch.karta || d.lunch.plats));
    p.appendChild(kartor);

    p.appendChild(el("div", "dhead", "Ingress och meddelande"));
    var g3 = el("div", "dgrid dgrid-bred");
    g3.appendChild(falt("Ingress (tom = följer samlingen)", d.ingress, function (v) { d.ingress = v; markera(d, "ingress"); uppdateraIngress(d); }, ingressText(d)));
    g3.appendChild(falt("Meddelande högst upp (röd ruta)", d.meddelande, function (v) { d.meddelande = v; }, "t.ex. Ny samlingstid!"));
    p.appendChild(g3);

    var not = el("div", "dnot", "Kartan är bara en förhandsvisning – inget öppnas när du trycker på den. Det du skriver sparas som utkast i telefonen tills du trycker 💾 Spara.");
    p.appendChild(not);
    return p;
  }

  function kartruta(id, etikett, fras) {
    var w = el("div", "dkarta");
    w.id = id;
    w.appendChild(el("div", "dlabel", etikett));
    var h = el("div", "dkartabild");
    if (fras) {
      var f = el("iframe");
      f.src = kartbadd(fras); f.loading = "lazy";
      h.appendChild(f);
      h.appendChild(el("div", "dkartaskydd"));
    } else {
      h.appendChild(el("div", "dkartatom", "Skriv ett namn ovan, så visas kartan här"));
    }
    w.appendChild(h);
    return w;
  }
  function visaKarta(id, fras) {
    var gammal = document.getElementById(id);
    if (!gammal) return;
    var ny = kartruta(id, gammal.querySelector(".dlabel").textContent, fras);
    gammal.parentNode.replaceChild(ny, gammal);
  }
  function uppdateraIngress(d) {
    var e = document.getElementById("ingress");
    if (e) e.textContent = ingressText(d);
  }

  /* ---------- scenkort ---------- */
  function scenKort(s, nr, d) {
    var k = el("details", "scard");
    k.setAttribute("data-key", "scene-" + s.kod);
    var sum = el("summary");
    var top = el("div", "top");
    var nyckel = "scen." + s.kod + ".";
    top.appendChild(mark(el("span", "tid", s.tid || "—:—"), d, nyckel + "tid"));
    top.appendChild(el("span", "scen", s.kod));
    top.appendChild(el("span", "meta", s.typ));
    var hoger = el("div", "scenemeta-right");
    hoger.appendChild(el("span", "manusdag", s.manusdag));
    if (s.franDag) hoger.appendChild(bricka("HIT FRÅN DAG " + s.franDag, s.flyttadDatum));
    if (s.flyttad && ferskt(s.flyttadDatum)) hoger.appendChild(bricka("FLYTTAD", s.flyttadDatum));
    var scenAndrad = ["tid", "plats", "beskr"].filter(function (f) { return andrad(d, nyckel + f); });
    if (scenAndrad.length) hoger.appendChild(bricka("ÄNDRAD", d.andringar[nyckel + scenAndrad[0]]));
    top.appendChild(hoger);
    sum.appendChild(top);
    sum.appendChild(mark(el("div", "plats", s.plats), d, nyckel + "plats"));
    sum.appendChild(mark(el("div", "beskr", s.beskr), d, nyckel + "beskr"));
    var roller = el("div", "roller", "Roller: ");
    roller.appendChild(el("b", null, s.roller || "—"));
    sum.appendChild(roller);
    sum.appendChild(el("div", "manushint", "Manus ›"));
    k.appendChild(sum);
    var kropp = el("div", "manusbody");
    (s.manus || []).forEach(function (r) { kropp.appendChild(el("p", r[0], r[1])); });
    k.appendChild(kropp);

    if (ÄNDRA) {
      var red = el("div", "dscen");
      var i = d.scener.indexOf(s);
      red.appendChild(falt("Klockslag", s.tid, function (v) { s.tid = v; markera(d, nyckel + "tid"); }, "09:00"));
      red.appendChild(falt("Plats", s.plats, function (v) { s.plats = v; markera(d, nyckel + "plats"); }));
      red.appendChild(falt("Beskrivning", s.beskr, function (v) { s.beskr = v; markera(d, nyckel + "beskr"); }));
      var flytt = el("div", "dwrap");
      flytt.appendChild(el("span", "dlabel", "⇄ Flytta scen " + s.kod + " till annan dag"));
      var sel = el("select", "dsel");
      sel.appendChild(new Option("Ligger kvar på Dag " + nr, ""));
      var hem = hemDag(s.kod);
      Object.keys(window.DAGAR).forEach(function (annan) {
        if (annan === nr) return;
        var txt = "Dag " + annan + " · " + window.DAGAR[annan].datumkort +
                  (annan === hem ? " (ursprunglig)" : "");
        sel.appendChild(new Option(txt, annan));
      });
      sel.onchange = function () { if (sel.value) flyttaTill(nr, sel.value, s.kod); };
      flytt.appendChild(sel);
      red.appendChild(flytt);
      k.insertBefore(red, kropp);
    }
    return k;
  }

  /* stora upp/ner-knappar mellan scenerna */
  function flyttList(d, nr, i) {
    var r = el("div", "dflytt");
    var upp = el("button", "dpil", "▲");
    upp.setAttribute("aria-label", "Flytta upp");
    upp.disabled = i === 0;
    upp.onclick = function () { byt(d, i, i - 1); };
    var ner = el("button", "dpil", "▼");
    ner.setAttribute("aria-label", "Flytta ner");
    ner.disabled = i === d.scener.length - 1;
    ner.onclick = function () { byt(d, i, i + 1); };
    r.appendChild(upp);
    r.appendChild(el("span", "dflyttnamn", "Scen " + d.scener[i].kod));
    r.appendChild(ner);
    return r;
  }

  /* byt plats på två scener – klockslagen stannar på sina platser i dagen */
  function byt(d, a, b) {
    var sa = d.scener[a], sb = d.scener[b];
    var tidA = sa.tid, tidB = sb.tid;
    d.scener[a] = sb; d.scener[b] = sa;
    sb.tid = tidA; sa.tid = tidB;
    sa.flyttad = true; sb.flyttad = true;
    sa.flyttadDatum = IDAG; sb.flyttadDatum = IDAG;
    markera(d, "scen." + sa.kod + ".ordning"); markera(d, "scen." + sb.kod + ".ordning");
    sparaUtkast();
    rendera();
  }

  /* flytta en scen till den andra dagen (sparas direkt) */
  function flyttaTill(franNr, tillNr, kod) {
    if (ÄNDRA && AKTUELL && AKTUELL.nr === franNr) sparaDag(franNr, AKTUELL);
    var fran = dag(franNr), till = dag(tillNr);
    var scen = fran.scener.filter(function (x) { return x.kod === kod; })[0];
    if (!scen) return;
    var hem = hemDag(kod);
    fran.scener = fran.scener.filter(function (x) { return x.kod !== kod; });
    fran.borta = fran.borta || {};
    if (franNr === hem) fran.borta[kod] = tillNr; else delete fran.borta[kod];
    var kopia = JSON.parse(JSON.stringify(scen));   // rekvisita och manus följer med
    if (tillNr === hem) {
      // ångra: scenen går hem igen, med sitt ursprungliga klockslag och sin plats i dagen
      delete kopia.franDag;
      kopia.flyttad = false;
      kopia.flyttadDatum = IDAG;
      var grund = window.DAGAR[tillNr].scener.filter(function (x) { return x.kod === kod; })[0];
      kopia.tid = grund.tid;
      var plats = 0;
      window.DAGAR[tillNr].scener.forEach(function (x, i) { if (x.kod === kod) plats = i; });
      till.scener.splice(Math.min(plats, till.scener.length), 0, kopia);
    } else {
      kopia.franDag = hem || franNr;
      kopia.tid = "";
      kopia.flyttad = false;
      kopia.flyttadDatum = IDAG;
      till.scener.push(kopia);
    }
    if (till.borta) delete till.borta[kod];
    sparaDag(franNr, fran);
    sparaDag(tillNr, till);
    raderaUtkast(franNr);
    ÄNDRA = false; AKTUELL = null;
    rendera();
    var main = document.querySelector("main");
    if (main) {
      var b = el("div", "meddelande");
      b.innerHTML = (tillNr === hem ? "Scen <b>" + kod + "</b> är tillbaka på sin ursprungliga Dag "
                                    : "Scen <b>" + kod + "</b> är flyttad till Dag ") + tillNr +
        ", med sin rekvisita · <a href=\"/demo/dag-" + tillNr + "/\">öppna Dag " + tillNr + " →</a>";
      main.insertBefore(b, main.firstChild);
    }
  }

  function hamtaHit(nr, franNr, kod) {
    if (ÄNDRA && AKTUELL) sparaDag(nr, AKTUELL);
    flyttaTill(franNr, nr, kod);
  }

  /* API för schemasidan: läser samma sparade läge, så flyttarna räknas med */
  window.SAJT_API = { dag: dag, sidor: sidor, hemDag: hemDag };

  /* ---------- start ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var nr = document.body.getAttribute("data-dag");
    if (!nr) return;   // schemasidan renderar själv
    var u = lasUtkast(nr);
    if (u) {
      AKTUELL = u; ÄNDRA = true;
      rendera();
      var b = el("div", "meddelande", "Dina osparade ändringar är tillbaka.");
      var main = document.querySelector("main");
      if (main) main.insertBefore(b, main.firstChild);
    } else {
      rendera();
    }
  });
})();
