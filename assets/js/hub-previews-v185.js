/* Golden Snitch Student Hub — animated tool previews (v185) · CORE.
   Every catalogue card gets a compact, decorative, CSS-animated SVG scene.
   - Scenes live in hub-previews-scenes-*.js and register through CL_HUBPREV.add(id, palette, draw).
   - Unknown / newly registered tool ids fall back to a category scene, so a card is never blank.
   - Pure SVG + CSS (transform / opacity / stroke-dashoffset). No timers, no canvas, no filters.
   - mount(root) pauses scenes that are off-screen (IntersectionObserver) and resumes them on return.
   Class names deliberately avoid "card / title / grid / list / panel" because the site has global
   [class*="…"] rules for those words. Everything is prefixed pv- and scoped under .shx-home. */
(function () {
  'use strict';
  var W = 260, H = 92;
  var SCENES = {};

  /* ── category palettes: [accent a, accent b, accent c] ── */
  var PAL = {
    focus:    ['#8b7cf6', '#5b8def', '#c4b5fd'],
    planner:  ['#4f8ef7', '#22d3ee', '#2dd4bf'],
    exam:     ['#ff6b6b', '#ffa24c', '#2ad4c4'],
    revise:   ['#a78bfa', '#60a5fa', '#6ee7b7'],
    progress: ['#34d399', '#10b981', '#22d3ee'],
    notes:    ['#2dd4bf', '#38bdf8', '#c4b5fd'],
    academic: ['#f59e0b', '#38bdf8', '#a78bfa'],
    data:     ['#60a5fa', '#94a3b8', '#a78bfa']
  };

  function esc(x) {
    return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ── tiny SVG builders. Class names are written without the pv- prefix; cl() adds it. ── */
  function cl(c) { return c ? ' class="' + c.split(' ').map(function (x) { return 'pv-' + x; }).join(' ') + '"' : ''; }
  function st(s) { return s ? ' style="' + s + '"' : ''; }
  function R(x, y, w, h, r, c, s) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"' + cl(c) + st(s) + '/>'; }
  function Ci(x, y, r, c, s) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + cl(c) + st(s) + '/>'; }
  function Ln(x1, y1, x2, y2, c, s) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' + cl(c) + st(s) + '/>'; }
  function Pa(d, c, s) { return '<path d="' + d + '"' + cl(c) + st(s) + ((c || '').indexOf('dr') >= 0 ? ' pathLength="1"' : '') + '/>'; }
  function T(x, y, txt, c, fs, s, anchor) { return '<text x="' + x + '" y="' + y + '" font-size="' + (fs || 9) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + cl(c || 'ink tx') + st(s) + '>' + txt + '</text>'; }
  function G(c, s, inner, extra) { return '<g' + cl(c) + st(s) + (extra || '') + '>' + inner + '</g>'; }
  /* animation timing helpers (negative delays → every loop is already "running" on first paint) */
  function S(d, i, step) { var t = i ? -(d - i * step) : 0; return '--d:' + d + 's;--t:' + t + 's'; }
  function PH(n, k, d) { return '--d:' + d + 's;--t:' + (k ? -(d * (n - k) / n) : 0) + 's'; }
  function phase(n, d, items, cls) { /* items: array of inner-svg strings shown one after another */
    return items.map(function (x, k) { return G('on' + n + (k ? '' : ' k0') + (cls ? ' ' + cls : ''), PH(n, k, d), x); }).join('');
  }
  /* 3-D-ish flip: front/back faces swap through scaleX */
  var K = { R: R, Ci: Ci, Ln: Ln, Pa: Pa, T: T, G: G, S: S, PH: PH, phase: phase, esc: esc, W: W, H: H, cl: cl, st: st };

  /* ── registration ── */
  function add(id, pal, draw) { SCENES[id] = { pal: pal, draw: draw }; }
  function palOf(pal, cat) { return Array.isArray(pal) ? pal : (PAL[pal] || PAL[cat] || PAL.academic); }

  /* ── category fallback: ring + bars + the tool's own line icon, so an unknown tool still gets a real preview ── */
  function fallback(cat, id) {
    var HHx = window.CL_HUBHOME, ic = (HHx && (HHx.icons[id] || (HHx.cats[cat] || {}).icon && HHx.icons[HHx.cats[cat].icon])) || '';
    var out = R(34, 10, 192, 72, 10, 'p');
    out += G('fl', S(5, 0, 0), R(52, 26, 40, 40, 11, 'p2') + (ic ? '<svg x="58" y="32" width="28" height="28" viewBox="0 0 24 24" class="pv-ic">' + ic + '</svg>' : Ci(72, 46, 8, 'fa')));
    out += Ln(108, 30, 208, 30, 'sm w2') + Ln(108, 46, 188, 46, 'sm w2') + Ln(108, 62, 198, 62, 'sm w2');
    out += R(108, 28, 56, 4, 2, 'fa up', S(4.6, 0, 0)) + R(108, 44, 38, 4, 2, 'fb rt', S(4.6, 1, .5)) + R(108, 60, 70, 4, 2, 'fc rt', S(4.6, 2, .5));
    out += Ci(206, 62, 6, 'fa pls', S(3, 0, 0));
    return out;
  }

  function scene(id, cat) {
    var sc = SCENES[id], pal, body;
    try {
      if (sc) { pal = palOf(sc.pal, cat); body = sc.draw(K, pal); }
    } catch (e) { sc = null; }
    if (!sc) { pal = palOf(null, cat); body = fallback(cat, id); }
    return { pal: pal, body: body };
  }

  /* html(id, catId) → markup for the preview, placed as the first child of a tool's anchor */
  function html(id, cat) {
    var s = scene(id, cat), p = s.pal;
    return '<span class="shx-prev" data-pv="' + esc(id) + '" style="--a:' + p[0] + ';--b:' + p[1] + ';--c:' + p[2] + '" aria-hidden="true">' +
      '<svg class="hpv" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">' + s.body + '</svg></span>';
  }

  /* mount(root): only scenes near the viewport animate */
  function mount(root) {
    var all = root.querySelectorAll('.shx-prev');
    if (root._pvIO) { try { root._pvIO.disconnect(); } catch (e) {} root._pvIO = null; }
    if (!('IntersectionObserver' in window)) { for (var i = 0; i < all.length; i++) all[i].classList.add('is-live'); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('is-live', e.isIntersecting); });
    }, { rootMargin: '140px 0px 140px 0px', threshold: 0.01 });
    for (var j = 0; j < all.length; j++) io.observe(all[j]);
    root._pvIO = io;
  }

  window.CL_HUBPREV = {
    add: add, html: html, mount: mount, k: K, pal: PAL,
    has: function (id) { return !!SCENES[id]; },
    ids: function () { return Object.keys(SCENES); }
  };
})();
