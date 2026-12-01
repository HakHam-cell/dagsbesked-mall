/* DAGSBESKED – ✏️ Ändra dagen, längst ner på varje dagsida.
   Ersätter flikarna "Ändra i schemat" och "Ändra i dagsbesked".

   Allt sparas i samma gren som schemasidan alltid använt, så det som redan
   ligger där fortsätter gälla och syns direkt på alla enheter:
     schemaEdits/<ISO> = { banner, obs, swaps:[[a,b]], times:{scen:tid},   <- sidans egen kod
                           samling:{tid,plats}, lunch:{tid,slut,plats},    <- nytt, den här filen
                           slut:{tid}, ingress, scener:{kod:{plats,beskr}},
                           andrat:{falt:datum}, visa, sparadAv, sparadNar } */
(function () {
  "use strict";

  var DB = "DIN_FIREBASE_URL";
  var ISO = (function () {
    var m = document.documentElement.innerHTML.match(/const PAGE_ISO = "([0-9-]+)"/);
    if (m) return m[1];
    var a = document.querySelector(".navbtn-current[data-navdate]");
    return a ? a.getAttribute("data-navdate") : null;
  })();
  var IDAG = new Date().toISOString().slice(0, 10);
  if (!ISO) return;

  var data = {};
  var utkast = null;
  var LAGE = false;          // true = redigerar
  var ingressRord = false;   // användaren har skrivit i ingressen själv

  /* ---------- lagring ---------- */
  function hamta() {
    return fetch(DB + "/schemaEdits/" + ISO + ".json?t=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (v) { data = v || {}; })
      .catch(function () {});
  }
  function spara(v) {
    return fetch(DB + "/schemaEdits/" + ISO + ".json", {
      method: "PUT", body: JSON.stringify(v)
    }).then(function (r) { if (!r.ok) throw new Error("status " + r.status); });
  }
  var UK = "gm-dagutkast-" + ISO;
  function sparaUtkast() { try { localStorage.setItem(UK, JSON.stringify(utkast)); } catch (e) {} }
  function lasUtkast() { try { return JSON.parse(localStorage.getItem(UK) || "null"); } catch (e) { return null; } }
  function bortUtkast() { try { localStorage.removeItem(UK); } catch (e) {} }
  function jag() { try { return localStorage.getItem("gm-user") || null; } catch (e) { return null; } }

  /* ---------- hjälpare ---------- */
  function el(t, kl, txt) {
    var e = document.createElement(t);
    if (kl) e.className = kl;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function chipFor(ord) {
    var hit = null;
    document.querySelectorAll(".chip").forEach(function (c) {
      var l = c.querySelector(".l");
      if (l && l.textContent.trim().toLowerCase().indexOf(ord) === 0) hit = c;
    });
    return hit;
  }
  function bandFor(ord) {
    var hit = null;
    document.querySelectorAll(".band").forEach(function (b) {
      if (b.textContent.toLowerCase().indexOf(ord) >= 0) hit = b;
    });
    return hit;
  }
  function kort() {
    return Array.prototype.slice.call(
      document.querySelectorAll(".scard[data-key^='scene-'], .card[data-key^='scene-']"));
  }
  function kod(k) { return k.getAttribute("data-key").replace("scene-", ""); }
  function kartlank(f) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(f); }
  var nagotMarkerat = false;
  function markera(e, datum) {
    if (!e || !datum) return;
    if (data.visa === false) return;
    e.setAttribute("data-changed", datum);
    var d = Math.floor((new Date(IDAG) - new Date(datum)) / 86400000);
    if (d >= 0 && d < 7) { e.classList.add("chg-live"); nagotMarkerat = true; }
  }
  function legend() {
    if (!nagotMarkerat) return;
    var m = document.querySelector("main");
    if (!m || m.querySelector(".chg-legend")) return;
    var lg = el("div", "chg-legend", "🟢 Grönmarkerat = ändrat i planen den senaste veckan.");
    m.insertBefore(lg, m.firstChild);
  }
  function kartaUrChip(c) {
    if (!c || !c.href) return "";
    var m = c.href.match(/[?&]query=([^&]+)/);
    try { return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : ""; } catch (e) { return ""; }
  }

  /* ---------- stil ---------- */
  function stil() {
    if (document.getElementById("ad-stil")) return;
    var s = document.createElement("style");
    s.id = "ad-stil";
    s.textContent = [
      "#ad-rad{display:flex;gap:8px;flex-wrap:wrap;margin:26px 0 10px;border-top:1px solid var(--line);padding-top:16px}",
      ".ad-btn{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:800;letter-spacing:.04em;text-transform:uppercase;font-size:15px;padding:12px 16px;min-height:48px;border-radius:10px;border:1.5px solid var(--ink);background:var(--ink);color:var(--paper);cursor:pointer}",
      ".ad-spara{background:var(--gold);color:var(--ink);border-color:var(--gold)}",
      ".ad-tyst{background:transparent;color:var(--ink)}",
      ".ad-panel{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px;margin:18px 0 0}",
      ".ad-h{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:800;letter-spacing:.08em;text-transform:uppercase;font-size:13px;color:var(--grey);margin:14px 0 6px}",
      ".ad-h:first-child{margin-top:2px}",
      ".ad-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
      ".ad-en{grid-template-columns:1fr}",
      "@media(max-width:620px){.ad-grid{grid-template-columns:1fr}}",
      ".ad-lbl{display:block;font-size:12px;color:var(--grey);font-weight:700;margin-bottom:3px}",
      ".ad-falt{width:100%;box-sizing:border-box;font-family:'Barlow',-apple-system,sans-serif;font-size:17px;padding:12px;border:1.5px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);min-height:48px}",
      ".ad-falt:focus{outline:none;border-color:var(--gold)}",
      ".ad-karta{height:150px;border:1px solid var(--line);border-radius:10px;overflow:hidden;position:relative;background:#EFEADC;margin-top:4px}",
      ".ad-karta iframe{width:100%;height:100%;border:0}",
      ".ad-karta .ad-skydd{position:absolute;inset:0}",
      ".ad-karta .ad-tom{display:flex;align-items:center;justify-content:center;height:100%;color:var(--grey);font-size:14px;text-align:center;padding:0 14px}",
      ".ad-scenred{display:grid;gap:8px;margin:0 12px 12px;padding:10px 0 0;border-top:1px dashed var(--line)}",
      ".ad-flytt{display:flex;align-items:center;gap:10px;margin:8px 0 4px}",
      ".ad-pil{font-size:19px;line-height:1;width:58px;height:46px;border-radius:10px;border:1.5px solid var(--ink);background:var(--ink);color:var(--paper);cursor:pointer}",
      ".ad-pil:disabled{opacity:.2}",
      ".ad-pilnamn{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:13px;color:var(--grey)}",
      ".ad-val{background:var(--alert);border:1px solid var(--line);border-radius:12px;padding:12px;margin:14px 0 0}",
      ".ad-valknappar{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}",
      ".ad-valbtn{opacity:.5;background:transparent;color:var(--ink);border:1.5px solid var(--ink)}",
      ".ad-valbtn.vald{opacity:1;background:var(--ink);color:var(--paper)}",
      ".ad-not{font-size:13px;color:var(--grey);margin-top:10px;line-height:1.45}",
      ".ad-utkast{background:#8E2B16;color:#fff;padding:10px 12px;border-radius:10px;margin:0 0 12px;font-weight:600}",
      ".ad-sparad{font-size:13px;color:var(--grey);margin:0 0 20px}"
    ].join("\n");
    document.head.appendChild(s);
  }

  /* ---------- tillämpa det som är sparat ---------- */
  function tillampa() {
    var a = data.andrat || {};

    if (data.samling) {
      var c = chipFor("samling");
      if (c) {
        if (data.samling.tid) c.querySelector(".v").textContent = data.samling.tid;
        var s = c.querySelector(".s");
        if (data.samling.plats && s) s.textContent = data.samling.plats + (c.tagName === "A" ? " ↗" : "");
        if (c.tagName === "A" && (data.samling.karta || data.samling.plats))
          c.href = kartlank(data.samling.karta || data.samling.plats);
        markera(c, a.samling);
      }
      var b = bandFor("samling");
      if (b && data.samling.tid) { b.querySelector(".btid").textContent = data.samling.tid; markera(b, a.samling); }
    }

    if (data.lunch) {
      var cl = chipFor("lunch");
      if (cl) {
        if (data.lunch.tid) cl.querySelector(".v").textContent =
          data.lunch.tid + (data.lunch.slut ? "–" + data.lunch.slut : "");
        var sl = cl.querySelector(".s");
        if (data.lunch.plats && sl) sl.textContent = data.lunch.plats;
        markera(cl, a.lunch);
      }
      var bl = bandFor("lunch");
      if (bl && data.lunch.tid) {
        bl.querySelector(".btid").textContent = data.lunch.tid;
        bl.childNodes.forEach(function (n) {
          if (n.nodeType === 3) n.nodeValue = "LUNCH " + data.lunch.tid +
            (data.lunch.slut ? "–" + data.lunch.slut : "") +
            (data.lunch.plats ? " · " + data.lunch.plats : "");
        });
        markera(bl, a.lunch);
      }
    }

    if (data.slut && data.slut.tid) {
      var ct = chipFor("tack");
      if (ct) { ct.querySelector(".v").textContent = data.slut.tid; markera(ct, a.slut); }
      var bt = bandFor("tack");
      if (bt) { bt.querySelector(".btid").textContent = data.slut.tid; markera(bt, a.slut); }
    }

    if (data.ingress) {
      var n = document.getElementById("nextline") || document.querySelector(".nextline");
      if (n) { n.textContent = data.ingress; markera(n, a.ingress); }
    }

    kort().forEach(function (k) {
      var v = (data.scener || {})[kod(k)] || {};
      if (v.plats) { var p = k.querySelector(".plats"); if (p) p.textContent = v.plats; }
      if (v.beskr) { var b2 = k.querySelector(".beskr"); if (b2) b2.textContent = v.beskr; }
      markera(k, a["scen_" + kod(k)]);
    });
    legend();
  }

  /* ---------- fält ---------- */
  function falt(etikett, varde, vid, hint, rader) {
    var w = el("label");
    w.appendChild(el("span", "ad-lbl", etikett));
    var i = el(rader ? "textarea" : "input", "ad-falt");
    if (rader) i.rows = rader; else i.type = "text";
    i.value = varde || "";
    if (hint) i.placeholder = hint;
    i.oninput = function () { vid(i.value, i); sparaUtkast(); };
    w.appendChild(i);
    return w;
  }
  function kartruta(id, fras) {
    var w = el("div", "ad-karta"); w.id = id;
    if (fras) {
      var f = document.createElement("iframe");
      f.src = "https://maps.google.com/maps?q=" + encodeURIComponent(fras) + "&z=14&output=embed";
      f.loading = "lazy";
      w.appendChild(f);
      w.appendChild(el("div", "ad-skydd"));
    } else {
      w.appendChild(el("div", "ad-tom", "Skriv en plats ovan, så dyker kartan upp här"));
    }
    return w;
  }
  function bytKarta(id, fras) {
    var g = document.getElementById(id);
    if (g) g.parentNode.replaceChild(kartruta(id, fras), g);
  }
  function synkaIngress() {
    if (ingressRord) return;
    var t = utkast.samling.tid, p = utkast.samling.plats;
    if (!t && !p) return;
    utkast.ingress = "Samling " + (t || "") + (p ? " · " + p : "");
    utkast.andrat.ingress = IDAG;
    var f = document.getElementById("ad-ingress");
    if (f) f.value = utkast.ingress;
  }

  /* ---------- panelen ---------- */
  function panel() {
    var p = el("div", "ad-panel"), u = utkast;

    p.appendChild(el("div", "ad-h", "Tider"));
    var g1 = el("div", "ad-grid");
    g1.appendChild(falt("Samling", u.samling.tid, function (v) {
      u.samling.tid = v; u.andrat.samling = IDAG; synkaIngress();
    }, "08:00"));
    g1.appendChild(falt("Tack för idag", u.slut.tid, function (v) {
      u.slut.tid = v; u.andrat.slut = IDAG;
    }, "18:00"));
    g1.appendChild(falt("Lunch", u.lunch.tid, function (v) {
      u.lunch.tid = v; u.andrat.lunch = IDAG;
    }, "12:30"));
    g1.appendChild(falt("Lunch slut", u.lunch.slut, function (v) {
      u.lunch.slut = v; u.andrat.lunch = IDAG;
    }, "13:15"));
    p.appendChild(g1);

    p.appendChild(el("div", "ad-h", "Platser"));
    var g2 = el("div", "ad-grid");
    g2.appendChild(falt("Samlingsplats", u.samling.plats, function (v) {
      u.samling.plats = v; u.andrat.samling = IDAG; synkaIngress();
      if (!u.samling.karta) bytKarta("ad-k1", v);
    }, "Samlingsplatsen"));
    g2.appendChild(falt("Lunchställe", u.lunch.plats, function (v) {
      u.lunch.plats = v; u.andrat.lunch = IDAG; bytKarta("ad-k2", v);
    }, "t.ex. Restaurangen"));
    g2.appendChild(falt("Adress för kartan (samling)", u.samling.karta, function (v) {
      u.samling.karta = v; u.andrat.samling = IDAG; bytKarta("ad-k1", v || u.samling.plats);
    }, "Gatan 1, Staden"));
    p.appendChild(g2);
    var kartor = el("div", "ad-grid");
    kartor.appendChild(kartruta("ad-k1", u.samling.karta || u.samling.plats));
    kartor.appendChild(kartruta("ad-k2", u.lunch.plats));
    p.appendChild(kartor);

    p.appendChild(el("div", "ad-h", "Texter"));
    var g3 = el("div", "ad-grid ad-en");
    var fi = falt("Raden högst upp", u.ingress, function (v) {
      ingressRord = true; u.ingress = v; u.andrat.ingress = IDAG;
    }, "Samling 08:00 · NLT");
    fi.querySelector(".ad-falt").id = "ad-ingress";
    g3.appendChild(fi);
    g3.appendChild(falt("Meddelande i röd ruta (tomt = ingen ruta)", u.banner, function (v) {
      u.banner = v;
    }, "t.ex. Ny samlingstid, se nedan"));
    g3.appendChild(falt("OBS idag – en rad per punkt (tomt = sidans egna rader)", u.obs, function (v) {
      u.obs = v; u.andrat.obs = IDAG;
    }, "", 5));
    p.appendChild(g3);

    p.appendChild(el("div", "ad-not",
      "Scenerna ändrar du nere i listan: klockslag, plats och beskrivning, och ▲▼ för att " +
      "flytta en scen i ordningen. Kartan är bara en förhandsvisning. Inget går ut till laget " +
      "förrän du trycker Spara."));
    return p;
  }

  /* ---------- scenerna ---------- */
  function scenRedigering() {
    kort().forEach(function (k) {
      var kd = kod(k), stop = k.closest(".stop") || k;
      if (!k.querySelector(".ad-scenred")) {
        var r = el("div", "ad-scenred");
        r.addEventListener("click", function (e) { e.stopPropagation(); });
        var tid = k.querySelector(".tid");
        r.appendChild(falt("Klockslag", utkast.times[kd] !== undefined ? utkast.times[kd] : (tid ? tid.textContent.trim() : ""),
          function (v) { utkast.times[kd] = v; utkast.andrat["scen_" + kd] = IDAG; }, "09:00"));
        var pl = k.querySelector(".plats"), be = k.querySelector(".beskr");
        r.appendChild(falt("Plats", (utkast.scener[kd] || {}).plats || (pl ? pl.textContent.trim() : ""),
          function (v) {
            utkast.scener[kd] = utkast.scener[kd] || {}; utkast.scener[kd].plats = v;
            utkast.andrat["scen_" + kd] = IDAG;
          }));
        r.appendChild(falt("Beskrivning", (utkast.scener[kd] || {}).beskr || (be ? be.textContent.trim() : ""),
          function (v) {
            utkast.scener[kd] = utkast.scener[kd] || {}; utkast.scener[kd].beskr = v;
            utkast.andrat["scen_" + kd] = IDAG;
          }, "", 2));
        k.appendChild(r);
        k.open = false;
      }
      if (!stop.previousElementSibling || !stop.previousElementSibling.classList.contains("ad-flytt")) {
        var rad = el("div", "ad-flytt");
        var upp = el("button", "ad-pil", "▲"), ner = el("button", "ad-pil", "▼");
        upp.type = ner.type = "button";
        upp.onclick = function () { byt(kd, -1); };
        ner.onclick = function () { byt(kd, 1); };
        rad.appendChild(upp);
        rad.appendChild(el("span", "ad-pilnamn", "Scen " + kd));
        rad.appendChild(ner);
        stop.parentNode.insertBefore(rad, stop);
      }
    });
    pilar();
  }
  function pilar() {
    var ks = kort();
    ks.forEach(function (k, i) {
      var stop = k.closest(".stop") || k, rad = stop.previousElementSibling;
      if (!rad || !rad.classList.contains("ad-flytt")) return;
      var p = rad.querySelectorAll(".ad-pil");
      p[0].disabled = i === 0;
      p[1].disabled = i === ks.length - 1;
    });
  }
  function byt(kd, steg) {
    var ks = kort(), i = -1;
    ks.forEach(function (k, n) { if (kod(k) === kd) i = n; });
    var j = i + steg;
    if (i < 0 || j < 0 || j >= ks.length) return;
    var a = kod(ks[i]), b = kod(ks[j]);
    utkast.swaps.push([a, b]);
    utkast.andrat["scen_" + a] = IDAG;
    utkast.andrat["scen_" + b] = IDAG;
    sparaUtkast();
    var sa = ks[i].closest(".stop") || ks[i], sb = ks[j].closest(".stop") || ks[j];
    var ra = sa.previousElementSibling, rb = sb.previousElementSibling;
    var m = document.createComment("ad");
    sa.parentNode.insertBefore(m, sa);
    sb.parentNode.insertBefore(sa, sb);
    m.parentNode.insertBefore(sb, m);
    m.parentNode.removeChild(m);
    if (ra && ra.classList.contains("ad-flytt")) sa.parentNode.insertBefore(ra, sa);
    if (rb && rb.classList.contains("ad-flytt")) sb.parentNode.insertBefore(rb, sb);
    pilar();
    (sa.previousElementSibling || sa).scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function stada() {
    document.querySelectorAll(".ad-scenred, .ad-flytt").forEach(function (e) { e.remove(); });
  }

  /* ---------- 7-dagarsvalet ---------- */
  function valruta() {
    var w = el("div", "ad-val");
    w.appendChild(el("div", "ad-h", "Visa ändringarna i 7 dagar?"));
    var rad = el("div", "ad-valknappar");
    [["Ja, markera", true], ["Nej, ändra tyst", false]].forEach(function (par) {
      var b = el("button", "ad-btn ad-valbtn" + ((utkast.visa !== false) === par[1] ? " vald" : ""), par[0]);
      b.type = "button";
      b.onclick = function () { utkast.visa = par[1]; sparaUtkast(); rita(); };
      rad.appendChild(b);
    });
    w.appendChild(rad);
    w.appendChild(el("div", "ad-not", utkast.visa === false
      ? "Ändringen går ut till alla, men utan grön markering."
      : "Det du ändrar får grön ram i en vecka, så laget ser vad som är nytt."));
    return w;
  }

  /* ---------- rita knappraden ---------- */
  function rita() {
    stil();
    var main = document.querySelector("main") || document.body;
    var g = document.getElementById("ad-block");
    if (g) g.remove();
    var block = el("div"); block.id = "ad-block";

    if (LAGE) {
      block.appendChild(panel());
      block.appendChild(valruta());
      var rad = el("div"); rad.id = "ad-rad";
      var sp = el("button", "ad-btn ad-spara", "💾 Spara");
      sp.type = "button"; sp.onclick = sparaAllt;
      var av = el("button", "ad-btn ad-tyst", "Avbryt");
      av.type = "button";
      av.onclick = function () { bortUtkast(); location.reload(); };
      rad.appendChild(sp); rad.appendChild(av);
      block.appendChild(rad);
      main.appendChild(block);
      scenRedigering();
      block.scrollIntoView({ block: "end" });
    } else {
      var rad2 = el("div"); rad2.id = "ad-rad";
      var b = el("button", "ad-btn", "✏️ Ändra dagen");
      b.type = "button";
      b.onclick = function () { start(null); };
      rad2.appendChild(b);
      if (Object.keys(data).length) {
        var ater = el("button", "ad-btn ad-tyst", "↺ Ta bort ändringarna");
        ater.type = "button";
        ater.onclick = function () {
          if (!window.confirm("Ta bort dagens ändringar, för alla? Dagsidan går tillbaka till ursprunglig plan.")) return;
          spara(null).then(function () { location.reload(); })
            .catch(function () { window.alert("Kunde inte nå servern. Försök igen."); });
        };
        rad2.appendChild(ater);
      }
      block.appendChild(rad2);
      if (data.sparadNar) {
        block.appendChild(el("div", "ad-sparad",
          "Senast ändrat " + data.sparadNar + (data.sparadAv ? " av " + data.sparadAv : "") + "."));
      }
      main.appendChild(block);
    }
  }

  /* ---------- starta redigering ---------- */
  function start(fran) {
    utkast = fran || {
      samling: { tid: "", plats: "", karta: "" },
      lunch: { tid: "", slut: "", plats: "" },
      slut: { tid: "" },
      ingress: "", banner: data.banner || "", obs: data.obs || "",
      times: Object.assign({}, data.times || {}),
      swaps: (data.swaps || []).slice(),
      scener: JSON.parse(JSON.stringify(data.scener || {})),
      andrat: Object.assign({}, data.andrat || {}),
      visa: data.visa === false ? false : true
    };
    if (!fran) {
      /* fyll fälten med vad som står på sidan just nu */
      var cs = chipFor("samling");
      if (cs) {
        utkast.samling.tid = cs.querySelector(".v").textContent.trim();
        var s = cs.querySelector(".s");
        if (s) utkast.samling.plats = s.textContent.replace("↗", "").trim();
        utkast.samling.karta = (data.samling && data.samling.karta) || kartaUrChip(cs);
      }
      var cl = chipFor("lunch");
      if (cl) {
        var bit = cl.querySelector(".v").textContent.split("–");
        utkast.lunch.tid = bit[0].trim();
        utkast.lunch.slut = (bit[1] || "").trim();
        if (data.lunch && data.lunch.plats) utkast.lunch.plats = data.lunch.plats;
      }
      var ct = chipFor("tack");
      if (ct) utkast.slut.tid = ct.querySelector(".v").textContent.trim();
      var n = document.getElementById("nextline") || document.querySelector(".nextline");
      if (n) utkast.ingress = n.textContent.trim();
      if (!utkast.obs) {
        var ul = document.querySelector(".obs:not(.schemaobs) ul");
        if (ul) utkast.obs = Array.prototype.map.call(ul.querySelectorAll("li"), function (li) {
          return li.textContent.trim();
        }).join("\n");
      }
    }
    LAGE = true;
    rita();
  }

  function sparaAllt() {
    if (utkast.visa === false) utkast.andrat = {};
    var ut = {
      banner: utkast.banner || null,
      obs: utkast.obs || null,
      swaps: utkast.swaps.length ? utkast.swaps : null,
      times: Object.keys(utkast.times).length ? utkast.times : null,
      samling: utkast.samling,
      lunch: utkast.lunch,
      slut: utkast.slut,
      ingress: utkast.ingress || null,
      scener: Object.keys(utkast.scener).length ? utkast.scener : null,
      andrat: utkast.andrat,
      visa: utkast.visa !== false,
      sparadAv: jag(),
      sparadNar: IDAG
    };
    var b = document.querySelector(".ad-spara");
    if (b) { b.textContent = "Sparar …"; b.disabled = true; }
    spara(ut).then(function () { bortUtkast(); location.reload(); })
      .catch(function (e) {
        if (b) { b.textContent = "💾 Spara"; b.disabled = false; }
        window.alert("Kunde inte spara: " + (e && e.message || e) + ". Ändringarna ligger kvar här, försök igen.");
      });
  }

  /* ---------- igång ---------- */
  function igang() {
    stil();
    hamta().then(function () {
      tillampa();
      var u = lasUtkast();
      if (u) {
        start(u);
        var bl = document.getElementById("ad-block");
        if (bl) bl.insertBefore(el("div", "ad-utkast", "Dina osparade ändringar är tillbaka. Tryck Spara när du är klar."), bl.firstChild);
      } else {
        rita();
      }
    });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && !LAGE) hamta().then(tillampa);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", igang);
  else igang();
})();
