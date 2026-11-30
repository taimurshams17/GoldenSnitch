/* GOLDEN SNITCH — Homepage (everything BELOW the hero).
 * Renders: onboarding path · interactive feature tour · feature grid · utility links · Student Hub showcase (hs9) ·
 * daily inspiration + ayah/hadith. Retired homepage sections are not rendered.
 * The hero is rendered by app.js (secHero) and is not touched here.
 * Pure CSS/SVG animation; no libraries. Animations only run while on-screen, tab visible and
 * motion allowed. Every route used here exists in the site (Labs, Graph Lab, Game Room, Library,
 * Shortcut Tricks, Progress …). */
(function () {
  'use strict';
  var U = window.GS_HOME_CONFIG || {};
  var CFG = {
    useNewHomepage: U.useNewHomepage !== false,
    autoplay: +U.showcaseAutoplayMs > 1500 ? +U.showcaseAutoplayMs : 6500,
    nw: Object.assign({ onboarding: true, showcase: true, featureGrid: true, utilityLinks: true, dailySpark: true, hubShowcase: true }, U['new'] || {})
  };
  var X = null; // render context supplied by app.js

  function E(s) { return X && X.E ? X.E(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bn(n) { return X && X.bnDigits ? X.bnDigits(n) : String(n); }

  /* one accent per feature (muted, consistent saturation) */
  var AC = { sim: '#4FD1B5', graph: '#6FB1F7', game: '#F58F6F', hub: '#B197FA', short: '#F4C152', prog: '#97D96B' };

  /* ---------- icons (24px stroke set) ---------- */
  var IC = {
    flask: '<path d="M9.5 3.5h5M10.5 3.5v5.8L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3l-5.3-8.7V3.5"/><path d="M8 14.5h8"/>',
    bars: '<path d="M5 20V12M10 20V6M15 20v-5M20 20V9"/>',
    pad: '<path d="M7 8h10a4 4 0 0 1 4 4.3l-.5 3.4a2.4 2.4 0 0 1-4.2 1.2L15 15.5H9L7.7 17a2.4 2.4 0 0 1-4.2-1.2L3 12.3A4 4 0 0 1 7 8Z"/><path d="M8 10.8v2.4M6.8 12h2.4M15.5 11.2h.01M17.5 13h.01"/>',
    graph: '<path d="M4 4v16h16"/><path d="M7.5 15l3.5-4 3 2.5 4.5-6"/>',
    hub: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11.3v4.4c0 1.3 2.5 2.8 5.5 2.8s5.5-1.5 5.5-2.8v-4.4"/>',
    calc: '<rect x="5" y="2.8" width="14" height="18.4" rx="2.2"/><path d="M8 6.5h8M8.3 11h.1M12 11h.1M15.7 11h.1M8.3 15h.1M12 15h.1M15.7 15h.1M8.3 18.5h.1M12 18.5h.1"/>',
    mark: '<path d="M7 4h10v16l-5-3.5L7 20z"/>',
    shelf: '<path d="M5 4v16M10 4v16M15 5l3.5 15"/><path d="M3 20h18"/>',
    bolt: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
    medal: '<circle cx="12" cy="15" r="5"/><path d="M8.5 10 6.5 3h4l1.5 3 1.5-3h4l-2 7"/>',
    pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
    crown: '<path d="M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5-1.5 9.5h-14z"/>',
    arrow: '<path d="M7 17 17 7M9 7h8v8"/>'
  };
  function ico(n, c) { return '<svg class="' + (c || 'hx-i') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (IC[n] || '') + '</svg>'; }

  /* ---------- live data (all optional, every read guarded) ---------- */
  function safe(fn, d) { try { var v = fn(); return v == null ? d : v; } catch (e) { return d; } }
  function stats() {
    var labs = safe(function () { return X.LABS.filter(function (x) { return x.on !== false && x.on !== '0'; }); }, []);
    var games = safe(function () { return X.gaCount('games'); }, 0), quiz = safe(function () { return X.gaCount('quiz'); }, 0);
    var graphs = safe(function () { return window.CL_GRAPHS && window.CL_GRAPHS.list ? window.CL_GRAPHS.list.length : 0; }, 0);
    var tools = safe(function () { return window.CL_HUB_TOOL_COUNT ? window.CL_HUB_TOOL_COUNT() : 0; }, 0);
    var g = safe(function () { return X.GS(); }, { xp: 0 });
    var lv = safe(function () { return X.lvl(g.xp || 0); }, { n: 1 });
    return { labs: safe(function () { return X.labCount(); }, labs.length), firstLab: (labs.filter(function (x) { return x.id === 'hsc-phy-projectile'; })[0] || labs[0] || {}).id, games: games, quiz: quiz, graphs: graphs, tools: tools, xp: g.xp || 0, level: lv.n, streak: g.streak || 0 };
  }
  function cnt(n, unit) { return n > 0 ? bn(n) + unit : ''; }

  function head(eyebrow, title, sub, id) {
    return '<div class="hx-head hx-rise"><span class="hx-eye"><i></i>' + E(eyebrow) + '</span><h2 class="hx-h"' + (id ? ' id="' + id + '"' : '') + '>' + title + '</h2>' + (sub ? '<p class="hx-lead">' + E(sub) + '</p>' : '') + '</div>';
  }

  /* ---------- PART 1 · onboarding (real routes only) ---------- */
  function onboarding(s) {
    var st = [
      ['flask', 'sim', 'ল্যাবে ঢুকুন', 'পদার্থ, রসায়ন বা উচ্চতর গণিত বেছে অধ্যায় অনুযায়ী সিমুলেশন খুলুন।', '#/lab'],
      ['graph', 'graph', 'গ্রাফে দেখুন', 'চলক বদলালে গ্রাফ কীভাবে বদলায়, চোখের সামনে দেখুন।', '#/graphs'],
      ['pad', 'game', 'খেলে যাচাই করুন', 'গেম ও কুইজে শেখা কনসেপ্ট ঝালিয়ে নিন।', '#/play'],
      ['hub', 'hub', 'লাইব্রেরিতে গুছিয়ে নিন', 'স্টাডি প্ল্যানার, ফোকাস টাইমার ও এক্সাম সেন্টার।', '#/hub'],
      ['bars', 'prog', 'অগ্রগতি দেখুন', 'XP, ব্যাজ ও গত ৭ দিনের শেখা এক জায়গায়।', '#/progress']
    ];
    var nums = [[s.labs, 'সিমুলেশন'], [s.graphs, 'ইন্টারঅ্যাক্টিভ গ্রাফ'], [s.games + s.quiz, 'গেম ও কুইজ'], [s.tools, 'লাইব্রেরি টুল']].filter(function (n) { return n[0] > 0; });
    var sparks = '';
    for (var i = 0; i < 9; i++) sparks += '<i class="hx-sp" style="--x:' + ((i * 37 + 8) % 96) + '%;--y:' + ((i * 53 + 12) % 88) + '%;--d:' + (i * .7).toFixed(1) + 's"></i>';
    return '<section class="hx-sec hx-onb" aria-labelledby="hxOnbT"><div class="w">' +
      '<div class="hx-onb-panel hx-glass hx-rise"><div class="hx-sparks" aria-hidden="true">' + sparks + '</div>' +
      '<div class="hx-head hx-head-l"><span class="hx-eye"><i></i>NEW HERE? START HERE</span><h2 class="hx-h" id="hxOnbT">নতুন এখানে? শুরু করুন এখান থেকে</h2><p class="hx-lead">পাঁচটি ধাপে পুরো Golden Snitch ঘুরে নিন—যেকোনো ধাপে ক্লিক করে সরাসরি সেখানে যান।</p></div>' +
      '<ol class="hx-steps" data-hx-live>' + st.map(function (x, i) {
        return '<li class="hx-step" style="--i:' + i + ';--fc:' + AC[x[1]] + '"><a href="' + x[4] + '"><span class="hx-no" aria-hidden="true">' + bn('0' + (i + 1)) + '</span><span class="hx-node">' + ico(x[0]) + '</span><b>' + E(x[2]) + '</b><span class="hx-sd">' + E(x[3]) + '</span><span class="hx-go">খুলুন ' + ico('arrow', 'hx-i hx-go-i') + '</span></a></li>';
      }).join('') + '</ol>' +
      (nums.length ? '<div class="hx-stats" aria-label="Golden Snitch এক নজরে">' + nums.map(function (n) { return '<div class="hx-stat"><b data-n="' + n[0] + '">' + bn(n[0]) + '</b><span>' + E(n[1]) + '</span></div>'; }).join('') + '</div>' : '') +
      '</div></div></section>';
  }

  /* ---------- scenes (SVG; base state = fully resolved so reduced-motion looks complete) ---------- */
  var SC = {};
  SC.sim = function () {
    var p = 'M70 240 Q210 10 350 240';
    return '<svg viewBox="0 0 480 300" class="hx-svg" preserveAspectRatio="xMidYMid meet" focusable="false">' +
      '<rect class="hs-sf" x="30" y="20" width="420" height="262" rx="20"/>' +
      '<path class="hs-grid" d="M60 60H440M60 110H440M60 160H440M60 210H440M110 40V250M190 40V250M270 40V250M350 40V250M430 40V250" fill="none"/>' +
      '<path class="ac-s" d="M50 250H440" fill="none" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path class="trail ac-s" pathLength="1" d="' + p + '" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 0"/>' +
      '<path class="faint" d="' + p + '" fill="none" stroke-width="1.6" stroke-dasharray="3 7" stroke-linecap="round"/>' +
      '<g transform="translate(350 250)"><path class="hi-s" d="M0 0V-34" stroke-width="2.4" stroke-linecap="round"/><path class="hi-f" d="M0 -34 22 -27 0 -20z"/></g>' +
      '<circle class="ball" r="10" cx="0" cy="0"><animateMotion dur="3.4s" repeatCount="indefinite" path="' + p + '"/></circle>' +
      '<g transform="translate(250 34)"><rect class="sf2 bd" width="188" height="64" rx="14"/><text class="tx2" x="16" y="26" font-size="15">v₀ = 24 m/s</text><rect class="trk" x="16" y="42" width="156" height="6" rx="3"/><circle class="kn hi-f" cx="16" cy="45" r="9"/></g>' +
      '<text class="tx2" x="56" y="62" font-size="15">প্রক্ষেপণ গতি</text>' +
      '</svg>';
  };
  SC.graph = function () {
    var pts = [], pts2 = [], i, x, y;
    for (i = 0; i <= 60; i++) { x = 70 + i * 6.2; y = 150 - Math.sin(i / 60 * Math.PI * 3) * 78; pts.push((i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)); }
    for (i = 0; i <= 60; i++) { x = 70 + i * 6.2; y = 150 - Math.cos(i / 60 * Math.PI * 3) * 44; pts2.push((i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)); }
    var d = pts.join(' ');
    return '<svg viewBox="0 0 480 300" class="hx-svg" preserveAspectRatio="xMidYMid meet" focusable="false">' +
      '<rect class="hs-sf" x="30" y="20" width="420" height="262" rx="20"/>' +
      '<path class="hs-grid" d="M70 50H442M70 100H442M70 200H442M70 250H442M132 40V256M256 40V256M380 40V256" fill="none"/>' +
      '<path class="ax" d="M70 36V258M62 150H446" fill="none" stroke-width="2" stroke-linecap="round"/>' +
      '<path class="faint" d="' + pts2.join(' ') + '" fill="none" stroke-width="2" stroke-dasharray="4 6"/>' +
      '<path class="trail ac-s" pathLength="1" d="' + d + '" fill="none" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 0"/>' +
      '<circle class="ball" r="8" cx="0" cy="0"><animateMotion dur="3.8s" repeatCount="indefinite" path="' + d + '"/></circle>' +
      '<g transform="translate(300 38)"><rect class="sf2 bd" width="132" height="34" rx="17"/><circle class="ac-f" cx="20" cy="17" r="5"/><text class="tx2 mth" x="34" y="23" font-size="16">y = sin x</text></g>' +
      '</svg>';
  };
  SC.game = function () {
    /* v144: arcade scene - memory-pattern board, XP bar, stars, gamepad, floating +XP */
    var tiles = '', lit = '', r, c, i, ord = [0, 4, 8, 5, 2], X = 64, Y = 88, S = 52, G = 61;
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) tiles += '<rect class="sf2 bd" x="' + (X + c * G) + '" y="' + (Y + r * G) + '" width="' + S + '" height="' + S + '" rx="13"/>';
    var path = '';
    for (i = 0; i < ord.length; i++) {
      var rr = Math.floor(ord[i] / 3), cc = ord[i] % 3, cx = X + cc * G + S / 2, cy = Y + rr * G + S / 2;
      path += (i ? 'L' : 'M') + cx + ' ' + cy;
      lit += '<g transform="translate(' + (X + cc * G) + ' ' + (Y + rr * G) + ')"><rect class="hg-lit ac-f" style="--d:' + (i * .85).toFixed(2) + 's" width="' + S + '" height="' + S + '" rx="13"/></g>';
    }
    function star(x, d) { return '<g transform="translate(' + x + ' 49) scale(.78)"><g class="hg-star" style="--d:' + d + 's"><path class="hi-f" d="M0-15 4.4-5 15-4 7 3.5 9.3 14 0 8.5-9.3 14-7 3.5-15-4-4.4-5z"/></g></g>'; }
    function xp(x, y, t, d) { return '<text class="hg-xp-t ac-f" style="--d:' + d + 's" x="' + x + '" y="' + y + '" font-size="15" font-weight="700" text-anchor="middle">' + t + '</text>'; }
    function sp(x, y, d) { return '<path class="hg-sp hi-f" style="--d:' + d + 's" transform="translate(' + x + ' ' + y + ')" d="M0-6 1.6-1.6 6 0 1.6 1.6 0 6-1.6 1.6-6 0-1.6-1.6z"/>'; }
    return '<svg viewBox="0 0 480 300" class="hx-svg" preserveAspectRatio="xMidYMid meet" focusable="false">' +
      '<rect class="hs-sf" x="30" y="20" width="420" height="262" rx="20"/>' +
      /* HUD: level pill + XP bar + stars */
      '<g transform="translate(54 36)"><rect class="ac-f" width="56" height="26" rx="13" opacity=".92"/><text class="dk-f" x="28" y="18" font-size="13" text-anchor="middle" font-weight="700">LV 7</text></g>' +
      '<rect class="sf2 bd" x="122" y="43" width="150" height="12" rx="6"/>' +
      '<rect class="hg-xp ac-f" x="122" y="43" width="150" height="12" rx="6"/>' +
      '<text class="tx2" x="282" y="53" font-size="12" font-weight="700">XP</text>' +
      star(376, 1.2) + star(404, 2.6) + star(432, 4) +
      /* memory board */
      tiles + lit +
      '<path class="hg-path ac-s" pathLength="1" d="' + path + '" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1" opacity=".9"/>' +
      /* gamepad */
      '<circle class="hg-ring ac-s" cx="340" cy="172" r="64" fill="none" stroke-width="1.6"/>' +
      '<circle class="hg-ring ac-s" style="--d:1.5s" cx="340" cy="172" r="64" fill="none" stroke-width="1.6"/>' +
      '<g class="hg-pad"><path class="sf2 ac-s" stroke-width="2.4" stroke-linejoin="round" d="M296 150Q296 134 318 134H362Q384 134 384 150L392 192Q394 212 378 208Q366 205 359 192H321Q314 205 302 208Q286 212 288 192Z"/>' +
      '<rect class="hi-f" x="304" y="162" width="22" height="7" rx="3.5"/><rect class="hi-f" x="311.5" y="154.5" width="7" height="22" rx="3.5"/>' +
      '<circle class="hg-b ac-f" style="--d:0s" cx="362" cy="154" r="6"/><circle class="hg-b ac-f" style="--d:.6s" cx="374" cy="166" r="6"/><circle class="hg-b ac-f" style="--d:1.2s" cx="362" cy="178" r="6"/><circle class="hg-b ac-f" style="--d:1.8s" cx="350" cy="166" r="6"/>' +
      '<rect class="tx2" x="331" y="160" width="9" height="4" rx="2" opacity=".6"/><rect class="tx2" x="343" y="160" width="9" height="4" rx="2" opacity=".6"/></g>' +
      xp(300, 126, '+10', 0.9) + xp(384, 120, '+25 XP', 2.4) + xp(340, 112, '+50', 3.9) +
      sp(268, 100, .3) + sp(420, 142, 1.4) + sp(282, 232, 2.3) + sp(408, 236, 3.2) + sp(250, 160, 4.1) +
      '<text class="hg-combo tx2" x="340" y="252" font-size="13" font-weight="700" text-anchor="middle" letter-spacing="2">COMBO ×5</text>' +
      '</svg>';
  };
  SC.hub = function () {
    function row(x, y, k, w) {
      return '<g transform="translate(' + x + ' ' + y + ')"><rect class="bd sf2" width="16" height="16" rx="5"/><path class="chk ac-s c' + k + '" d="M3.5 8.5l3 3 6-7" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><rect class="trk" x="28" y="4" width="' + w + '" height="8" rx="4"/></g>';
    }
    return '<svg viewBox="0 0 480 300" class="hx-svg" preserveAspectRatio="xMidYMid meet" focusable="false">' +
      '<rect class="hs-sf" x="30" y="20" width="420" height="262" rx="20"/>' +
      '<g transform="translate(60 52)"><circle class="trk-s" cx="72" cy="72" r="58" fill="none" stroke-width="10"/><circle class="rg ac-s" cx="72" cy="72" r="58" fill="none" stroke-width="10" stroke-linecap="round" pathLength="1" stroke-dasharray="1" transform="rotate(-90 72 72)"/><text class="tx mth" x="72" y="82" font-size="30" text-anchor="middle">২৫:০০</text><text class="tx2" x="72" y="104" font-size="13" text-anchor="middle">Focus</text></g>' +
      '<g transform="translate(236 48)"><rect class="sf2 bd" width="194" height="130" rx="16"/><text class="hi" x="16" y="28" font-size="15">আজকের কাজ</text>' + row(16, 50, 0, 120) + row(16, 78, 1, 94) + row(16, 106, 2, 132) + '</g>' +
      '<g transform="translate(236 196)"><g class="hs-fl" style="--k:0"><rect class="sf2 bd" width="94" height="52" rx="14"/><text class="tx2" x="47" y="22" font-size="12" text-anchor="middle">Planner</text><text class="hi mth" x="47" y="43" font-size="17" text-anchor="middle">৩ / ৫</text></g></g>' +
      '<g transform="translate(340 196)"><g class="hs-fl" style="--k:1"><rect class="sf2 bd" width="90" height="52" rx="14"/><path class="ac-s" d="M30 20h30M30 30h22" stroke-width="2.4" stroke-linecap="round"/><text class="tx2" x="45" y="45" font-size="11" text-anchor="middle">Exam</text></g></g>' +
      '<g transform="translate(60 214)"><g class="hs-fl" style="--k:2"><rect class="sf2 bd" width="150" height="34" rx="17"/><text class="tx2" x="75" y="22" font-size="14" text-anchor="middle">দ্রুত নোট ✎</text></g></g>' +
      '</svg>';
  };
  SC.short = function () {
    function row(y, t, k) { return '<g transform="translate(60 ' + y + ')"><g class="hs-slide" style="--k:' + k + '"><rect class="sf2 bd" width="264" height="46" rx="14"/><circle class="ac-f" cx="26" cy="23" r="12" opacity=".9"/><path class="dk-s" d="M27 15l-7 10h5l-1 6 7-10h-5z" fill="none" stroke-width="1.8" stroke-linejoin="round"/><text class="tx mth" x="50" y="31" font-size="21">' + t + '</text></g></g>'; }
    return '<svg viewBox="0 0 480 300" class="hx-svg" preserveAspectRatio="xMidYMid meet" focusable="false">' +
      '<rect class="hs-sf" x="30" y="20" width="420" height="262" rx="20"/>' +
      '<text class="hi" x="60" y="62" font-size="17" font-weight="600">দ্রুত সূত্র · Shortcut Tricks</text>' +
      row(82, 'v² = u² + 2as', 0) + row(142, 'R = u² sin2θ / g', 1) + row(202, 'T = 2π√(l/g)', 2) +
      '<g transform="translate(396 150)"><circle class="trk-s" r="46" fill="none" stroke-width="9"/><circle class="rg ac-s" r="46" fill="none" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1" transform="rotate(-90)"/><g class="hs-bolt"><path class="hi-f" d="M4-24-14 4h12l-4 20L16-6H4z"/></g></g>' +
      '<g transform="translate(340 218)"><rect class="sf2 bd" width="112" height="30" rx="15"/><text class="tx2" x="56" y="20" font-size="13" text-anchor="middle">সময় বাঁচান</text></g>' +
      '</svg>';
  };
  SC.prog = function () {
    var bars = [38, 62, 50, 84, 104].map(function (h, i) { return '<rect class="br" style="--k:' + i + '" x="' + (262 + i * 34) + '" y="' + (222 - h) + '" width="22" height="' + h + '" rx="6"/>'; }).join('');
    return '<svg viewBox="0 0 480 300" class="hx-svg" preserveAspectRatio="xMidYMid meet" focusable="false">' +
      '<rect class="hs-sf" x="30" y="20" width="420" height="262" rx="20"/>' +
      '<g transform="translate(60 58)"><circle class="trk-s" cx="70" cy="70" r="56" fill="none" stroke-width="11"/><circle class="rg2 ac-s" cx="70" cy="70" r="56" fill="none" stroke-width="11" stroke-linecap="round" pathLength="1" stroke-dasharray="0.72 1" transform="rotate(-90 70 70)"/><text class="tx2" x="70" y="64" font-size="14" text-anchor="middle">LEVEL</text><text class="hi" x="70" y="96" font-size="34" text-anchor="middle">নমুনা</text></g>' +
      '<g transform="translate(246 48)"><text class="tx2" x="0" y="14" font-size="14">XP</text><rect class="trk" x="30" y="4" width="160" height="12" rx="6"/><rect class="xpf ac-f" x="30" y="4" width="112" height="12" rx="6"/></g>' +
      '<path class="ax" d="M250 224H430" stroke-width="2" stroke-linecap="round"/>' + bars +
      '<g transform="translate(70 214)"><path class="flm hi-f" d="M16 2c2 8 10 12 10 22a10 10 0 0 1-20 0c0-4 2-6 4-8 0 4 2 6 4 6 2-6 0-14 2-20z"/><text class="tx2" x="36" y="26" font-size="14">স্ট্রিক</text></g>' +
      '<g transform="translate(160 214)"><circle class="ok-f" cx="14" cy="14" r="13" opacity=".9"/><path class="dk-s" d="M8 14l4 4 8-9" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><text class="tx2" x="36" y="26" font-size="14">ব্যাজ</text></g>' +
      '</svg>';
  };

  /* ---------- PART 2 · feature tour ---------- */
  function tour(s) {
    var T = [
      { k: 'sim', tab: 'Simulate', bn: 'সিমুলেশন', ic: 'flask', t: 'নিজে পরীক্ষা করে বুঝুন', d: (s.labs ? 'পদার্থ, রসায়ন ও উচ্চতর গণিত মিলিয়ে ' + bn(s.labs) + 'টি সিমুলেশন—' : '') + 'চলক বদলান, ফলাফল সঙ্গে সঙ্গে দেখুন।', pts: ['পদার্থবিজ্ঞান', 'রসায়ন', 'উচ্চতর গণিত'], cta: 'Try a Simulation', href: s.firstLab ? '#/lab/' + encodeURIComponent(s.firstLab) : '#/lab', sc: SC.sim },
      { k: 'graph', tab: 'Graph Lab', bn: 'গ্রাফ ল্যাব', ic: 'graph', t: 'গ্রাফ এঁকে বুঝুন', d: (s.graphs ? 'অধ্যায়ভিত্তিক ' + bn(s.graphs) + 'টি ইন্টারঅ্যাক্টিভ গ্রাফ—' : '') + 'প্যারামিটার বদলে আকৃতির পরিবর্তন লক্ষ্য করুন।', pts: ['অধ্যায়ভিত্তিক', 'ইন্টারঅ্যাক্টিভ', 'তাৎক্ষণিক ফল'], cta: 'Open Graph Lab', href: '#/graphs', sc: SC.graph },
      { k: 'game', tab: 'Games', bn: 'গেম', ic: 'pad', t: 'খেলতে খেলতে শেখা', d: 'পাজল ও মিশনের গেমে কনসেপ্ট শিখুন, কুইজে নিজের প্রস্তুতি যাচাই করুন।', pts: ['পাজল ও মিশন', 'কুইজ চ্যালেঞ্জ', 'XP অর্জন'], cta: 'Play Games', href: '#/play', sc: SC.game },
      { k: 'hub', tab: 'Student Hub', bn: 'স্টুডেন্ট হাব', ic: 'hub', t: 'পড়াশোনার কমান্ড সেন্টার', d: 'স্টাডি প্ল্যানার, ফোকাস রুম, এক্সাম সেন্টার ও ক্যালকুলেটরসহ সব টুল এক জায়গায়।', pts: ['স্টাডি প্ল্যানার', 'ফোকাস রুম', 'এক্সাম সেন্টার'], cta: 'Explore Student Hub', href: '#/hub', sc: SC.hub },
      { k: 'short', tab: 'Shortcuts', bn: 'শর্টকাট', ic: 'bolt', t: 'দ্রুত সূত্র, পরীক্ষার কৌশল', d: 'সব অধ্যায়ের দরকারি সূত্র ও পরীক্ষার ট্রিকস—সময় বাঁচিয়ে নিখুঁত উত্তর।', pts: ['দ্রুত সূত্র', 'পরীক্ষার কৌশল', 'অধ্যায়ভিত্তিক'], cta: 'Browse Shortcuts', href: '#/shortcuts', sc: SC.short },
      { k: 'prog', tab: 'Progress', bn: 'অগ্রগতি', ic: 'bars', t: 'অগ্রগতি চোখের সামনে', d: 'XP, লেভেল, ব্যাজ ও গত ৭ দিনের শেখায় নিজের পথচলা অনুসরণ করুন।', pts: ['XP ও লেভেল', 'ব্যাজ', '৭ দিনের শেখা'], cta: 'View My Progress', href: '#/progress', sc: SC.prog, live: true }
    ];
    var tabs = T.map(function (x, i) {
      return '<button type="button" role="tab" class="hx-tab' + (i ? '' : ' is-on') + '" style="--pc:' + AC[x.k] + '" id="hxTab' + i + '" aria-controls="hxPanel' + i + '" aria-selected="' + (i ? 'false' : 'true') + '" tabindex="' + (i ? '-1' : '0') + '" data-i="' + i + '">' + ico(x.ic, 'hx-i hx-tab-i') + '<b>' + x.tab + '</b><small>' + E(x.bn) + '</small><i class="hx-bar" aria-hidden="true"><u></u></i></button>';
    }).join('');
    var panels = T.map(function (x, i) {
      var live = x.live ? '<p class="hx-liveline">আপনার এখনকার লেভেল: <b>Lv ' + bn(s.level) + '</b> · <b>' + bn(s.xp) + ' XP</b>' + (s.streak ? ' · স্ট্রিক <b>' + bn(s.streak) + '</b>' : '') + '</p>' : '';
      return '<div class="hx-panel' + (i ? '' : ' is-on') + '" style="--pc:' + AC[x.k] + '" role="tabpanel" id="hxPanel' + i + '" aria-labelledby="hxTab' + i + '"' + (i ? ' hidden' : '') + '>' +
        '<div class="hx-info"><span class="hx-count">' + bn(String(i + 1).padStart(2, '0')) + ' / ' + bn('06') + '</span><h3 class="hx-ph">' + E(x.t) + '</h3><p class="hx-pd">' + E(x.d) + '</p>' +
        '<ul class="hx-pts">' + x.pts.map(function (p) { return '<li>' + E(p) + '</li>'; }).join('') + '</ul>' + live +
        '<a class="hx-cta hx-cta-t" href="' + x.href + '">' + E(x.cta) + ' ' + ico('arrow', 'hx-i hx-cta-i') + '</a></div>' +
        '<div class="hx-stage" aria-hidden="true">' + x.sc() + '</div></div>';
    }).join('');
    return '<section class="hx-sec hx-tour" aria-labelledby="hxTourT"><div class="w">' +
      head('INTERACTIVE TOUR', 'এক নজরে দেখে নিন, কীভাবে শেখা যায়', 'ট্যাব বদলে প্রতিটি ফিচারের একটি ছোট প্রিভিউ দেখুন।', 'hxTourT') +
      '<div class="hx-show hx-glass hx-rise is-off" data-hx-tour style="--hx-dur:' + CFG.autoplay + 'ms"><div class="hx-tabs" role="tablist" aria-label="Golden Snitch features">' + tabs + '</div><div class="hx-panels">' + panels + '</div></div>' +
      '</div></section>';
  }

  /* ---------- PART 3 · feature grid (+ utilities) ---------- */
  var ART = {
    sim: '<svg viewBox="0 0 96 56" class="hx-art" focusable="false"><path class="faint" d="M22 44A30 30 0 0 1 74 44" fill="none" stroke-width="1.6" stroke-dasharray="2 4"/><g class="pn"><path class="ac-s" d="M48 6V38" stroke-width="2"/><circle class="hi-f" cx="48" cy="42" r="7"/></g><circle class="ac-f" cx="48" cy="6" r="3"/><path class="ax" d="M20 52H76" stroke-width="2" stroke-linecap="round"/></svg>',
    graph: '<svg viewBox="0 0 96 56" class="hx-art" focusable="false"><path class="ax" d="M12 6V48H88" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path class="trail ac-s" pathLength="1" stroke-dasharray="1 0" d="M14 40C26 40 30 14 44 18S58 42 68 30 80 12 88 12" fill="none" stroke-width="2.6" stroke-linecap="round"/><circle class="hi-f" cx="88" cy="12" r="3.2"/></svg>',
    game: '<svg viewBox="0 0 96 56" class="hx-art" focusable="false"><path class="ac-s" d="M26 14h44a14 14 0 0 1 14 15l-2 13a8 8 0 0 1-14 4l-5-7H33l-5 7a8 8 0 0 1-14-4L12 29a14 14 0 0 1 14-15Z" fill="none" stroke-width="2.2" stroke-linejoin="round"/><path class="hi-s" d="M30 24v10M25 29h10" stroke-width="2.4" stroke-linecap="round"/><circle class="hs-bl hi-f" style="--k:0" cx="64" cy="26" r="3.6"/><circle class="hs-bl ac-f" style="--k:1" cx="72" cy="33" r="3.6"/></svg>',
    hub: '<svg viewBox="0 0 96 56" class="hx-art" focusable="false"><circle class="trk-s" cx="26" cy="28" r="17" fill="none" stroke-width="5"/><circle class="rg ac-s" cx="26" cy="28" r="17" fill="none" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" transform="rotate(-90 26 28)"/><rect class="trk" x="54" y="14" width="34" height="6" rx="3"/><rect class="trk" x="54" y="26" width="26" height="6" rx="3"/><rect class="trk" x="54" y="38" width="30" height="6" rx="3"/></svg>',
    short: '<svg viewBox="0 0 96 56" class="hx-art" focusable="false"><g class="bm"><path class="hi-f" d="M30 4 14 32h13l-4 20 24-30H34z"/></g><rect class="hs-ln" style="--k:0" x="54" y="14" width="30" height="5" rx="2.5"/><rect class="hs-ln" style="--k:1" x="54" y="26" width="24" height="5" rx="2.5"/><rect class="hs-ln" style="--k:2" x="54" y="38" width="28" height="5" rx="2.5"/></svg>',
    prog: '<svg viewBox="0 0 96 56" class="hx-art" focusable="false"><path class="ax" d="M10 50H86" stroke-width="2" stroke-linecap="round"/><rect class="br ac-f" style="--k:0" x="16" y="30" width="12" height="20" rx="3"/><rect class="br ac-f" style="--k:1" x="34" y="22" width="12" height="28" rx="3"/><rect class="br ac-f" style="--k:2" x="52" y="26" width="12" height="24" rx="3"/><rect class="br hi-f" style="--k:3" x="70" y="8" width="12" height="42" rx="3"/></svg>'
  };
  function grid(s) {
    var F = [
      { k: 'sim', ic: 'flask', t: 'ইন্টারঅ্যাক্টিভ ল্যাব', en: 'Enchanted Labs', d: 'চলক বদলে নিজেই পরীক্ষা চালান, ফল দেখুন।', m: cnt(s.labs, 'টি সিমুলেশন'), href: '#/lab' },
      { k: 'graph', ic: 'graph', t: 'গ্রাফ ল্যাব', en: 'Graph Lab', d: 'গ্রাফ এঁকে ফাংশনের আচরণ চোখে দেখুন।', m: cnt(s.graphs, 'টি গ্রাফ'), href: '#/graphs' },
      { k: 'game', ic: 'pad', t: 'গেম রুম', en: 'Game Room', d: 'গেম ও কুইজে খেলতে খেলতে জ্ঞান যাচাই করুন।', m: cnt(s.games + s.quiz, 'টি গেম ও কুইজ'), href: '#/play' },
      { k: 'hub', ic: 'hub', t: 'স্টুডেন্ট হাব', en: 'Library', d: 'প্ল্যানার, ফোকাস টাইমার, এক্সাম সেন্টারসহ টুল।', m: cnt(s.tools, 'টি টুল'), href: '#/hub' },
      { k: 'short', ic: 'bolt', t: 'শর্টকাট ট্রিকস', en: 'Shortcut Tricks', d: 'দ্রুত সূত্র ও পরীক্ষার কৌশল, সব অধ্যায়ের।', m: 'দ্রুত সূত্র', href: '#/shortcuts' },
      { k: 'prog', ic: 'bars', t: 'আমার অগ্রগতি', en: 'Progress', d: 'XP, লেভেল ও ব্যাজে শেখার পথ অনুসরণ করুন।', m: 'Lv ' + bn(s.level) + ' · ' + bn(s.xp) + ' XP', href: '#/progress' }
    ];
    var U2 = [
      ['mark', 'Common Room', '#/study-space'], ['pulse', 'Oracle Insights', '#/analytics'], ['calc', 'Formula Solver', '#/solver'],
      ['shelf', 'Reference Shelf', '#/reference'], ['crown', 'House Cup', '#/leaderboard'], ['medal', 'Progress Card', '#/share-card']
    ];
    return '<section class="hx-sec hx-feat" aria-labelledby="hxFeatT"><div class="w">' +
      head('EVERYTHING IN ONE PLACE', 'Golden Snitch-এ যা যা করা যায়', 'ছয়টি মূল ফিচার ও কয়েকটি দরকারি টুল—এক নজরে।', 'hxFeatT') +
      (CFG.nw.featureGrid ? '<div class="hx-grid" data-hx-live>' + F.map(function (f, i) {
        return '<a class="hx-tile hx-rise" style="--i:' + i + ';--fc:' + AC[f.k] + '" href="' + f.href + '" aria-label="' + E(f.t + ' — ' + f.d) + '"><span class="hx-art-wrap" aria-hidden="true">' + ART[f.k] + '</span>' +
          '<span class="hx-trow"><b>' + E(f.t) + '</b></span><span class="hx-tmeta">' + (f.m ? E(f.m) : E(f.en)) + '</span>' +
          '<span class="hx-td">' + E(f.d) + '</span><span class="hx-go">Explore ' + ico('arrow', 'hx-i hx-go-i') + '</span></a>';
      }).join('') + '</div>' : '') +
      (CFG.nw.utilityLinks ? '<div class="hx-utils hx-rise" aria-label="দরকারি টুল"><span class="hx-ulab">আরও দরকারি</span>' + U2.map(function (u) {
        return '<a class="hx-util" href="' + u[2] + '">' + ico(u[0]) + '<span>' + E(u[1]) + '</span></a>';
      }).join('') + '</div>' : '') +
      '</div></section>';
  }

  /* ---------- PART 4 · selected old sections, redesigned ---------- */
  function spark(byId) {
    var mot = byId['s-motivation'], ah = byId['s-ayat-hadith'] && window.CL_AH;
    if (!mot && !ah) return '';
    var q = safe(function () { return X.quote(); }, null);
    var qHtml = '';
    if (mot && q) {
      var lang = /[ঀ-৿]/.test(q[0]) ? 'bn' : 'en';
      qHtml = '<article class="hx-quote hx-glass hx-rise"><span class="hx-qmark" aria-hidden="true">“</span><i class="hx-tw hx-tw1" aria-hidden="true"></i><i class="hx-tw hx-tw2" aria-hidden="true"></i><span class="hx-qlab"><i></i>' + E(mot.pill || 'DAILY INSPIRATION') + '</span><blockquote lang="' + lang + '"><p>' + E(q[0]) + '</p></blockquote><p class="hx-by">— ' + E(q[1]) + '</p></article>';
    }
    var ahHtml = '';
    if (ah) { ahHtml = '<div class="hx-reflect hx-rise" style="--i:1">' + safe(function () { return window.CL_AH.render(byId['s-ayat-hadith']); }, '') + '</div>'; }
    return '<section class="hx-sec hx-spark" aria-labelledby="hxSparkT"><div class="w">' +
      head('DAILY SPARK', 'আজকের অনুপ্রেরণা', '', 'hxSparkT') +
      '<div class="hx-spark-grid' + (qHtml && ahHtml ? '' : ' is-one') + '">' + qHtml + ahHtml + '</div></div></section>';
  }

  /* ---------- PART 4 · Student Hub showcase — "The Room of Requirement" ----------
   * Nine real Student Hub tools (routes verified) + four secondary links + the full-hub CTA.
   * Every preview is an illustrative sample (labelled "নমুনা"), never presented as user data.
   * All class names are prefixed hs9- so nothing here can collide with the existing homepage. */
  var HSI = {
    focus: '<path d="M7 3h10M7 21h10M8 3c0 5 4 6 4 9s-4 4-4 9M16 3c0 5-4 6-4 9s4 4 4 9"/><path d="M10.5 18.2h3"/>',
    plan: '<rect x="5" y="3.5" width="14" height="17" rx="2.2"/><path d="m8.4 9 1.4 1.4 2.6-2.8M8.4 15l1.4 1.4 2.6-2.8M15 9.3h1.2M15 15.3h1.2"/>',
    monthly: '<rect x="4" y="5" width="16" height="15" rx="2.2"/><path d="M4 10h16M8 3v4M16 3v4"/><path d="M14.2 17.2a2.6 2.6 0 1 1-2.2-4.2 2.1 2.1 0 0 0 2.2 4.2z"/>',
    syllabus: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v16H6.5A1.5 1.5 0 0 0 5 20.5z"/><path d="M5 20.5V4.5M9 8h6M9 11.5h4"/><path d="m13 16 1.3 1.3L17 14.6"/>',
    shortcuts: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
    scores: '<path d="M4 4v16h16"/><path d="m7.5 15 3.5-4 3 2.5 4.5-6"/><circle cx="18.5" cy="7.5" r="1.1"/>',
    notes: '<path d="M20 4c-7 0-12 4-13 11l-2 5 5-2c7-1 11-6 10-14z"/><path d="m9 15 6-6"/>',
    hab: '<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 1-3 0-6 1-9.5z"/>',
    exam: '<circle cx="12" cy="13.2" r="7"/><path d="M12 9.2v4l2.6 1.6M9 3h6M5 5.2 3.6 6.6M19 5.2l1.4 1.4"/>',
    week: '<rect x="3.5" y="5" width="17" height="15" rx="2.2"/><path d="M3.5 10h17M9 10v10M15 10v10"/>',
    cards: '<rect x="4" y="8" width="12.5" height="12" rx="2"/><path d="M8 4.5h9.5A2.5 2.5 0 0 1 20 7v9.5"/>',
    form: '<path d="M6 20 11 4M7.5 12h6M14.5 13.5l5 6.5M19.5 13.5l-5 6.5"/>',
    gpa: '<rect x="5" y="2.8" width="14" height="18.4" rx="2.2"/><path d="M8 6.5h8M8.3 11h.1M12 11h.1M15.7 11h.1M8.3 15h.1M12 15h.1M15.7 15h.1M8.3 18.5h.1M12 18.5h.1"/>',
    go: '<path d="M7 17 17 7M9 7h8v8"/>'
  };
  function hsi(n, c) { return '<svg class="' + (c || 'hs9-i') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (HSI[n] || '') + '</svg>'; }

  /* illustrative mini-interfaces (static markup; animation is CSS only) */
  var HU = {};
  HU.focus = function () {
    return '<div class="hs9-u hs9-u-focus"><div class="hs9-ring"><svg viewBox="0 0 140 140" focusable="false" aria-hidden="true"><circle class="trk" cx="70" cy="70" r="58"/><circle class="arc" cx="70" cy="70" r="58" pathLength="1" transform="rotate(-90 70 70)"/><g class="orb"><circle cx="70" cy="12" r="5"/></g></svg><div class="hs9-ring-c"><b>২৫:০০</b><small>Pomodoro</small></div></div>' +
      '<div class="hs9-side"><p class="hs9-k">সাবজেক্ট</p><div class="hs9-tags"><span class="on">পদার্থবিজ্ঞান</span><span>রসায়ন</span><span>উচ্চতর গণিত</span></div>' +
      '<p class="hs9-k">টাইমার মোড</p><div class="hs9-tags"><span>স্টপওয়াচ</span><span>কাউন্টডাউন</span><span class="on">পোমোডোরো</span></div>' +
      '<p class="hs9-k">আজকের লক্ষ্য · নমুনা</p><div class="hs9-bar"><i style="--w:62%"></i></div>' +
      '<div class="hs9-dots"><i class="on"></i><i class="on"></i><i></i><i></i><small>ফোকাস সেশন</small></div></div></div>';
  };
  HU.plan = function () {
    var R = [['ভেক্টর — অনুশীলনী', 'পদার্থবিজ্ঞান ১ম পত্র · ভেক্টর', 'High', 'h', 1], ['গতিবিদ্যা — সূত্র ঝালাই', 'পদার্থবিজ্ঞান ১ম পত্র · গতিবিদ্যা', 'Medium', 'm', 1], ['রসায়নের নোট সংক্ষেপ', 'রসায়ন ১ম পত্র', 'Medium', 'm', 0], ['MCQ অনুশীলন', 'উচ্চতর গণিত ১ম পত্র', 'Low', 'l', 0]];
    return '<div class="hs9-u hs9-u-plan"><div class="hs9-utop"><b>আজকের কাজ</b><span class="hs9-meter" aria-hidden="true"><i style="--w:50%"></i></span><em>২/৪</em></div>' +
      R.map(function (r, i) { return '<div class="hs9-row' + (r[4] ? ' is-done' : '') + '" style="--i:' + i + '"><span class="hs9-chk" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7"/></svg></span><span class="hs9-rt"><b>' + r[0] + '</b><small>' + r[1] + '</small></span><span class="hs9-pr hs9-pr-' + r[3] + '">' + r[2] + '</span></div>'; }).join('') + '</div>';
  };
  HU.monthly = function () {
    var P = [['পদার্থবিজ্ঞান ১ম পত্র', 'নিউটনিয়ান বলবিদ্যা', 100, '#7F9FE0'], ['রসায়ন ১ম পত্র', 'গুণগত রসায়ন', 70, '#4FB88B'], ['উচ্চতর গণিত ১ম পত্র', 'ম্যাট্রিক্স', 40, '#A98BE6'], ['English 1st Paper', 'Reading Comprehension', 15, '#E9C77B']], cal = '', i;
    for (i = 0; i < 28; i++) cal += '<i class="' + (i < 11 ? 'd' : '') + ([6, 13, 20, 26].indexOf(i) > -1 ? ' g' : '') + '"></i>';
    return '<div class="hs9-u hs9-u-month"><div class="hs9-mcal"><p class="hs9-k">এই মাসের লক্ষ্য · নমুনা</p><div class="hs9-cal" aria-hidden="true">' + cal + '</div><div class="hs9-ring hs9-ring-s"><svg viewBox="0 0 80 80" focusable="false" aria-hidden="true"><circle class="trk" cx="40" cy="40" r="32"/><circle class="arc" cx="40" cy="40" r="32" pathLength="1" style="--o:.59" transform="rotate(-90 40 40)"/></svg><div class="hs9-ring-c"><b>৪১%</b></div></div></div>' +
      '<div class="hs9-plist">' + P.map(function (p, i) { return '<div class="hs9-pl" style="--i:' + i + ';--c:' + p[3] + '"><span><b>' + p[1] + '</b><small>' + p[0] + '</small></span><div class="hs9-bar"><i style="--w:' + p[2] + '%"></i></div></div>'; }).join('') + '</div></div>';
  };
  HU.syllabus = function () {
    var C = [['ভেক্টর', 'Mastered', 'm', 5], ['গতিবিদ্যা', 'Need Revision', 'r', 3], ['নিউটনিয়ান বলবিদ্যা', 'শিখছি', 'l', 1], ['কাজ, শক্তি ও ক্ষমতা', 'শুরু হয়নি', 'n', 0]], gaps = ['১', '৩', '৭', '১৪', '৩০'];
    return '<div class="hs9-u hs9-u-syl"><div class="hs9-stages" aria-hidden="true"><span class="n">শুরু হয়নি</span><i></i><span class="l">শিখছি</span><i></i><span class="r">Need Revision</span><i></i><span class="m">Mastered</span></div>' +
      C.map(function (c, i) { var d = ''; for (var j = 0; j < 5; j++) d += '<i class="' + (j < c[3] ? 'on' : '') + '" style="--j:' + j + '"></i>'; return '<div class="hs9-sy hs9-st-' + c[2] + '" style="--i:' + i + '"><span class="hs9-rt"><b>' + c[0] + '</b><small>পদার্থবিজ্ঞান ১ম পত্র</small></span><span class="hs9-stg">' + c[1] + '</span><span class="hs9-rev" title="">' + d + '</span></div>'; }).join('') +
      '<p class="hs9-foot">রিভিশন ব্যবধান: ' + gaps.join(' → ') + ' দিন · স্বয়ংক্রিয়</p></div>';
  };
  HU.shortcuts = function () {
    var F = [['v² = u² + 2as', 'গতিবিদ্যা', 'সময় ছাড়াই বেগ ও সরণের সম্পর্ক'], ['T = 2π√(l/g)', 'পর্যায়বৃত্ত গতি', 'দৈর্ঘ্য চার গুণ হলে periodও দ্বিগুণ'], ['x = −b ± √(b²−4ac) / 2a', 'দ্বিঘাত সমীকরণ', 'আগে discriminant দেখে নিন']];
    return '<div class="hs9-u hs9-u-short">' + F.map(function (f, i) { return '<div class="hs9-fm" style="--i:' + i + '"><span class="hs9-bolt" aria-hidden="true">' + hsi('shortcuts') + '</span><span class="hs9-fmt"><code>' + f[0] + '</code><small>' + f[1] + '</small></span><em>' + f[2] + '</em></div>'; }).join('') +
      '<div class="hs9-tip"><b>পরীক্ষার কৌশল</b><span>প্রতিটি কৌশলের সঙ্গে লেখা থাকে—কখন কাজ করে, কখন নয়।</span></div></div>';
  };
  HU.scores = function () {
    var pts = [[18, 118], [66, 104], [114, 110], [162, 80], [210, 68], [258, 46]], d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
    return '<div class="hs9-u hs9-u-score"><div class="hs9-chart"><svg viewBox="0 0 280 150" focusable="false" aria-hidden="true"><path class="gr" d="M10 30H270M10 70H270M10 110H270"/><path class="tg" d="M10 52H270"/><text x="14" y="44">টার্গেট</text><path class="fill" d="' + d + ' L258 140 L18 140Z"/><path class="ln" pathLength="1" d="' + d + '"/>' + pts.map(function (p, i) { return '<circle class="pt" style="--j:' + i + '" cx="' + p[0] + '" cy="' + p[1] + '" r="4.2"/>'; }).join('') + '</svg></div>' +
      '<div class="hs9-weak"><p class="hs9-k">দুর্বল বিষয় · নমুনা</p>' + [['রসায়ন ২য় পত্র', 38], ['উচ্চতর গণিত ২য় পত্র', 52], ['পদার্থবিজ্ঞান ১ম পত্র', 71]].map(function (w, i) { return '<div class="hs9-wk' + (i === 0 ? ' is-low' : '') + '" style="--i:' + i + '"><span>' + w[0] + '</span><div class="hs9-bar"><i style="--w:' + w[1] + '%"></i></div></div>'; }).join('') + '</div></div>';
  };
  HU.notes = function () {
    return '<div class="hs9-u hs9-u-notes"><div class="hs9-ntypes" aria-hidden="true"><span>Quick Notes</span><span class="on">Cornell</span><span>Feynman</span><span>Study Journal</span></div>' +
      '<div class="hs9-page"><div class="hs9-cue"><b>Cue</b><i></i><i></i><i></i><i></i></div><div class="hs9-nbody"><b>ভেক্টর — Cornell Note</b><i style="--w:92%"></i><i style="--w:78%"></i><i style="--w:88%"></i><i style="--w:56%"></i><i style="--w:70%"></i></div><div class="hs9-sum"><b>Summary</b><i style="--w:64%"></i></div></div>' +
      '<p class="hs9-foot">সার্চ · ফোল্ডার · পিন · সূত্র · এক্সপোর্ট</p></div>';
  };
  HU.hab = function () {
    var H = [['৬+ ঘণ্টা পড়া', [1, 1, 1, 0, 1, 1, 1]], ['পানি ২ লিটার', [1, 0, 1, 1, 1, 0, 1]], ['৭ ঘণ্টা ঘুম', [1, 1, 0, 1, 0, 1, 1]], ['ব্যায়াম / হাঁটা', [0, 1, 1, 0, 1, 1, 0]], ['রিভিশন ১ চ্যাপ্টার', [1, 1, 1, 1, 1, 0, 1]]], dn = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র'];
    return '<div class="hs9-u hs9-u-hab"><div class="hs9-habs"><div class="hs9-hd"><span></span>' + dn.map(function (x) { return '<small>' + x + '</small>'; }).join('') + '</div>' + H.map(function (h, r) { return '<div class="hs9-hr" style="--r:' + r + '"><b>' + h[0] + '</b>' + h[1].map(function (v, c) { return '<i class="' + (v ? 'on' : '') + '" style="--c:' + c + '"></i>'; }).join('') + '</div>'; }).join('') + '</div>' +
      '<div class="hs9-streak"><span class="hs9-flame" aria-hidden="true">' + hsi('hab') + '</span><b>৫ দিন</b><small>স্ট্রিক · নমুনা</small></div></div>';
  };
  HU.exam = function () {
    return '<div class="hs9-u hs9-u-exam"><div class="hs9-cd" aria-hidden="true"><div><b>১২</b><small>দিন</small></div><span>:</span><div><b>০৬</b><small>ঘণ্টা</small></div><span>:</span><div><b>৩০</b><small>মিনিট</small></div></div>' +
      '<p class="hs9-k">পরীক্ষা: নমুনা মডেল টেস্ট · পদার্থবিজ্ঞান</p>' +
      '<div class="hs9-ex"><div><small>সিলেবাস প্রস্তুতি</small><div class="hs9-bar"><i style="--w:65%"></i></div></div><div><small>লক্ষ্য ৮০% · পূর্ণমান ১০০</small><div class="hs9-bar hs9-bar-g"><i style="--w:80%"></i></div></div></div>' +
      '<div class="hs9-need"><b>৮০</b><span>নম্বর পেতে হবে<small>লক্ষ্য ও পূর্ণমান থেকে হিসাব</small></span></div></div>';
  };

  var HSF = [
    { id: 'study-room', ic: 'focus', c: '#3FBF8A', en: 'Study Room', bn: 'স্টাডি রুম', tag: 'ফোকাস · পোমোডোরো', t: 'মনোযোগের জাদুকরী কক্ষ', d: 'সাবজেক্ট বেছে স্টপওয়াচ, কাউন্টডাউন বা পোমোডোরো চালান—কোন বিষয়ে কতক্ষণ পড়লেন, তার নিখুঁত হিসাব থাকবে।', pts: ['ফোকাস সেশন', 'পোমোডোরো টাইমার', 'পড়ার সময়ের হিসাব'], href: '#/hub/study-room', cta: 'Open Study Room', ui: HU.focus, art: 'hourglass' },
    { id: 'plan', ic: 'plan', c: '#E9C77B', en: 'Study Planner', bn: 'স্টাডি প্ল্যানার', tag: 'দৈনিক টাস্ক', t: 'আজকের পড়া, সাজানো', d: 'বিষয়, অধ্যায় ও অগ্রাধিকার দিয়ে প্রতিদিনের পড়ার কাজ এক জায়গায় রাখুন, সম্পন্ন হলে টিক দিন।', pts: ['বিষয় ও অধ্যায়', 'অগ্রাধিকার', 'সম্পন্নের হিসাব'], href: '#/hub/plan', cta: 'Open Study Planner', ui: HU.plan, art: 'scroll' },
    { id: 'monthly', ic: 'monthly', c: '#7F9FE0', en: 'Monthly Planner', bn: 'মান্থলি প্ল্যানার', tag: 'মাসিক লক্ষ্য', t: 'মাসের বড় ছবি', d: 'দিনভিত্তিক চাপ নয়—এই মাসে কোন বিষয়ের কোন অধ্যায় শেষ করবেন, তা ঠিক করুন এবং অগ্রগতি দেখুন।', pts: ['মাসিক লক্ষ্য', 'অধ্যায় পরিকল্পনা', 'সম্পন্নের শতাংশ'], href: '#/hub/monthly', cta: 'Open Monthly Planner', ui: HU.monthly, art: 'telescope.svg' },
    { id: 'syllabus', ic: 'syllabus', c: '#A98BE6', en: 'Syllabus Tracker', bn: 'সিলেবাস ট্র্যাকার', tag: 'রিভিশন অগ্রগতি', t: 'সিলেবাস, ধাপে ধাপে', d: 'প্রতিটি অধ্যায় চার ধাপে এগোয়: শুরু হয়নি → শিখছি → Need Revision → Mastered। রিভিশন কিউ নিজেই তৈরি হয়।', pts: ['অধ্যায়ভিত্তিক ধাপ', 'স্বয়ংক্রিয় রিভিশন', 'বিষয়ভিত্তিক শতাংশ'], href: '#/hub/syllabus', cta: 'Open Syllabus Tracker', ui: HU.syllabus, art: 'book' },
    { id: 'shortcuts', ic: 'shortcuts', c: '#E0795A', en: 'MCQ Shortcuts', bn: 'MCQ শর্টকাট', tag: 'সূত্র ও কৌশল', t: 'পরীক্ষার হলের দ্রুত জাদু', d: 'বিষয় ও অধ্যায়ভিত্তিক সূত্র এবং দ্রুত হিসাবের কৌশল—প্রতিটির সঙ্গে লেখা থাকে কখন কাজ করে।', pts: ['অধ্যায়ভিত্তিক কৌশল', 'দ্রুত সূত্র', 'পরীক্ষার ট্রিকস'], href: '#/shortcuts', cta: 'Open MCQ Shortcuts', ui: HU.shortcuts, art: 'cauldron.svg' },
    { id: 'scores', ic: 'scores', c: '#6FC7D6', en: 'Score Tracker', bn: 'স্কোর ট্র্যাকার', tag: 'ফল ও টার্গেট', t: 'ফল দেখে পথ ঠিক করুন', d: 'পরীক্ষার ফল যোগ করুন; দেখুন প্রগ্রেস গ্রাফ, কোন বিষয় দুর্বল এবং টার্গেট স্কোর থেকে আপনি কতটা দূরে।', pts: ['প্রগ্রেস গ্রাফ', 'দুর্বল বিষয়', 'টার্গেট স্কোর'], href: '#/hub/scores', cta: 'Open Score Tracker', ui: HU.scores, art: 'crystal.svg' },
    { id: 'notes', ic: 'notes', c: '#E6D3A3', en: 'Notes Center', bn: 'নোটস সেন্টার', tag: 'Cornell · Feynman', t: 'আপনার নিজস্ব পাণ্ডুলিপি', d: 'Quick Notes, Cornell Notes, Feynman Notes ও Study Journal—সার্চ, ফোল্ডার, পিন ও এক্সপোর্টসহ এক জায়গায়।', pts: ['Cornell ও Feynman', 'Quick Notes', 'Study Journal'], href: '#/hub/notes', cta: 'Open Notes Center', ui: HU.notes, art: 'quill' },
    { id: 'hab', ic: 'hab', c: '#E8A35A', en: 'Habit Tracker', bn: 'হ্যাবিট ট্র্যাকার', tag: 'স্ট্রিক ও অভ্যাস', t: 'অভ্যাসই আসল জাদু', d: 'দৈনিক পড়ার অভ্যাস, স্ট্রিক এবং Study Room থেকে আসা স্বয়ংক্রিয় স্টাডি পরিসংখ্যান—সব একসঙ্গে।', pts: ['দৈনিক অভ্যাস', 'স্ট্রিক', 'স্টাডি পরিসংখ্যান'], href: '#/hub/hab', cta: 'Open Habit Tracker', ui: HU.hab, art: 'candle' },
    { id: 'exam-center', ic: 'exam', c: '#C75B73', en: 'Exam Center', bn: 'এক্সাম সেন্টার', tag: 'কাউন্টডাউন ও লক্ষ্য', t: 'পরীক্ষার আগের প্রস্তুতি', d: 'পরীক্ষার কাউন্টডাউন, প্রস্তুতির পরিকল্পনা ও লক্ষ্য নম্বর—সিলেবাস ও স্কোরের সঙ্গে যুক্ত।', pts: ['কাউন্টডাউন', 'প্রস্তুতি পরিকল্পনা', 'লক্ষ্য নম্বর'], href: '#/hub/exam-center', cta: 'Open Exam Center', ui: HU.exam, art: 'castle' }
  ];
  var HSX = [
    ['week', 'Weekly Planner', 'Day by Day ও Whole Week', '#/hub/week'],
    ['cards', 'Flashcards', 'নিজের ফ্ল্যাশকার্ড বানান', '#/hub/cards'],
    ['form', 'Formula Library', 'অধ্যায়ভিত্তিক সূত্র, উদাহরণসহ', '#/hub/form'],
    ['gpa', 'GPA Calculator', 'SSC / HSC ও টার্গেট GPA', '#/hub/gpa']
  ];
  /* original CSS/SVG corner pieces for features that have no ready-made illustration */
  var HSA = {
    hourglass: '<svg viewBox="0 0 80 96" class="hs9-artsvg" focusable="false" aria-hidden="true"><defs><linearGradient id="hs9g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5DB9C"/><stop offset="1" stop-color="#9a7a34"/></linearGradient></defs><rect x="8" y="6" width="64" height="8" rx="4" fill="url(#hs9g1)"/><rect x="8" y="82" width="64" height="8" rx="4" fill="url(#hs9g1)"/><path d="M16 14h48c0 20-14 26-14 34s14 14 14 34H16c0-20 14-26 14-34S16 34 16 14z" fill="rgba(143,176,242,.14)" stroke="#E9C77B" stroke-width="2"/><path class="hs9-sand" d="M26 78h28c-3-8-10-10-14-10s-11 2-14 10z" fill="#F5DB9C"/><path d="M38 40h4v28h-4z" class="hs9-grain" fill="#F5DB9C"/></svg>',
    scroll: '<svg viewBox="0 0 90 96" class="hs9-artsvg" focusable="false" aria-hidden="true"><path d="M20 10h52a6 6 0 0 1 6 6v58a8 8 0 0 0 8 8H30a8 8 0 0 1-8-8V16a6 6 0 0 0-6-6z" fill="#EBD9AE" stroke="#9a7a34" stroke-width="2"/><path d="M30 28h40M30 40h34M30 52h38M30 64h24" stroke="#8a6a2a" stroke-width="3" stroke-linecap="round" opacity=".6"/><path d="M16 10a6 6 0 0 0 0 12h8" fill="none" stroke="#9a7a34" stroke-width="2"/></svg>',
    book: '<svg viewBox="0 0 96 90" class="hs9-artsvg" focusable="false" aria-hidden="true"><path d="M48 18C38 10 22 10 10 14v56c12-4 28-4 38 4 10-8 26-8 38-4V14C74 10 58 10 48 18z" fill="#2a1a4c" stroke="#E9C77B" stroke-width="2"/><path d="M48 18v56" stroke="#E9C77B" stroke-width="2"/><path d="M18 26c8-2 18-1 26 4M18 38c8-2 18-1 26 4M18 50c8-2 18-1 26 4M78 26c-8-2-18-1-26 4M78 38c-8-2-18-1-26 4" stroke="#C5A15C" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/><circle class="hs9-rune" cx="48" cy="8" r="3.4" fill="#F5DB9C"/></svg>',
    quill: '<svg viewBox="0 0 90 96" class="hs9-artsvg" focusable="false" aria-hidden="true"><path d="M76 8C48 8 28 26 26 52L16 84l30-10C72 70 86 42 76 8z" fill="#F4EAD0" stroke="#9a7a34" stroke-width="2"/><path d="M26 52 62 22M34 60l30-26M42 66l26-24" stroke="#C5A15C" stroke-width="2" opacity=".7"/><path d="M16 84l12-16" stroke="#9a7a34" stroke-width="3" stroke-linecap="round"/></svg>',
    candle: '<svg viewBox="0 0 60 96" class="hs9-artsvg" focusable="false" aria-hidden="true"><rect x="16" y="40" width="28" height="46" rx="5" fill="#F1E4C4" stroke="#9a7a34" stroke-width="2"/><path d="M16 52c6 6 10-2 14 4s10-2 14 2" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/><path d="M30 38v-6" stroke="#5a4520" stroke-width="2.4" stroke-linecap="round"/><g class="hs9-fl"><path d="M30 6c4 8 10 12 10 20a10 10 0 0 1-20 0c0-6 4-9 6-13 1 4 3 5 4 5 1-4 0-8 0-12z" fill="#F7C95C"/><path d="M30 18c2 4 5 6 5 10a5 5 0 0 1-10 0c0-3 2-5 3-7 1 2 2 3 2 3z" fill="#fff4cf"/></g></svg>',
    castle: '<svg viewBox="0 0 110 90" class="hs9-artsvg" focusable="false" aria-hidden="true"><path d="M6 86V46l8-8v-14l4-6 4 6v14l6 6V30l6-8 6 8v16l8 6V16l6-10 6 10v36l8-6V30l6-8 6 8v16l6-6v-14l4-6 4 6v14l8 8v40z" fill="#17274a" stroke="#E9C77B" stroke-width="1.8" stroke-linejoin="round"/><path d="M48 86V68a7 7 0 0 1 14 0v18z" fill="#0B1019" stroke="#E9C77B" stroke-width="1.6"/><circle cx="55" cy="28" r="2.4" fill="#F5DB9C" class="hs9-rune"/><circle cx="29" cy="44" r="1.8" fill="#F5DB9C"/><circle cx="81" cy="44" r="1.8" fill="#F5DB9C"/></svg>'
  };
  function hsArt(a) {
    if (/\.svg$/.test(a)) return '<img class="hs9-artimg" src="assets/images/hp/' + a + '" alt="" width="96" height="96" loading="lazy" decoding="async">';
    return HSA[a] || '';
  }

  function hubShowcase() {
    var n = HSF.length, parts = '', i;
    for (i = 0; i < 16; i++) parts += '<i style="--x:' + ((i * 41 + 7) % 97) + '%;--y:' + ((i * 29 + 11) % 92) + '%;--d:' + (i * .55).toFixed(2) + 's;--s:' + (3 + (i % 4)) + 'px"></i>';
    var tabs = HSF.map(function (f, k) {
      return '<button type="button" role="tab" class="hs9-tab' + (k ? '' : ' is-on') + '" id="hs9T' + k + '" aria-controls="hs9P' + k + '" aria-selected="' + (k ? 'false' : 'true') + '" tabindex="' + (k ? '-1' : '0') + '" data-i="' + k + '" style="--hs:' + f.c + ';--k:' + k + '">' +
        '<span class="hs9-no" aria-hidden="true">' + bn('0' + (k + 1)) + '</span><span class="hs9-med">' + hsi(f.ic) + '</span><span class="hs9-tn"><b>' + E(f.en) + '</b><small>' + E(f.tag) + '</small></span><span class="hs9-chev" aria-hidden="true">' + hsi('go') + '</span></button>';
    }).join('');
    var panels = HSF.map(function (f, k) {
      return '<div class="hs9-p' + (k ? '' : ' is-on') + '" role="tabpanel" id="hs9P' + k + '" aria-labelledby="hs9T' + k + '" style="--hs:' + f.c + '">' +
        '<div class="hs9-ph"><div class="hs9-pht"><span class="hs9-cnt">' + bn('0' + (k + 1)) + ' / ' + bn('0' + n) + ' · ' + E(f.bn) + '</span><h3>' + E(f.t) + '</h3><p>' + E(f.d) + '</p></div><div class="hs9-art" aria-hidden="true">' + hsArt(f.art) + '</div></div>' +
        '<div class="hs9-uw"><span class="hs9-ribbon">নমুনা প্রিভিউ · আপনার ডেটা নয়</span>' + f.ui() + '</div>' +
        '<div class="hs9-pf"><ul class="hs9-pts">' + f.pts.map(function (p) { return '<li>' + E(p) + '</li>'; }).join('') + '</ul><a class="hs9-open" href="' + f.href + '">' + E(f.cta) + ' ' + hsi('go', 'hs9-i hs9-open-i') + '</a></div></div>';
    }).join('');
    var more = HSX.map(function (x, k) {
      return '<a class="hs9-more" style="--i:' + k + '" href="' + x[3] + '">' + '<span class="hs9-mi">' + hsi(x[0]) + '</span><span><b>' + E(x[1]) + '</b><small>' + E(x[2]) + '</small></span>' + hsi('go', 'hs9-i hs9-mgo') + '</a>';
    }).join('');
    return '<section class="hx-sec hs9" aria-labelledby="hs9T" data-hx-live data-hs9><div class="w"><div class="hs9-room hx-rise">' +
      '<div class="hs9-fx" aria-hidden="true"><div class="hs9-arches"><svg viewBox="0 0 1200 150" preserveAspectRatio="xMidYMin slice" focusable="false"><g fill="none" stroke="rgba(233,199,123,.2)" stroke-width="1.4"><path d="M60 150V70a60 60 0 0 1 120 0v80M80 150V74a40 40 0 0 1 80 0v76"/><path d="M360 150V60a60 60 0 0 1 120 0v90M380 150V64a40 40 0 0 1 80 0v86"/><path d="M720 150V60a60 60 0 0 1 120 0v90M740 150V64a40 40 0 0 1 80 0v86"/><path d="M1020 150V70a60 60 0 0 1 120 0v80M1040 150V74a40 40 0 0 1 80 0v76"/></g></svg></div>' +
      '<div class="hs9-parts">' + parts + '</div>' +
      '</div>' +
      '<div class="hs9-head"><svg class="hs9-trail" viewBox="0 0 320 70" focusable="false" aria-hidden="true"><path pathLength="1" d="M4 58C60 56 90 8 150 20S240 60 316 12"/></svg>' +
      '<span class="hs9-eye"><i></i>THE ROOM OF REQUIREMENT</span><h2 class="hs9-h" id="hs9T">পড়াশোনার জন্য আপনার নিজস্ব <em>জাদুকরী জায়গা</em></h2>' +
      '<p class="hs9-lead">পরিকল্পনা থেকে শুরু করে মনোযোগ, রিভিশন, নোট আর অগ্রগতি—আপনার পড়াশোনার প্রতিটি প্রয়োজনের জন্য রয়েছে একটি সম্পূর্ণ Student Hub। দরকার যা, Room of Requirement তা-ই হয়ে ওঠে।</p></div>' +
      '<div class="hs9-stage" data-hs9-stage><div class="hs9-lw"><div class="hs9-list" role="tablist" aria-orientation="vertical" aria-label="Student Hub-এর মূল টুল">' + tabs + '</div></div>' +
      '<div class="hs9-view"><i class="hs9-cn hs9-cn1"></i><i class="hs9-cn hs9-cn2"></i><i class="hs9-cn hs9-cn3"></i><i class="hs9-cn hs9-cn4"></i><div class="hs9-panels">' + panels + '</div></div></div>' +
      '<div class="hs9-cta"><img class="hs9-castle" src="assets/images/hp/castle.svg" alt="" loading="lazy" decoding="async" aria-hidden="true"><div class="hs9-portal" aria-hidden="true"></div><p class="hs9-cl">এক ক্লিকেই খুলে যাবে আপনার নিজস্ব স্টাডি জগৎ</p><a class="hs9-enter" href="#/hub"><span class="hs9-ring-b" aria-hidden="true"></span><span class="hs9-et">EXPLORE THE STUDENT HUB</span><span class="hs9-ea" aria-hidden="true">→</span></a><p class="hs9-cs">আপনার প্ল্যান, নোট ও অগ্রগতি এই ব্রাউজারেই সংরক্ষিত থাকে</p></div>' +
      '</div></div></section>';
  }

  function mountHub(sec, rm) {
    var tabs = [].slice.call(sec.querySelectorAll('.hs9-tab')), panels = [].slice.call(sec.querySelectorAll('.hs9-p')), list = sec.querySelector('.hs9-list'), view = sec.querySelector('.hs9-view');
    var n = tabs.length, cur = 0, vertical = function () { return window.matchMedia && window.matchMedia('(min-width:1000px)').matches; };
    function center(t) {
      if (vertical() || !list) return;
      var l = t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2;
      try { list.scrollTo({ left: l, behavior: rm ? 'auto' : 'smooth' }); } catch (e) { list.scrollLeft = l; }
    }
    function sel(i, focus) {
      i = (i + n) % n; if (i === cur) { if (focus) tabs[i].focus(); return; }
      tabs[cur].classList.remove('is-on'); tabs[cur].setAttribute('aria-selected', 'false'); tabs[cur].tabIndex = -1; panels[cur].classList.remove('is-on');
      cur = i;
      tabs[cur].classList.add('is-on'); tabs[cur].setAttribute('aria-selected', 'true'); tabs[cur].tabIndex = 0; panels[cur].classList.add('is-on');
      if (focus) tabs[cur].focus({ preventScroll: true });
      center(tabs[cur]);
    }
    /* auto-advance: every 5s, only while the stage is on screen and the tab is visible.
       Far from the section there is no timer, so nothing changes or animates. */
    var AUTO_MS = 5000, timer = 0, seen = false, stage = sec.querySelector('[data-hs9-stage]') || sec;
    function stop() { if (timer) { clearInterval(timer); timer = 0; } }
    function go() { stop(); if (rm || !seen || document.hidden) return; timer = setInterval(function () { sel(cur + 1); }, AUTO_MS); }
    if ('IntersectionObserver' in window) {
      var aio = new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v !== seen) { seen = v; go(); } }, { threshold: .3 });
      aio.observe(stage);
      cleanup.push(function () { aio.disconnect(); stop(); });
    }
    var avc = function () { go(); }; document.addEventListener('visibilitychange', avc);
    cleanup.push(function () { document.removeEventListener('visibilitychange', avc); });
    sec.addEventListener('focusin', function (e) { try { if (e.target.matches(':focus-visible')) stop(); } catch (x) { } });
    sec.addEventListener('focusout', function (e) { if (!sec.contains(e.relatedTarget)) go(); });
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { sel(i); go(); });
      b.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); sel(cur + 1, true); }
        else if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); sel(cur - 1, true); }
        else if (k === 'Home') { e.preventDefault(); sel(0, true); } else if (k === 'End') { e.preventDefault(); sel(n - 1, true); }
      });
    });
    /* desktop only: soft pointer glow + tiny 3D tilt on the preview frame */
    if (!rm && view && mql('(hover:hover) and (pointer:fine)').matches) {
      var raf = 0, px = 0, py = 0;
      var paint = function () { raf = 0; view.style.setProperty('--ry', ((px - .5) * 3.2).toFixed(2) + 'deg'); view.style.setProperty('--rx', ((.5 - py) * 2.6).toFixed(2) + 'deg'); view.style.setProperty('--mx', (px * 100).toFixed(1) + '%'); view.style.setProperty('--my', (py * 100).toFixed(1) + '%'); };
      var mv = function (e) { var r = view.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height; if (!raf) raf = requestAnimationFrame(paint); };
      var lv = function () { px = .5; py = .5; view.classList.remove('is-tilt'); if (!raf) raf = requestAnimationFrame(paint); };
      var en = function () { view.classList.add('is-tilt'); };
      view.addEventListener('pointermove', mv); view.addEventListener('pointerenter', en); view.addEventListener('pointerleave', lv);
      cleanup.push(function () { view.removeEventListener('pointermove', mv); view.removeEventListener('pointerenter', en); view.removeEventListener('pointerleave', lv); if (raf) cancelAnimationFrame(raf); });
    }
  }

  /* ---------- assemble ---------- */
  function render(p) {
    X = p.ctx || X || {};
    var secs = p.sections || [], byId = {}, out = '', s = stats();
    secs.forEach(function (x) { if (x && (x.id === 's-ayat-hadith' || x.id === 's-motivation')) byId[x.id] = x; });
    out += '<div class="hx-home" data-hx-home data-hx-live>';
    if (CFG.nw.onboarding) out += onboarding(s);
    if (CFG.nw.showcase) out += tour(s);
    if (CFG.nw.featureGrid || CFG.nw.utilityLinks) out += grid(s);
    if (CFG.nw.hubShowcase) out += hubShowcase();
    out += '</div>';
    out += '<div class="hx-home hx-home-b" data-hx-home data-hx-live>';
    if (CFG.nw.dailySpark) out += spark(byId);
    out += '</div>';
    return out;
  }

  /* ---------- behaviour ---------- */
  var cleanup = [];
  function teardown() { while (cleanup.length) { try { cleanup.pop()(); } catch (e) { } } }
  function mql(q) { return window.matchMedia ? window.matchMedia(q) : { matches: false }; }

  function countUp(el) {
    var end = +el.getAttribute('data-n'); if (!end) return;
    var t0 = null, dur = 1300;
    function f(t) { if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = bn(v); if (k < 1) requestAnimationFrame(f); }
    el.textContent = bn(0); requestAnimationFrame(f);
  }

  function mount(root) {
    teardown();
    var scope = root || document;
    var homes = scope.querySelectorAll('[data-hx-home]');
    if (!homes.length) return;
    var rm = mql('(prefers-reduced-motion: reduce)').matches, IO = 'IntersectionObserver' in window;
    [].forEach.call(homes, function (h) { h.classList.add('hx-armed'); });

    /* staggered scroll reveal (content stays visible if anything fails) */
    var rise = scope.querySelectorAll('.hx-home .hx-rise');
    function showAll() { [].forEach.call(rise, function (el) { el.classList.add('is-in'); }); }
    var stats = scope.querySelector('.hx-stats');
    if (rm || !IO) showAll();
    else {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px 80px 0px', threshold: .06 });
      [].forEach.call(rise, function (el) { io.observe(el); });
      var sw = setTimeout(function () { [].forEach.call(rise, function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight + 200) el.classList.add('is-in'); }); }, 900);
      var onScroll = function () { clearTimeout(sw); sw = setTimeout(function () { [].forEach.call(rise, function (el) { if (el.classList.contains('is-in')) return; var r = el.getBoundingClientRect(); if (r.top < innerHeight + 80) el.classList.add('is-in'); }); }, 120); };
      addEventListener('scroll', onScroll, { passive: true });
      cleanup.push(function () { io.disconnect(); clearTimeout(sw); removeEventListener('scroll', onScroll); });
      if (stats) {
        var cio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { [].forEach.call(stats.querySelectorAll('b[data-n]'), countUp); cio.disconnect(); } }, { threshold: .6 });
        cio.observe(stats); cleanup.push(function () { cio.disconnect(); });
      }
    }

    /* "live" blocks: loops only run while on screen, tab visible, motion allowed */
    var lives = scope.querySelectorAll('[data-hx-live]'), liveVis = new Map();
    function liveSync() { [].forEach.call(lives, function (el) { el.classList.toggle('is-live', !rm && !document.hidden && !!liveVis.get(el)); }); }
    if (IO) {
      var lio = new IntersectionObserver(function (es) { es.forEach(function (e) { liveVis.set(e.target, e.isIntersecting); }); liveSync(); }, { rootMargin: '80px 0px' });
      [].forEach.call(lives, function (el) { lio.observe(el); });
      cleanup.push(function () { lio.disconnect(); });
    }
    document.addEventListener('visibilitychange', liveSync);
    cleanup.push(function () { document.removeEventListener('visibilitychange', liveSync); });

    /* pointer-follow glow + soft tilt on feature tiles (fine pointers only) */
    var g = scope.querySelector('.hx-grid');
    if (g && !rm && mql('(hover:hover) and (pointer:fine)').matches) {
      var mv = function (e) {
        var t = e.target.closest && e.target.closest('.hx-tile'); if (!t) return;
        var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); t.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        t.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg'); t.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
      };
      var lv = function (e) { var t = e.target.closest && e.target.closest('.hx-tile'); if (t) { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); } };
      g.addEventListener('pointermove', mv); g.addEventListener('pointerout', lv);
      cleanup.push(function () { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerout', lv); });
    }

    var t = scope.querySelector('[data-hx-tour]');
    if (t) mountTour(t, rm, IO);
    [].forEach.call(scope.querySelectorAll('[data-hs9]'), function (s) { mountHub(s, rm); });
  }

  function mountTour(el, rm, IO) {
    var tabs = [].slice.call(el.querySelectorAll('.hx-tab')), panels = [].slice.call(el.querySelectorAll('.hx-panel'));
    var n = tabs.length, cur = 0, hold = false, vis = false, fine = mql('(hover:hover) and (pointer:fine)').matches;
    function smil(on) { var sv = panels[cur] && panels[cur].querySelectorAll('svg'); if (!sv) return; [].forEach.call(sv, function (s) { try { on ? s.unpauseAnimations() : s.pauseAnimations(); } catch (e) { } }); }
    function sync() {
      var off = !vis || document.hidden || rm;
      el.classList.toggle('is-off', off); el.classList.toggle('is-hold', hold); el.classList.toggle('is-static', rm);
      smil(!off);
    }
    function sel(i, focus) {
      i = (i + n) % n; if (i === cur) { if (focus) tabs[i].focus(); return; }
      tabs[cur].classList.remove('is-on'); tabs[cur].setAttribute('aria-selected', 'false'); tabs[cur].tabIndex = -1; panels[cur].classList.remove('is-on'); panels[cur].hidden = true;
      cur = i;
      tabs[cur].classList.add('is-on'); tabs[cur].setAttribute('aria-selected', 'true'); tabs[cur].tabIndex = 0; panels[cur].hidden = false; panels[cur].classList.add('is-on');
      if (focus) tabs[cur].focus();
      sync();
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { sel(i); });
      b.addEventListener('keydown', function (e) {
        var k = e.key; if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); sel(cur + 1, true); }
        else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); sel(cur - 1, true); }
        else if (k === 'Home') { e.preventDefault(); sel(0, true); } else if (k === 'End') { e.preventDefault(); sel(n - 1, true); }
      });
    });
    el.addEventListener('animationend', function (e) { if (e.animationName === 'hxTabFill' && e.target.closest('.hx-tab') === tabs[cur]) sel(cur + 1); });
    /* v144: hovering the box no longer pauses the auto-advance (keyboard focus still does) */
    el.addEventListener('focusin', function (e) { try { if (e.target.matches(':focus-visible')) { hold = true; sync(); } } catch (x) { } });
    el.addEventListener('focusout', function (e) { if (!el.contains(e.relatedTarget)) { hold = false; sync(); } });
    var vc = function () { sync(); }; document.addEventListener('visibilitychange', vc);
    cleanup.push(function () { document.removeEventListener('visibilitychange', vc); });
    if (IO) {
      var io = new IntersectionObserver(function (es) { vis = es[0].isIntersecting; sync(); }, { threshold: .25 });
      io.observe(el); cleanup.push(function () { io.disconnect(); });
    } else { vis = true; }
    sync();
  }

  window.GS_HOME = { config: CFG, on: function () { return CFG.useNewHomepage; }, render: render, mount: mount };
})();
