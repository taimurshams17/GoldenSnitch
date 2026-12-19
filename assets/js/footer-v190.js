/* Golden Snitch footer v190 — gentle entrance reveal. No dependencies.
   Progressive enhancement: without JS (or without IntersectionObserver) the footer is simply visible. */
(function () {
  'use strict';
  var f = document.querySelector('footer.site-footer.pf');
  if (!f) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  f.classList.add('pf-ready');
  var io = new IntersectionObserver(function (es) {
    if (es.some(function (e) { return e.isIntersecting; })) { f.classList.add('pf-in'); io.disconnect(); }
  }, { threshold: 0.08 });
  io.observe(f);
  /* safety net: never leave the footer hidden */
  setTimeout(function () { f.classList.add('pf-in'); }, 5000);
})();
