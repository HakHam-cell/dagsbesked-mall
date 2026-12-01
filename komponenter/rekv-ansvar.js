/* EXEMPELFILMEN – rekvisita med ansvarig och kvittering i tre steg.
   Öppen → Fixad (kvitterad av någon) → Klar (godkänd, överstruken).
   Allt delas direkt med alla inloggade; ingen admin-nyckel behövs.

   Lagring (Firebase Realtime DB, samma bas som sidans övriga delning):
     sharedProps/<ISO>_<pid>   "green" = fixad · "struck" = klar      (samma gren som förut)
     rekvMeta/<ISO>_<pid>      { fixadAv, fixadNar, klarAv, klarNar }  (vem och när)
     hubProps/<hubid>.assignedTo   ansvarig – samma gren som "👤 … fixar detta"
     recurAssign/<recurkey>        ansvarig för återkommande rekvisita

   Filen rör inte sidans egen modul mer än att den tar över klicket på
   rekvisitaraderna (window.gmToggle) och döljer admin-knappen "Stryk över". */
(function () {
  "use strict";

  var DB = "https://DITT-PROJEKT-default-rtdb.europe-west1.firebasedatabase.app";
  var POLL = 20000;

  /* ---------- vilken dag sidan gäller ---------- */
  function sidansDatum() {
    var a = document.querySelector(".navbtn-current[data-navdate]") ||
            document.querySelector(".navbtn-today[data-navdate]");
    return a ? a.getAttribute("data-navdate") : null;
  }
  var ISO = sidansDatum();

  /* ---------- vem jag är (samma namn som chatten använder) ---------- */
  function jagAr() { try { return localStorage.getItem("gm-user") || ""; } catch (e) { return ""; } }
  function sattJag(v) {
    try { v ? localStorage.setItem("gm-user", v) : localStorage.removeItem("gm-user"); } catch (e) {}
  }
  function crew() {
    var c = (window.GM_CHAT_CONFIG && window.GM_CHAT_CONFIG.crew) || [];
    return c.slice().sort(function (a, b) { return a.localeCompare(b, "sv"); });
  }
  function kravNamn() {
    if (jagAr()) return true;
    var v = window.prompt("Vem är du? Namnet sätts på kvitteringen.", "");
    v = (v || "").trim();
    if (!v) return false;
    sattJag(v);
    rita();
    return true;
  }
  function idagKort() {
    var d = new Date();
    return d.getDate() + "/" + (d.getMonth() + 1);
  }

  /* ---------- läsa och skriva ---------- */
  var lage = {};      // pid -> "fixad" | "klar" | null
  var meta = {};      // pid -> { fixadAv, fixadNar, klarAv, klarNar }
  var hub = {};       // hubid -> { assignedTo }
  var recur = {};     // recurkey -> namn

  function hamta() {
    if (!ISO) return Promise.resolve();
    return Promise.all([
      fetch(DB + "/sharedProps.json").then(function (r) { return r.json(); }).catch(function () { return null; }),
      fetch(DB + "/rekvMeta.json").then(function (r) { return r.json(); }).catch(function () { return null; }),
      fetch(DB + "/hubProps.json").then(function (r) { return r.json(); }).catch(function () { return null; }),
      fetch(DB + "/recurAssign.json").then(function (r) { return r.json(); }).catch(function () { return null; })
    ]).then(function (sv) {
      var sp = sv[0] || {};
      lage = {};
      Object.keys(sp).forEach(function (k) {
        if (k.indexOf(ISO + "_") !== 0) return;
        var pid = k.slice(ISO.length + 1), v = sp[k];
        if (v === "struck" || v === true) lage[pid] = "klar";
        else if (v === "green") lage[pid] = "fixad";
      });
      var mm = sv[1] || {};
      meta = {};
      Object.keys(mm).forEach(function (k) {
        if (k.indexOf(ISO + "_") === 0) meta[k.slice(ISO.length + 1)] = mm[k];
      });
      hub = sv[2] || {};
      recur = sv[3] || {};
    });
  }

  function skriv(sokvag, varde) {
    return fetch(DB + "/" + sokvag + ".json", {
      method: varde === null ? "DELETE" : "PUT",
      body: varde === null ? undefined : JSON.stringify(varde)
    }).then(function (r) {
      if (!r.ok) throw new Error("status " + r.status);
    }).catch(function (e) {
      window.alert("Kunde inte spara till alla. Kontrollera internet. " + (e && e.message || e));
      throw e;
    });
  }

  function sattLage(pid, nytt) {
    var varde = nytt === "klar" ? "struck" : (nytt === "fixad" ? "green" : null);
    var m = Object.assign({}, meta[pid] || {});
    if (nytt === "fixad") { m.fixadAv = jagAr(); m.fixadNar = idagKort(); m.klarAv = null; m.klarNar = null; }
    else if (nytt === "klar") { m.klarAv = jagAr(); m.klarNar = idagKort(); }
    else { m = { fixadAv: null, fixadNar: null, klarAv: null, klarNar: null }; }
    lage[pid] = nytt;
    meta[pid] = m;
    rita();
    return Promise.all([
      skriv("sharedProps/" + ISO + "_" + pid, varde),
      skriv("rekvMeta/" + ISO + "_" + pid, m)
    ]).then(hamta).then(rita);
  }

  function sattAnsvarig(li, namn) {
    var hid = li.getAttribute("data-hubid");
    var rk = li.getAttribute("data-recurkey");
    var p;
    if (hid) {
      hub[hid] = Object.assign({}, hub[hid] || {}, { assignedTo: namn || null });
      p = skriv("hubProps/" + hid + "/assignedTo", namn || null);
    } else if (rk) {
      recur[rk] = namn || null;
      p = skriv("recurAssign/" + rk, namn || null);
    } else {
      var pid = li.getAttribute("data-key");
      meta[pid] = Object.assign({}, meta[pid] || {}, { ansvarig: namn || null });
      p = skriv("rekvMeta/" + ISO + "_" + pid, meta[pid]);
    }
    rita();
    return p.then(hamta).then(rita);
  }

  function ansvarigFor(li) {
    var hid = li.getAttribute("data-hubid"), rk = li.getAttribute("data-recurkey");
    var a = hid && hub[hid] ? hub[hid].assignedTo : null;
    if (Array.isArray(a)) a = a.join(", ");
    if (!a && rk && recur[rk]) a = recur[rk];
    if (!a) { var m = meta[li.getAttribute("data-key")]; a = m && m.ansvarig; }
    return a || "";
  }

  /* ---------- utseende ---------- */
  function stil() {
    if (document.getElementById("rekv-ansvar-stil")) return;
    var s = document.createElement("style");
    s.id = "rekv-ansvar-stil";
    s.textContent = [
      ".jagrad{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:10px 0 12px}",
      ".jagrad .l{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:13px;color:var(--grey)}",
      ".jagrad select{flex:1 1 170px;min-width:150px;font-size:16px;padding:10px;border:1.5px solid var(--line);border-radius:10px;background:var(--paper);min-height:44px}",
      ".jagrad .namn{font-weight:800}",
      "li[data-key^='prop-']{position:relative}",
      ".rkrad{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px}",
      ".rkbtn{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:800;letter-spacing:.04em;text-transform:uppercase;font-size:14px;padding:9px 13px;min-height:42px;border-radius:10px;border:1.5px solid var(--ink);background:#fff;color:var(--ink);cursor:pointer}",
      ".rkbtn-godkann{background:#2E9B2E;border-color:#2E9B2E;color:#fff}",
      ".rkbtn-tyst{border-color:var(--line);color:var(--grey)}",
      ".rkbricka{font-size:11px;font-weight:800;letter-spacing:.04em;border-radius:5px;padding:3px 8px;text-transform:uppercase}",
      ".rkbricka-fixad{background:var(--gold);color:var(--ink)}",
      ".rkbricka-klar{background:#2E9B2E;color:#fff}",
      ".rkans{font-size:13px;font-weight:700;color:var(--ink);background:var(--alert);border:1px solid var(--gold);border-radius:6px;padding:1px 7px;margin-left:6px;cursor:pointer;display:inline-block}",
      ".rkans-tom{background:transparent;border:1px dashed var(--line);color:var(--grey);font-weight:600}",
      /* de nya lägena styr färgen, inte de gamla klasserna från sidans modul */
      ".rekvgrupp li.done-local{background:transparent;border-radius:8px}",
      ".rekvgrupp li.done-local::before{background:#fff;border-color:var(--line)}",
      ".rekvgrupp li.rk-fixad{background:#FFFBEF;border-radius:8px}",
      ".rekvgrupp li.rk-fixad::before{background:var(--gold);border-color:var(--gold)}",
      ".rekvgrupp li.rk-fixad b{text-decoration:none;color:var(--ink)}",
      ".rekvgrupp li.rk-fixad .not{text-decoration:none}",
      ".rekvgrupp li.rk-klar{background:#F2F8F2;border-radius:8px}",
      ".rekvgrupp li.rk-klar::before{background:#2E9B2E;border-color:#2E9B2E}",
      ".rekvgrupp li.rk-klar b{text-decoration:line-through;color:var(--grey)}",
      ".rekvgrupp li.rk-klar .not{text-decoration:line-through}",
      ".rksum{font-size:14px;font-weight:700;color:var(--grey);margin:6px 0 14px 2px}",
      ".li-strike{display:none !important}"
    ].join("\n");
    document.head.appendChild(s);
  }

  function jagRad() {
    var h2 = null;
    document.querySelectorAll("h2").forEach(function (x) {
      if (/rekvisita/i.test(x.textContent)) h2 = x;
    });
    if (!h2) return;
    var rad = document.getElementById("rekv-jagrad");
    if (!rad) {
      rad = document.createElement("div");
      rad.id = "rekv-jagrad";
      rad.className = "jagrad";
      h2.parentNode.insertBefore(rad, h2.nextSibling);
    }
    rad.innerHTML = "";
    var namn = jagAr();
    var l = document.createElement("span"); l.className = "l"; l.textContent = "Jag är";
    rad.appendChild(l);
    var sel = document.createElement("select");
    sel.appendChild(new Option(namn ? "— byt namn —" : "välj ditt namn …", ""));
    crew().forEach(function (n) {
      var o = new Option(n, n);
      if (n === namn) o.selected = true;
      sel.appendChild(o);
    });
    sel.appendChild(new Option("Annan …", "__annan"));
    sel.onchange = function () {
      var v = sel.value;
      if (!v) return;
      if (v === "__annan") {
        v = (window.prompt("Skriv ditt namn:", "") || "").trim();
        if (!v) { rita(); return; }
      }
      sattJag(v); rita();
    };
    rad.appendChild(sel);
    if (namn) {
      var n = document.createElement("span"); n.className = "namn"; n.textContent = namn;
      rad.appendChild(n);
    } else {
      var i = document.createElement("span"); i.className = "l"; i.textContent = "behövs för att kvittera";
      rad.appendChild(i);
    }
  }

  function valjAnsvarig(li) {
    var nu = ansvarigFor(li);
    var lista = crew();
    var text = "Vem ansvarar för detta?\n\n" +
      lista.map(function (n, i) { return (i + 1) + ". " + n; }).join("\n") +
      "\n\nSkriv ett nummer, ett namn, eller lämna tomt för att ta bort.";
    var svar = window.prompt(text, nu);
    if (svar === null) return;
    svar = svar.trim();
    if (/^\d+$/.test(svar)) {
      var i = parseInt(svar, 10) - 1;
      svar = lista[i] || "";
    }
    sattAnsvarig(li, svar);
  }

  function rita() {
    stil();
    jagRad();
    var tot = 0, fixade = 0, klara = 0;
    document.querySelectorAll("li[data-key^='prop-']").forEach(function (li) {
      var pid = li.getAttribute("data-key");
      var st = lage[pid] || null;
      var m = meta[pid] || {};
      tot++;
      if (st === "fixad") fixade++;
      if (st === "klar") { klara++; fixade++; }
      li.classList.toggle("rk-fixad", st === "fixad");
      li.classList.toggle("rk-klar", st === "klar");
      li.classList.remove("done", "done-local", "done-shared");

      /* ansvarig – klickbar etikett direkt efter namnet */
      var ans = li.querySelector(".rkans");
      if (!ans) {
        ans = document.createElement("span");
        ans.className = "rkans";
        ans.addEventListener("click", function (ev) {
          ev.stopPropagation(); ev.preventDefault(); valjAnsvarig(li);
        });
        var b = li.querySelector("b");
        if (b && b.nextSibling) li.insertBefore(ans, b.nextSibling); else li.appendChild(ans);
      }
      var namn = ansvarigFor(li);
      ans.textContent = namn ? "Ansvarig: " + namn : "Sätt ansvarig";
      ans.classList.toggle("rkans-tom", !namn);

      /* gamla textraden "👤 … fixar detta" blir dubbelt – dölj den */
      var pa = li.querySelector(".passign");
      if (pa) pa.style.display = "none";

      /* knapprad */
      var rad = li.querySelector(".rkrad");
      if (!rad) {
        rad = document.createElement("div");
        rad.className = "rkrad";
        rad.addEventListener("click", function (ev) { ev.stopPropagation(); });
        li.appendChild(rad);
      }
      rad.innerHTML = "";
      function knapp(txt, kl, fn) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "rkbtn" + (kl ? " " + kl : ""); b.textContent = txt;
        b.addEventListener("click", function (ev) {
          ev.stopPropagation(); ev.preventDefault(); fn();
        });
        rad.appendChild(b);
      }
      function bricka(txt, kl) {
        var s = document.createElement("span");
        s.className = "rkbricka " + kl; s.textContent = txt;
        rad.appendChild(s);
      }
      if (st === "klar") {
        bricka("Klar" + (m.klarAv ? " · godkänd av " + m.klarAv : ""), "rkbricka-klar");
        knapp("Ångra", "rkbtn-tyst", function () { sattLage(pid, "fixad"); });
      } else if (st === "fixad") {
        bricka("Fixad" + (m.fixadAv ? " av " + m.fixadAv : "") + (m.fixadNar ? " · " + m.fixadNar : ""), "rkbricka-fixad");
        knapp("Godkänn", "rkbtn-godkann", function () { if (kravNamn()) sattLage(pid, "klar"); });
        knapp("Ångra", "rkbtn-tyst", function () { sattLage(pid, null); });
      } else {
        knapp("✓ Fixad", "", function () { if (kravNamn()) sattLage(pid, "fixad"); });
      }
    });

    /* summering sist i rekvisitadelen */
    if (tot) {
      var sum = document.getElementById("rekv-sum");
      if (!sum) {
        var sista = null;
        document.querySelectorAll(".rekvgrupp").forEach(function (g) { sista = g; });
        if (sista) {
          sum = document.createElement("div");
          sum.id = "rekv-sum"; sum.className = "rksum";
          sista.parentNode.insertBefore(sum, sista.nextSibling);
        }
      }
      if (sum) {
        sum.textContent = klara + " av " + tot + " klara" +
          (fixade - klara ? " · " + (fixade - klara) + " väntar på godkännande" : "");
      }
    }
  }

  /* ---------- ta över klicket från den gamla koden ---------- */
  function taOver() {
    window.gmToggle = function (el) {
      if (!el) return;
      var pid = el.getAttribute("data-key");
      var st = lage[pid] || null;
      if (st === null) { if (kravNamn()) sattLage(pid, "fixad"); }
      else if (st === "fixad") { if (kravNamn()) sattLage(pid, "klar"); }
      else { sattLage(pid, "fixad"); }
    };
  }

  function start() {
    if (!ISO || !document.querySelector("li[data-key^='prop-']")) return;
    stil();
    hamta().then(rita);
    taOver();
    setTimeout(taOver, 1500);   // sidans egen modul laddas senare – ta över igen
    setInterval(function () { hamta().then(rita); }, POLL);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) hamta().then(rita);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
