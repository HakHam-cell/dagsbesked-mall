/* EXEMPELFILMEN – hoppa till en scen. Scrollar till scenkortet, öppnar det och
   placerar det HÖGST UPP (under de fasta topplisterna). Öppnar INTE chatten.
   Funkar på dagsbesked (.scard[data-key="scene-KOD"]) och scen-för-scen (.scen).
   Exponerar window.gmSceneJump(kod) så inkorgen kan hoppa även på samma sida. */
(function () {
  function findCard(code) {
    var el = document.querySelector('.scard[data-key="scene-' + code + '"]');
    if (el) return el;
    var cards = document.querySelectorAll('.scard');
    for (var i = 0; i < cards.length; i++) {
      var s = cards[i].querySelector('.scen');
      if (s && s.textContent.trim() === code) return cards[i];
    }
    return null;
  }
  function topOffset() {
    var off = 0;
    var tn = document.querySelector('nav.topnav'); if (tn) off += tn.offsetHeight;
    var hd = document.querySelector('header');
    if (hd) { var pos = getComputedStyle(hd).position; if (pos === 'sticky' || pos === 'fixed') off += hd.offsetHeight; }
    return off;
  }
  function jump(code) {
    var card = findCard(code);
    if (!card) return false;
    try { card.open = true; } catch (e) {}
    setTimeout(function () {
      var y = card.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - topOffset() - 8;
      window.scrollTo(0, Math.max(0, y));
      card.style.transition = 'box-shadow .2s';
      card.style.boxShadow = '0 0 0 3px #0e7c66';
      setTimeout(function () { card.style.boxShadow = ''; }, 2200);
    }, 80);
    return true;
  }
  window.gmSceneJump = jump;
  function fromHash() {
    var m = (location.hash || '').match(/^#(chat|scen)-(.+)$/);
    if (m) jump(decodeURIComponent(m[2]));
  }
  window.addEventListener('hashchange', fromHash);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fromHash);
  else fromHash();
})();
