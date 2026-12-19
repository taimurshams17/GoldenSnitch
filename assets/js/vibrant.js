/* Golden Snitch - vibrant.js (v17)
   1) Student-friendly blurry background layer (science / study icons) - used by Light (strong) and Dark (subtle)
   2) Colourful footer decoration
   3) Creator photo guard (About page): photo always shows, even on slow loads / cache issues
   Pure decoration: no existing behaviour is changed. */
(function () {
  'use strict';
  var doc = document;
  var S = 'viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    atom: '<ellipse cx="32" cy="32" rx="26" ry="10"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="3.2" fill="currentColor"/>',
    flask: '<path d="M26 8h12M28 8v16L12 52a4 4 0 0 0 3.5 6h33a4 4 0 0 0 3.5-6L36 24V8"/><path d="M19 42h26"/>',
    book: '<path d="M8 12c8-3 16-3 24 2v38c-8-5-16-5-24-2z"/><path d="M56 12c-8-3-16-3-24 2v38c8-5 16-5 24-2z"/>',
    pencil: '<path d="m10 54 4-14L42 12a5 5 0 0 1 7 0l3 3a5 5 0 0 1 0 7L24 50z"/><path d="m38 16 10 10"/>',
    gear: '<circle cx="32" cy="32" r="9"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13.6 13.6l5.7 5.7M44.7 44.7l5.7 5.7M13.6 50.4l5.7-5.7M44.7 19.3l5.7-5.7"/>',
    calc: '<rect x="12" y="6" width="40" height="52" rx="6"/><rect x="18" y="12" width="28" height="12" rx="2"/><path d="M20 34h4M30 34h4M40 34h4M20 42h4M30 42h4M40 42h4M20 50h4M30 50h4M40 50h4"/>',
    magnet: '<path d="M14 8v26a18 18 0 0 0 36 0V8H38v26a6 6 0 0 1-12 0V8z"/><path d="M14 18h12M38 18h12"/>',
    prism: '<path d="M32 8 8 54h48z"/><path d="M4 36l22-6M38 30l22-10M38 34l22 4"/>',
    dna: '<path d="M18 6c0 14 28 14 28 26S18 46 18 58M46 6c0 14-28 14-28 26s28 14 28 26"/><path d="M22 14h20M20 32h24M22 50h20"/>',
    ruler: '<rect x="4" y="22" width="56" height="20" rx="3" transform="rotate(-30 32 32)"/><path d="m18 40 3-2M26 35l3-2M34 30l3-2M42 25l3-2"/>',
    cap: '<path d="M32 12 4 26l28 14 28-14z"/><path d="M14 33v12c8 8 28 8 36 0V33"/><path d="M60 26v16"/>',
    bulb: '<path d="M22 44c0-4-8-8-8-18a18 18 0 0 1 36 0c0 10-8 14-8 18z"/><path d="M24 52h16M27 58h10"/>',
    beaker: '<path d="M18 8h28M22 8v40a6 6 0 0 0 6 6h8a6 6 0 0 0 6-6V8"/><path d="M22 30h20"/>',
    pi: '<path d="M10 18h44M22 18v32M42 18v26c0 5 3 8 8 6"/>',
    globe: '<circle cx="32" cy="32" r="24"/><path d="M8 32h48M32 8c-12 12-12 36 0 48M32 8c12 12 12 36 0 48"/>',
    clip: '<rect x="14" y="10" width="36" height="48" rx="5"/><rect x="24" y="4" width="16" height="10" rx="3"/><path d="M22 28h20M22 38h20M22 48h12"/>'
  };
  function ico(n) { return '<svg ' + S + ' aria-hidden="true" focusable="false">' + ICONS[n] + '</svg>'; }

  /* ---- Midnight-observatory background (dark theme) ----
     6 fine-line engravings + 2 orbital compositions + 1 constellation + a few stars, all static SVG.
     Light / Purple hide #clDecor entirely (existing rules), so this only ever renders in the dark-gold theme. */
  var E = 'viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
  var ENGRAVINGS = {
    atom: '<ellipse cx="32" cy="32" rx="27" ry="9.5"/><ellipse cx="32" cy="32" rx="27" ry="9.5" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="27" ry="9.5" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="2.6" fill="currentColor"/><circle cx="59" cy="32" r="1.7" fill="currentColor"/><circle cx="18.5" cy="8.6" r="1.7" fill="currentColor"/><circle cx="18.5" cy="55.4" r="1.7" fill="currentColor"/>',
    scope: '<path d="M8 36 40 16l6 10-32 20z"/><path d="M36 18.6l6 10M8 36l-4 2.6 3 4.4 7 3"/><path d="M27 37v5M27 42 17 60M27 42l10 18M27 42v18"/><circle cx="55" cy="9" r="1.1" fill="currentColor"/><circle cx="58" cy="19" r=".9" fill="currentColor"/><path d="M49 4v6M46 7h6"/>',
    compass: '<circle cx="32" cy="7" r="3"/><path d="M32 10v7"/><circle cx="32" cy="20" r="2.4"/><path d="M31 22 16 56M33 22l15 34M16 56l-1 4M48 56l1 4M23 40q9 4 18 0"/><path d="M8 50A38 38 0 0 0 56 50" stroke-dasharray="1.6 3.4"/>',
    book: '<path d="M6 15c10-4 20-3 26 2v35c-6-5-16-6-26-2z"/><path d="M58 15c-10-4-20-3-26 2v35c6-5 16-6 26-2z"/><path d="M12 24c5-1.6 10-1 15 1.6M12 31c5-1.6 10-1 15 1.6M12 38c5-1.6 10-1 15 1.6M52 24c-5-1.6-10-1-15 1.6M52 31c-5-1.6-10-1-15 1.6"/><path d="M32 2v7M28.5 5.5h7"/>',
    flask: '<path d="M26 8h12M28 8v14L12 52a4 4 0 0 0 3.6 6h32.8a4 4 0 0 0 3.6-6L36 22V8"/><path d="M17 43q5-3 10 0t10 0 10 0"/><circle cx="30" cy="35" r="1.5"/><circle cx="37" cy="30" r="1"/><circle cx="33" cy="27" r=".8"/>',
    prism: '<path d="M32 9 9 52h46z"/><path d="M32 22 21 43h22z" opacity=".7"/><path d="M2 36l22-5M40 31l21-9M41 36l20 2M40 41l19 11"/><circle cx="24" cy="31" r="1.1" fill="currentColor"/>',
    cap: '<path d="M32 12 4 26l28 14 28-14z"/><path d="M14 33v12c8 8 28 8 36 0V33"/><path d="M60 26v17"/><circle cx="60" cy="46" r="1.6" fill="currentColor"/><path d="M32 4v5M29.5 6.5h5"/>',
    pi: '<path d="M10 19h44M22 19v29M42 19v23c0 5 3 8 8 7"/><circle cx="46" cy="57" r=".9" fill="currentColor"/><circle cx="51" cy="57" r=".9" fill="currentColor"/><circle cx="56" cy="57" r=".9" fill="currentColor"/>'
  };
  function eg(name, cls) {
    return '<span class="gs-eg gs-eg-' + cls + '"><svg ' + E + '>' + ENGRAVINGS[name] + '</svg></span>';
  }
  var ORBIT_A = '<svg class="gs-orb gs-orb-a" viewBox="0 0 600 600" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true" focusable="false">' +
    '<circle cx="300" cy="300" r="290"/><circle cx="300" cy="300" r="260"/><circle cx="300" cy="300" r="190"/><circle cx="300" cy="300" r="120"/>' +
    '<circle cx="300" cy="300" r="278" stroke-width="3" stroke-dasharray="1 14.5" opacity=".7"/><circle cx="300" cy="300" r="225" stroke-dasharray="2 8" opacity=".6"/>' +
    '<ellipse cx="300" cy="300" rx="280" ry="88" transform="rotate(-28 300 300)" opacity=".7"/>' +
    '<path d="M420 300 360 404H240L180 300l60-104h120z" opacity=".55"/><path d="M300 300 445 178M300 300 196 360" opacity=".4"/>' +
    '<circle cx="445" cy="178" r="4.5" fill="currentColor"/><circle cx="544" cy="389" r="7"/><circle cx="544" cy="389" r="2" fill="currentColor"/><circle cx="196" cy="360" r="2.6" fill="currentColor"/>' +
    '</svg>';
  var ORBIT_B = '<svg class="gs-orb gs-orb-b" viewBox="0 0 520 520" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true" focusable="false">' +
    '<circle cx="260" cy="260" r="250"/><circle cx="260" cy="260" r="238" stroke-width="5" stroke-dasharray="1.4 40.6" opacity=".7"/><circle cx="260" cy="260" r="170" stroke-dasharray="1.5 7" opacity=".7"/><circle cx="260" cy="260" r="105"/>' +
    '<ellipse cx="260" cy="260" rx="250" ry="72" transform="rotate(35 260 260)" opacity=".7"/>' +
    '<circle cx="383" cy="158" r="3.4" fill="currentColor"/><circle cx="118" cy="372" r="6"/><circle cx="118" cy="372" r="1.8" fill="currentColor"/>' +
    '</svg>';
  var CONST = '<svg class="gs-const" viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round" aria-hidden="true" focusable="false">' +
    '<path d="M10 84 38 52l32 14 28-38 28 18 22-32M126 46l-8 46" opacity=".6"/>' +
    '<circle cx="10" cy="84" r="1.8" fill="currentColor"/><circle cx="38" cy="52" r="2" fill="currentColor"/><circle cx="70" cy="66" r="1.6" fill="currentColor"/>' +
    '<circle cx="98" cy="28" r="2.6" fill="currentColor"/><circle cx="98" cy="28" r="6" opacity=".6"/><circle cx="126" cy="46" r="1.8" fill="currentColor"/>' +
    '<circle cx="148" cy="14" r="1.6" fill="currentColor"/><circle cx="118" cy="92" r="2" fill="currentColor"/></svg>';

  var ORBIT_C = '<svg class="gs-orb gs-orb-c" viewBox="0 0 400 400" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true" focusable="false">' +
    '<circle cx="200" cy="200" r="190"/><circle cx="200" cy="200" r="140" stroke-dasharray="2 8" opacity=".7"/><circle cx="200" cy="200" r="90"/>' +
    '<path d="M200 60 321 270H79z" opacity=".65"/><path d="M200 200V60" stroke-dasharray="2 6" opacity=".6"/>' +
    '<circle cx="321" cy="270" r="4" fill="currentColor"/><circle cx="79" cy="270" r="2.4" fill="currentColor"/><circle cx="200" cy="60" r="2.4" fill="currentColor"/></svg>';
  var CONSTRUCT = '<svg class="gs-construct" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round" aria-hidden="true" focusable="false">' +
    '<circle cx="60" cy="60" r="52"/><path d="M23 23h74v74H23z" opacity=".7"/><path d="M23 23 97 97M97 23 23 97" opacity=".4"/><circle cx="60" cy="60" r="30" stroke-dasharray="2 5" opacity=".7"/>' +
    '<circle cx="60" cy="60" r="1.8" fill="currentColor"/><circle cx="97" cy="23" r="2" fill="currentColor"/></svg>';
  function spark(c) { return '<svg class="gs-spark gs-spark-' + c + '" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 0v12M0 6h12" /><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" opacity=".35"/></svg>'; }

  function buildDecor() {
    if (doc.getElementById('clDecor')) return;
    var d = doc.createElement('div'); d.id = 'clDecor'; d.className = 'cl-decor gs-bg'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<i class="gs-glow"></i><i class="gs-stars"></i>' + ORBIT_A + ORBIT_B + ORBIT_C + CONST + CONSTRUCT + spark('a') + spark('b') + spark('c') +
      eg('atom', 'atom') + eg('scope', 'scope') + eg('compass', 'compass') + eg('book', 'book') + eg('flask', 'flask') + eg('pi', 'pi') + eg('prism', 'prism') + eg('cap', 'cap');
    doc.body.insertBefore(d, doc.body.firstChild);
  }

  function buildFooterDecor() {
    /* v189: the footer owns its own decoration (aurora, sparks) in footer-v189.css; the old icon scatter + rainbow bar are retired. */
    var f = doc.querySelector('footer.site-footer');
    if (!f) return;
    var old = f.querySelectorAll('.pf-deco,.pf-rainbow'); for (var k = 0; k < old.length; k++) old[k].remove();
    return;
    var names = ['atom', 'flask', 'book', 'bulb', 'gear', 'cap', 'pencil', 'calc', 'dna', 'globe', 'prism', 'magnet', 'ruler', 'pi', 'clip', 'beaker'];
    var cols = ['#7dd3fc', '#fda4af', '#fde68a', '#86efac', '#c4b5fd', '#fdba74', '#67e8f9', '#f9a8d4'];
    var x = '<div class="pf-deco" aria-hidden="true">';
    names.forEach(function (n, i) {
      x += '<span style="left:' + (3 + (i % 8) * 13.2) + '%;top:' + (i < 8 ? 9 : 61) + '%;--sz:' + (28 + (i % 3) * 11) + 'px;--c:' + cols[i % cols.length] + ';--de:-' + (i * 1.2) + 's;--rot:' + (i % 2 ? 12 : -12) + 'deg">' + ico(n) + '</span>';
    });
    x += '</div><div class="pf-rainbow" aria-hidden="true"></div>';
    f.insertAdjacentHTML('afterbegin', x);
  }

  /* ---- creator photos: never leave the About-page portraits blank ---- */
  function guardCreators() {
    var P = window.CL_CREATOR_PHOTOS || {};
    var imgs = doc.querySelectorAll('#app .creator-avatar-ring img');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        var ring = img.parentNode;
        if (!ring || ring.__clg) return; ring.__clg = 1;
        var key = /moshiur/i.test(img.src + ' ' + (img.alt || '')) ? 'moshiur' : (/taimur/i.test(img.src + ' ' + (img.alt || '')) ? 'taimur' : '');
        var data = key && P[key];
        if (data) { img.src = data; ring.style.setProperty('--photo', 'url("' + data + '")'); }
        else { var src = img.currentSrc || img.src; if (src) ring.style.setProperty('--photo', 'url("' + src + '")'); }
        ring.classList.add('image-loaded'); ring.classList.remove('image-missing');
        img.style.cssText += ';opacity:1;visibility:visible;display:block';
      })(imgs[i]);
    }
  }

  /* pause infinite CSS animations of sections that are off-screen (big CPU/GPU saver) */
  var io = null;
  function watchSections() {
    if (!('IntersectionObserver' in window)) return;
    if (!io) io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('cl-off', !e.isIntersecting); });
    }, { rootMargin: '260px 0px', threshold: 0 });
    var t = doc.querySelectorAll('#app section, #app .hero, #app article.card, footer.site-footer, .footer-formula-motion');
    for (var i = 0; i < t.length; i++) { if (!t[i].__clw) { t[i].__clw = 1; io.observe(t[i]); } }
  }

  function init() {
    watchSections();
    buildDecor(); buildFooterDecor(); guardCreators();
    var app = doc.getElementById('app');
    if (app && window.MutationObserver) {
      var wt = 0; new MutationObserver(function () { if (app.querySelector('.creator-avatar-ring')) guardCreators(); clearTimeout(wt); wt = setTimeout(watchSections, 150); }).observe(app, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', function () { setTimeout(guardCreators, 120); });
    doc.addEventListener('visibilitychange', function () { doc.documentElement.classList.toggle('cl-hidden', doc.hidden); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
