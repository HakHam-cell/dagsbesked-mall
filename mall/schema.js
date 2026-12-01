/* DEMO – schemasida som räknar med flyttarna mellan dagarna. */
(function () {
  "use strict";
  function el(t, kl, txt) {
    var e = document.createElement(t);
    if (kl) e.className = kl;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  document.addEventListener("DOMContentLoaded", function () {
    var API = window.SAJT_API, rot = document.getElementById("demo");
    var nav = el("nav", "topnav");
    ["34", "35"].forEach(function (n) {
      var a = el("a", "navbtn navbtn-day");
      a.href = "/demo/dag-" + n + "/";
      a.appendChild(el("span", "nb-label", "Dag " + n));
      a.appendChild(el("span", "nb-date", window.DAGAR[n].datumkort));
      nav.appendChild(a);
    });
    var s = el("a", "navbtn navbtn-blue navbtn-current");
    s.href = "/demo/schema/"; s.appendChild(el("span", "nb-label", "Schema"));
    nav.appendChild(s);
    var t = el("a", "navbtn navbtn-neutral");
    t.href = "/"; t.appendChild(el("span", "nb-label", "Till Exempelfilmen"));
    nav.appendChild(t);
    rot.appendChild(nav);

    var dband = el("div", "demoband", "DEMO · räknat med dina flyttar");
    rot.appendChild(dband);

    var h = el("header");
    h.appendChild(el("div", "brand", "EXEMPELFILM AB · SISTA BUSSEN · DAGSBESKED"));
    var rad = el("div", "dayrow");
    rad.appendChild(el("div", "daybig", "SCHEMA"));
    h.appendChild(rad);
    h.appendChild(el("div", "nextline", "Vilka scener som ligger vilken dag just nu"));
    rot.appendChild(h);

    var main = el("main");
    rot.appendChild(main);

    var totSc = 0, totSid = 0, flyttade = 0;
    ["34", "35"].forEach(function (nr) {
      var d = API.dag(nr);
      main.appendChild(el("h2", null, "Dag " + nr + " · " + d.datumkort));
      var tabell = el("div", "schematabell");
      d.scener.forEach(function (sc) {
        var r = el("div", "schemarad");
        r.appendChild(el("span", "stid", sc.tid || "—:—"));
        r.appendChild(el("span", "scen", sc.kod));
        var mitt = el("div", "smitt");
        mitt.appendChild(el("div", "splats", sc.plats));
        mitt.appendChild(el("div", "styp", sc.typ));
        r.appendChild(mitt);
        if (sc.franDag) { r.appendChild(el("span", "chg-badge", "HIT FRÅN DAG " + sc.franDag)); flyttade++; }
        tabell.appendChild(r);
        totSc++;
        var m = /(\d+)\/8/.exec(sc.typ || "");
        if (m) totSid += parseInt(m[1], 10);
      });
      main.appendChild(tabell);
      var sum = el("div", "schemasum",
        d.scener.length + " scener · " + API.sidor(d) + " · samling " + d.samling.tid +
        " · tack för idag " + d.slut.tid);
      main.appendChild(sum);
      var borta = d.borta || {};
      Object.keys(borta).forEach(function (kod) {
        var p = el("div", "flyttadbort");
        p.innerHTML = "Scen <b>" + kod + "</b> är flyttad härifrån till Dag " + borta[kod] +
          ' <a href="/demo/dag-' + borta[kod] + '/">→</a>';
        main.appendChild(p);
      });
    });

    main.appendChild(el("h2", null, "Siffror"));
    var sif = el("div", "schemasum",
      totSc + " scener på de två dagarna · " + totSid + "/8 sidor · " +
      (flyttade === 1 ? "1 scen flyttad" : flyttade + " scener flyttade") + " till en annan dag");
    main.appendChild(sif);
  });
})();
