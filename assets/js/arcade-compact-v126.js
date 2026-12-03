/* v126: keeps game previews crisp in the compact two-up grid by scaling their 360px design box to the card width. */
(function () {
  'use strict';
  var raf = 0;
  function apply() {
    raf = 0;
    var page = document.querySelector('.arcade-page'); if (!page) return;
    var st = page.querySelector('.pcard-stage'); if (!st) return;
    var w = st.clientWidth; if (!w) return;
    var s = Math.max(.3, Math.min(1, w / 360)).toFixed(3);
    if (page.style.getPropertyValue('--pvs') !== s) page.style.setProperty('--pvs', s);
  }
  function queue() { if (!raf) raf = requestAnimationFrame(apply); }
  function boot() {
    var app = document.getElementById('app') || document.body;
    new MutationObserver(queue).observe(app, { childList: true, subtree: true });
    window.addEventListener('resize', queue, { passive: true });
    window.addEventListener('hashchange', queue);
    queue();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
