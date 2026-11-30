/* GOLDEN SNITCH — Homepage (everything BELOW the hero).
 * Renders: onboarding path · interactive feature tour · feature grid · utility links ·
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
    nw: Object.assign({ onboarding: true, showcase: true, featureGrid: true, utilityLinks: true, dailySpark: true }, U['new'] || {})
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

  /* ---------- assemble ---------- */
  function render(p) {
    X = p.ctx || X || {};
    var secs = p.sections || [], byId = {}, out = '', s = stats();
    secs.forEach(function (x) { if (x && (x.id === 's-ayat-hadith' || x.id === 's-motivation')) byId[x.id] = x; });
    out += '<div class="hx-home" data-hx-home data-hx-live>';
    if (CFG.nw.onboarding) out += onboarding(s);
    if (CFG.nw.showcase) out += tour(s);
    if (CFG.nw.featureGrid || CFG.nw.utilityLinks) out += grid(s);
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
