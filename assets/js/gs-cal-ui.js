/* Golden Snitch Student Hub — Calendar Planner (interface)
   Shell, Month / Week / Agenda views, daily panel, event editor, filters, settings,
   drag-and-drop (mouse + touch long-press), keyboard shortcuts and the planner-mode switcher.
   Other modules register actions on G.act[name] and call G.paint.* to refresh. */
(function () {
  'use strict';
  var G = window.GS_CAL; if (!G) return;
  var D = G.d, esc = D.esc, pad = D.pad, addD = D.addD, today = D.today;
  var P = G.paint = {};
  G.act = {}; G.chg = {}; G.inp = {};
  var ui = G.ui = { date: today(), cur: today(), panel: false, editor: null, sheet: '', desk: 'goals', rowMenu: '', agendaDays: 75 };
  var mq = window.matchMedia ? window.matchMedia('(max-width:720px)') : { matches: false };
  var isM = function () { return mq.matches; };
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var PALETTE = ['#5b8def', '#4aa3ff', '#36c28e', '#3fb38a', '#c58bff', '#9b7be0', '#e6c15a', '#f08a4b', '#d9665a', '#b3263e', '#e58bb6', '#8a94a8'];

  /* ───────── icons ───────── */
  var IC = {
    l: 'M15 5l-7 7 7 7', r: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.5 4.5L19 7.5',
    search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4', filter: 'M4 5h16l-6 8v6l-4-2v-4z', gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM4 12h2m12 0h2M12 4v2m0 12v2M6.3 6.3l1.4 1.4m8.6 8.6l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4',
    undo: 'M9 7L4 12l5 5M4 12h11a5 5 0 010 10h-3', redo: 'M15 7l5 5-5 5M20 12H9a5 5 0 000 10h3', edit: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', copy: 'M8 8h11v12H8zM5 16V4h11',
    play: 'M8 5l11 7-11 7z', clock: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    flame: 'M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z',
    cal: 'M5 6h14v14H5zM5 10h14M9 4v4M15 4v4', book: 'M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3zM8 4v13', hour: 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9', foot: 'M8 5c1.5 0 2 1.5 2 3s-.5 3-2 3-2-1.5-2-3 .5-3 2-3zM16 11c1.5 0 2 1.5 2 3s-.5 3-2 3-2-1.5-2-3 .5-3 2-3zM8 13v5M16 19v1',
    wand: 'M4 20l11-11M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 12l.7 1.3L21 14l-1.3.7L19 16l-.7-1.3L17 14l1.3-.7z', scroll: 'M6 4h11a2 2 0 012 2v12a2 2 0 01-2 2H8a2 2 0 01-2-2zM9 9h7M9 13h7', tgt: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8a4 4 0 100 8 4 4 0 000-8z',
    bell: 'M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20a2 2 0 004 0', dots: 'M5 12h.01M12 12h.01M19 12h.01', lock: 'M7 11h10v9H7zM9 11V8a3 3 0 016 0v3', repeat: 'M4 11V9a3 3 0 013-3h11l-3-3M20 13v2a3 3 0 01-3 3H6l3 3', move: 'M5 12h14M13 6l6 6-6 6', pin: 'M12 21s-6-5.5-6-10a6 6 0 0112 0c0 4.5-6 10-6 10zM12 8.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z', chart: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6'
  };
  var ic = function (n, cls) { return '<svg class="gc-i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + (IC[n] || '') + '"/></svg>'; };
  G.ic = ic; G.IC = IC;
  var btn = function (a, label, icon, extra, text) { return '<button type="button" class="gc-b ' + (extra || '') + '" data-gc="' + a + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' + (icon ? ic(icon) : '') + (text ? '<span>' + esc(text) + '</span>' : '') + '</button>'; };

  /* ───────── toast ───────── */
  var toastT = 0;
  G.toast = function (msg, kind, undo) {
    var t = document.getElementById('gcToast');
    if (!t) { t = document.createElement('div'); t.id = 'gcToast'; t.className = 'gc-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.className = 'gc-toast on ' + (kind || '');
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" data-gc="undo">Undo</button>' : '') + '<button type="button" class="x" data-gc="toast-x" aria-label="Dismiss">' + ic('x') + '</button>';
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, undo ? 6500 : 4200);
  };
  G.act['toast-x'] = function () { var t = document.getElementById('gcToast'); if (t) t.classList.remove('on'); };
  var announce = function (news) { if (news && news.length) setTimeout(function () { G.toast(news.join(' · '), 'ok'); }, 350); };
  G.announce = announce;

  /* ───────── mode switcher + shell ───────── */
  var hubBody = function () { return document.getElementById('hubBody'); };
  G.render = function (legacy) {
    G.legacy = legacy; if (G.prefs().view === 'week') G.setPref('view', 'month'); var m = G.prefs().mode === 'whole' ? 'whole' : 'cal';
    var sw = '<div class="gc-switch" role="tablist" aria-label="Monthly planner type"><button type="button" role="tab" aria-selected="' + (m === 'cal') + '" class="' + (m === 'cal' ? 'on' : '') + '" data-gc="mode" data-v="cal"><span class="gc-sn">1</span><span class="gc-st"><b>Calendar Planner</b><small>Month · Agenda, study tools &amp; Hogwarts magic</small></span></button>' +
      '<button type="button" role="tab" aria-selected="' + (m === 'whole') + '" class="' + (m === 'whole' ? 'on' : '') + '" data-gc="mode" data-v="whole"><span class="gc-sn">2</span><span class="gc-st"><b>Whole Month Planner</b><small>Your chapters &amp; tasks for the whole month</small></span></button></div>';
    if (m === 'whole') return sw + '<div class="gc-legacy">' + legacy() + '</div>';
    setTimeout(function () { P.layer(); if (G.afterMain) G.afterMain(); afterMount(); }, 0);
    return sw + shell();
  };
  G.act.mode = function (el) {
    var v = el.dataset.v === 'whole' ? 'whole' : 'cal'; if (G.prefs().mode === v) return;
    G.setPref('mode', v); var b = hubBody(); if (b && G.legacy) { b.innerHTML = G.render(G.legacy); afterMount(); window.scrollTo({ top: 0 }); }
  };
  function shell() {
    var h = G.prefs().house || '';
    return '<div class="gc" id="gcRoot" data-house="' + esc(h) + '" data-dens="' + esc(G.prefs().dens) + '"><div id="gcHead">' + head() + '</div><div id="gcTabs" class="gc-tabs" role="tablist" aria-label="Planner sections">' + tabs() + '</div><div id="gcDash" class="gc-dash">' + dash() + '</div><div id="gcMain">' + main() + '</div>' + (isM() && G.prefs().tab === 'cal' ? '<button type="button" class="gc-fab" data-gc="add" aria-label="Add event">' + ic('plus') + '</button>' : '') + '</div>';
  }
  function afterMount() { if (G.afterMount) G.afterMount(); }

  /* ───────── header, tabs, dashboard ───────── */
  function crest(h, size) {
    var c = { '': ['#162c4c', '#c5a15c'], gryffindor: ['#7a1f2b', '#d4a84b'], slytherin: ['#1d5a3f', '#c9d1d6'], ravenclaw: ['#1a2f66', '#b07a43'], hufflepuff: ['#f2c230', '#1b1b1b'] }[h || ''], L = G.HOUSES[h || ''].letter;
    return '<svg class="gc-crest" width="' + (size || 36) + '" height="' + (size || 36) + '" viewBox="0 0 40 46" aria-hidden="true"><path d="M3 4h34v22c0 9-8 15-17 18C11 41 3 35 3 26z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2.2"/><path d="M20 4v40" stroke="' + c[1] + '" stroke-width="1" opacity=".35"/><text x="20" y="29" text-anchor="middle" font-size="19" font-family="Georgia,serif" font-weight="700" fill="' + c[1] + '">' + L + '</text></svg>';
  }
  G.crest = crest;
  function head() {
    var pr = G.prefs(), H = G.HOUSES[pr.house || ''];
    var hp = ['', 'gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'].map(function (k) { return '<button type="button" class="gc-hbtn' + (pr.house === k ? ' on' : '') + '" data-gc="house" data-v="' + k + '" aria-pressed="' + (pr.house === k) + '" aria-label="' + G.HOUSES[k].name + (k ? ' house theme' : ' (default theme)') + '" title="' + G.HOUSES[k].name + '">' + crest(k, 24) + '</button>'; }).join('');
    return '<header class="gc-head"><div class="gc-brand">' + crest(pr.house, 44) + '<div><span class="gc-eyebrow">' + esc(H.name.toUpperCase()) + ' · STUDY CALENDAR</span><h2>The Hogwarts Planner</h2><p>' + esc(H.motto) + '</p></div></div>' +
      '<div class="gc-hright"><div class="gc-houses" role="group" aria-label="Choose your Hogwarts house">' + hp + '</div>' +
      '<button type="button" class="gc-pill" data-gc="tab" data-v="house" title="House Points">' + ic('star') + '<b>' + G.points() + '</b><small>points</small></button>' +
      '</div></header>';
  }
  var TABS = [['cal', 'cal', 'Calendar'], ['turner', 'hour', 'Time-Turner'], ['map', 'foot', 'Marauder’s Map'], ['house', 'star', 'House Points']];
  function tabs() { var t = G.prefs().tab; return TABS.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (t === x[0]) + '" class="gc-tab' + (t === x[0] ? ' on' : '') + '" data-gc="tab" data-v="' + x[0] + '">' + ic(x[1]) + '<span>' + x[2] + '</span></button>'; }).join(''); }
  function dash() {
    var c = ui.cur, y = c.slice(0, 7), from = y + '-01', to = y + '-' + pad(D.dim(+c.slice(0, 4), +c.slice(5, 7))), s = G.summary(from, to), nx = s.exams[0], ml = D.pd(from).toLocaleDateString('en-GB', { month: 'short' });
    var chip = function (v, l, cls, tip) { return '<div class="gc-stat ' + (cls || '') + '" title="' + esc(tip || l) + '"><b>' + v + '</b><small>' + l + '</small></div>'; };
    var exTxt = nx ? (G.daysTo(nx.date) === 0 ? 'Today' : G.daysTo(nx.date) + 'd') : '—';
    return chip(s.total, 'Tasks · ' + ml, '', 'Total tasks in ' + ml) + chip(s.done, 'Completed', 'ok') + chip(s.pending, 'Pending', '') +
      chip(exTxt, nx ? 'Next exam' : 'No exams', nx && G.daysTo(nx.date) <= 7 ? 'warn' : '', nx ? nx.title + ' · ' + D.valid(nx.date) : 'No upcoming examinations') + chip(G.hours(s.planned) + 'h', 'Planned', '') + chip(G.hours(s.actual) + 'h', 'Studied', 'ok') +
      '<div class="gc-stat gc-pct" title="Overall completion in ' + ml + '"><div class="gc-ring" style="--p:' + s.pct + '"><b>' + s.pct + '%</b></div><small>Done</small></div>' + chip(G.streak().now, 'Streak', '', 'Current study streak (days)') + chip(G.points(), 'House Points', 'gold');
  }
  P.head = function () { var e = document.getElementById('gcHead'); if (e) e.innerHTML = head(); var r = document.getElementById('gcRoot'); if (r) r.dataset.house = G.prefs().house || ''; var h = document.getElementById('gcLayer'); if (h) h.dataset.house = G.prefs().house || ''; };
  P.tabs = function () { var e = document.getElementById('gcTabs'); if (e) e.innerHTML = tabs(); };
  P.dash = function () { var e = document.getElementById('gcDash'); if (e) e.innerHTML = dash(); };
  P.main = function () { var e = document.getElementById('gcMain'); if (e) { e.innerHTML = main(); if (G.afterMain) G.afterMain(); } };
  P.layer = function () {
    var root = document.getElementById('gcRoot'), h = document.getElementById('gcLayer');
    if (!root) { if (h) h.remove(); return; }
    /* overlays live on <body> so they always sit above the site's fixed navigation */
    if (!h) { h = document.createElement('div'); h.id = 'gcLayer'; h.className = 'gc gc-host'; document.body.appendChild(h); }
    h.dataset.house = G.prefs().house || ''; h.dataset.dens = G.prefs().dens;
    var had = h.firstChild; h.innerHTML = layer(); root.classList.toggle('gc-lock', !!(ui.panel || ui.editor || ui.sheet) && isM());
    document.body.classList.toggle('gc-noscroll', !!(ui.panel || ui.editor || ui.sheet));
  };
  P.body = function () { var e = document.getElementById('gcBody'); if (e) { e.innerHTML = view(); var t = document.getElementById('gcTitle'); if (t) t.textContent = title(); var f = document.getElementById('gcFilt'); if (f) f.innerHTML = filtBar(); if (G.afterMain) G.afterMain(); } };
  P.all = function () { if (!document.getElementById('gcRoot')) return; P.head(); P.tabs(); P.dash(); P.main(); P.layer(); };
  G.on(function () { P.all(); });
  G.emitPaint = P.all;

  G.act.tab = function (el) { var v = el.dataset.v; var y = window.pageYOffset || document.documentElement.scrollTop || 0; G.setPref('tab', v); P.tabs(); P.main(); requestAnimationFrame(function () { window.scrollTo(0, y); }); };
  G.act.house = function (el) { G.setPref('house', el.dataset.v || ''); P.head(); P.main(); G.toast(G.HOUSES[el.dataset.v || ''].name + ' theme applied', 'ok'); };

  function main() {
    var t = G.prefs().tab;
    if (t === 'turner' && G.turnerHTML) return G.turnerHTML();
    if (t === 'map' && G.mapHTML) return G.mapHTML();
    if (t === 'house' && G.houseHTML) return G.houseHTML();
    return calTab();
  }

  /* ───────── calendar tab ───────── */
  function title() {
    var v = G.prefs().view, c = ui.cur;
    if (v === 'agenda') return 'Agenda';
    return D.pd(c).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }

  /* Existing Student Hub tools — linked, not duplicated */
  var HUBL = [['exam', 'flame', 'Exam Center', 'Countdowns, targets & board questions'], ['planner', 'cal', 'Study Planner', 'Daily, weekly & assignment plans'], ['revise', 'book', 'Revision & Practice', 'Syllabus tracker, flashcards, mistakes'], ['focus', 'hour', 'Focus & Study Room', 'Timers, stopwatch & study history'], ['progress', 'chart', 'Progress & Wellbeing', 'Results, habits & GPA']];
  G.hubLinks = function (title) {
    return '<div class="gc-hubl"><b>' + esc(title || 'Already in your Student Hub') + '</b><div>' + HUBL.map(function (h) { return '<a class="gc-b gsm" href="#/hub/' + h[0] + '" title="' + esc(h[3]) + '">' + ic(h[1]) + '<span>' + h[2] + '</span></a>'; }).join('') + '</div></div>';
  };
  function calTab() {
    var pr = G.prefs(), v = pr.view, nf = G.f.subj.length + G.f.cat.length + G.f.prio.length + (G.f.status !== 'all' ? 1 : 0) + (G.f.type ? 1 : 0);
    var seg = ['month', 'agenda'].map(function (k) { return '<button type="button" role="tab" aria-selected="' + (v === k) + '" class="' + (v === k ? 'on' : '') + '" data-gc="view" data-v="' + k + '">' + k[0].toUpperCase() + k.slice(1) + '</button>'; }).join('');
    return '<section class="gc-cal"><div class="gc-bar"><div class="gc-nav">' + btn('prev', 'Previous', 'l') + btn('next', 'Next', 'r') + '<button type="button" class="gc-b" data-gc="today">Today</button><h3 id="gcTitle" aria-live="polite">' + esc(title()) + '</h3></div>' +
      '<div class="gc-seg" role="tablist" aria-label="Calendar view">' + seg + '</div></div>' +
      '<div class="gc-bar gc-bar2"><label class="gc-search">' + ic('search') + '<input type="search" id="gcQ" style="border:0!important;background:none!important;box-shadow:none!important;padding:0!important;border-radius:0!important;outline:0" data-gc-in="q" placeholder="Search title, subject, topic…" value="' + esc(G.f.q) + '" aria-label="Search events" autocomplete="off"></label>' +
      '<div class="gc-tools">' + btn('filters', 'Filters', 'filter', nf ? 'on' : '', nf ? 'Filters · ' + nf : 'Filters') + btn('settings', 'Customise calendar', 'gear', '', 'Customise') + btn('undo', 'Undo (Ctrl+Z)', 'undo', G.canUndo() ? '' : 'dis') + btn('redo', 'Redo', 'redo', G.canRedo() ? '' : 'dis') + '<button type="button" class="gc-b pri gc-addb" data-gc="add">' + ic('plus') + '<span>Add event</span></button></div></div>' +
      '<div id="gcFilt">' + filtBar() + '</div><div class="gc-calwrap" id="gcBody">' + view() + '</div>' + (pr.legend ? legend() : '') + '</section>';
  }
  function filtBar() {
    if (!G.filtersOn()) return '';
    var n = G.range('2000-01-01', '2000-01-01').length;
    return '<div class="gc-filtbar"><span>' + ic('filter') + ' Filters are on — some events may be hidden.</span><button type="button" class="gc-b gsm" data-gc="clear-filters">Clear all</button></div>';
  }
  function legend() {
    var cs = G.cats().map(function (c) { return '<span class="gc-lg"><i style="--legend-dot:' + c.color + ';background:' + c.color + '"></i><span>' + esc(c.name) + '</span></span>'; }).join('');
    var ss = G.subjects().map(function (s) { return '<span class="gc-lg"><i class="sq" style="--legend-dot:' + s.color + ';background:' + s.color + '"></i><span>' + esc(s.name) + '</span></span>'; }).join('');
    return '<div class="gc-legend" aria-label="Calendar categories, subjects and markers">' +
      '<div class="gc-legend-panel gc-legend-categories"><h4>Categories</h4><div class="gc-legend-grid gc-category-grid">' + cs + '</div></div>' +
      '<div class="gc-legend-secondary">' +
      '<div class="gc-legend-panel"><h4>Subjects</h4><div class="gc-legend-grid gc-subject-grid">' + ss + '</div></div>' +
      '<div class="gc-legend-panel gc-legend-markers"><h4>Calendar markers</h4><div class="gc-legend-grid gc-marker-grid"><span class="gc-lg"><i class="blk"></i><span>Time block</span></span><span class="gc-lg"><i class="dn"></i><span>Completed</span></span></div></div>' +
      '</div></div>';
  }
  function view() { return G.prefs().view === 'agenda' ? agendaView() : monthView(); }

  var tip = function (x) { var parts = [x.start ? G.fmtT(x.start) + (x.end ? '–' + G.fmtT(x.end) : '') : 'All day', x.title, x.subject, G.cat(x.category).name, G.prio(x.priority).name + ' priority', x.location, x.done ? 'Completed' : '']; return parts.filter(Boolean).join(' · '); };
  function chip(x, mini) {
    var c = G.color(x);
    return '<div class="gc-chip' + (x.done ? ' done' : '') + (x.block ? ' blk' : '') + (x.category === 'exam' ? ' exam' : '') + '" draggable="true" tabindex="0" role="button" data-gc="open" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" style="--ec:' + c + '" title="' + esc(tip(x)) + '" aria-label="' + esc(tip(x)) + '">' + (x.block ? ic('lock', 'xs') : '') + (!mini && x.start ? '<small>' + G.fmtT(x.start) + '</small>' : '') + '<span>' + esc(x.title) + '</span>' + (x.isRec ? ic('repeat', 'xs') : '') + '</div>';
  }
  function monthView() {
    var pr = G.prefs(), c = ui.cur, y = +c.slice(0, 4), m = +c.slice(5, 7), first = y + '-' + pad(m) + '-01', last = y + '-' + pad(m) + '-' + pad(D.dim(y, m));
    var gs = D.ws(first, pr.ws), ge = addD(D.ws(last, pr.ws), 6), occs = G.range(gs, ge), by = {}, t = today(), sel = ui.date;
    occs.forEach(function (x) { (by[x.date] = by[x.date] || []).push(x); });
    var stats = {}; G.daily(gs, ge).forEach(function (d) { stats[d.date] = d; });
    var maxc = pr.dens === 'compact' ? 2 : 3;
    var head = ''; for (var i = 0; i < 7; i++) { var w = (pr.ws + i) % 7; head += '<div class="gc-wd" role="columnheader"><span>' + WD[w] + '</span></div>'; }
    var cells = '', rows = Math.round((D.dn(ge) - D.dn(gs) + 1) / 7);
    for (var d = gs; d <= ge; d = addD(d, 1)) {
      var list = by[d] || [], out = D.mk(d) !== D.mk(first), wk = [5, 6].indexOf(D.dow(d)) >= 0, s = stats[d] || {}, g = G.goalFor(d) * 60, pct = g ? Math.min(100, Math.round((s.actual || 0) / g * 100)) : 0, hasEx = list.some(function (x) { return x.category === 'exam'; });
      var dots = list.slice(0, 4).map(function (x) { return '<i style="background:' + G.color(x) + '"></i>'; }).join('');
      cells += '<div class="gc-cell' + (out ? ' out' : '') + (d === t ? ' today' : '') + (d === sel ? ' sel' : '') + (wk ? ' wke' : '') + (d < t ? ' past' : '') + '" role="gridcell" tabindex="0" data-gc="day" data-date="' + d + '" data-drop="' + d + '" aria-label="' + esc(G.fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + list.length + ' events') + '">' +
        '<div class="gc-cn"><span class="gc-num">' + +d.slice(8) + '</span>' + (hasEx ? '<span class="gc-ex" title="Examination">' + ic('flame', 'xs') + '</span>' : '') + (list.length > maxc ? '<span class="gc-cnt">' + list.length + '</span>' : '') + '<button type="button" class="gc-qa" data-gc="qadd" data-date="' + d + '" aria-label="Add event on ' + d + '" title="Add event">' + ic('plus', 'xs') + '</button></div>' +
        '<div class="gc-chips">' + list.slice(0, maxc).map(function (x) { return chip(x); }).join('') + '</div>' + (list.length > maxc ? '<button type="button" class="gc-more" data-gc="day" data-date="' + d + '" title="Show all ' + list.length + ' events">+' + (list.length - maxc) + ' more</button>' : '') +
        '<div class="gc-dots">' + dots + (list.length > 4 ? '<em>+</em>' : '') + '</div>' + (pct ? '<i class="gc-gbar" style="--p:' + pct + '%" title="Study goal ' + pct + '%"></i>' : '') + '</div>';
    }
    var upcoming = isM() ? upNext() : '';
    return '<div class="gc-month" role="grid" aria-label="Month calendar" style="--rows:' + rows + '"><div class="gc-wdrow" role="row">' + head + '</div><div class="gc-grid" role="rowgroup">' + cells + '</div></div>' + upcoming;
  }
  function upNext() {
    var t = today(), a = G.range(t, addD(t, 30)).filter(function (x) { return !x.done; }).slice(0, 5);
    if (!a.length) return '<div class="gc-upnext"><h4>Up next</h4><p class="gc-mut">Nothing scheduled — tap a date to plan something.</p></div>';
    return '<div class="gc-upnext"><h4>Up next</h4>' + a.map(function (x) { return row(x, true); }).join('') + '</div>';
  }

  /* week view */
  function weekView() {
    var pr = G.prefs(), ws = D.ws(ui.cur, pr.ws), days = []; for (var i = 0; i < 7; i++) days.push(addD(ws, i));
    var show = isM() ? [ui.date >= days[0] && ui.date <= days[6] ? ui.date : days[0]] : days;
    var hS = Math.max(0, Math.min(20, pr.hS | 0)), hE = Math.max(hS + 4, Math.min(24, pr.hE | 0 || 24)), HP = isM() ? 56 : 48, t = today();
    var occs = G.range(days[0], days[6]), by = {}; occs.forEach(function (x) { (by[x.date] = by[x.date] || []).push(x); });
    var stats = {}; G.daily(days[0], days[6]).forEach(function (d) { stats[d.date] = d; });
    var strip = isM() ? '<div class="gc-wstrip" role="tablist">' + days.map(function (d) { return '<button type="button" role="tab" aria-selected="' + (d === show[0]) + '" class="' + (d === show[0] ? 'on' : '') + (d === t ? ' td' : '') + '" data-gc="selday" data-date="' + d + '"><small>' + WD[D.dow(d)] + '</small><b>' + +d.slice(8) + '</b><i style="opacity:' + ((by[d] || []).length ? 1 : 0) + '"></i></button>'; }).join('') + '</div>' : '';
    var cols = show.length, tpl = '48px repeat(' + cols + ',minmax(0,1fr))';
    var hdr = '<div class="gc-wrow gc-whead" style="grid-template-columns:' + tpl + '"><div class="gc-wcorner"></div>' + show.map(function (d) {
      var s = stats[d] || {}, g = G.goalFor(d) * 60, p = g ? Math.min(100, Math.round((s.actual || 0) / g * 100)) : 0;
      return '<button type="button" class="gc-wh' + (d === t ? ' today' : '') + (d === ui.date ? ' sel' : '') + '" data-gc="day" data-date="' + d + '"><small>' + WD[D.dow(d)] + '</small><b>' + +d.slice(8) + '</b><span class="gc-mini"><i style="width:' + p + '%"></i></span></button>';
    }).join('') + '</div>';
    var allday = '<div class="gc-wrow gc-wall" style="grid-template-columns:' + tpl + '"><div class="gc-wcorner"><small>Any time</small></div>' + show.map(function (d) {
      return '<div class="gc-wacell" data-drop="' + d + '" data-date="' + d + '">' + (by[d] || []).filter(function (x) { return !x.start; }).map(function (x) { return chip(x, true); }).join('') + '</div>';
    }).join('') + '</div>';
    var hours = ''; for (var h = hS; h < hE; h++) hours += '<div class="gc-hr" style="height:' + HP + 'px"><small>' + G.fmtT(pad(h) + ':00') + '</small></div>';
    var now = new Date(), nm = now.getHours() * 60 + now.getMinutes();
    var colsH = show.map(function (d) {
      var list = (by[d] || []).filter(function (x) { return x.start; }), blocks = list.filter(function (x) { return x.block; }), norm = list.filter(function (x) { return !x.block; });
      var pos = function (x) { var s = D.tmin(x.start), e = D.tmin(x.end); if (e == null || e <= s) e = s + 60; return { s: s, e: Math.min(e, hE * 60), top: Math.max(0, (s - hS * 60)) * HP / 60, h: Math.max(22, (Math.min(e, hE * 60) - Math.max(s, hS * 60)) * HP / 60 - 2) }; };
      var bh = blocks.map(function (x) { var p = pos(x); return '<div class="gc-ev blk' + (x.done ? ' done' : '') + '" draggable="true" tabindex="0" role="button" data-gc="open" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" style="--ec:' + G.color(x) + ';top:' + p.top + 'px;height:' + p.h + 'px" title="' + esc(tip(x)) + '"><b>' + ic('lock', 'xs') + esc(x.title) + '</b><small>' + G.fmtT(x.start) + (x.end ? '–' + G.fmtT(x.end) : '') + '</small></div>'; }).join('');
      var items = norm.map(function (x) { var p = pos(x); p.x = x; return p; }).sort(function (a, b) { return a.s - b.s; }), clusters = [], cl = null, cend = 0;
      items.forEach(function (it) { if (!cl || it.s >= cend) { cl = []; clusters.push(cl); cend = 0; } cl.push(it); cend = Math.max(cend, it.e); });
      var eh = ''; clusters.forEach(function (c) { var colEnd = []; c.forEach(function (it) { var k = 0; while (colEnd[k] > it.s) k++; colEnd[k] = it.e; it.col = k; }); c.forEach(function (it) { it.n = colEnd.length; var x = it.x; eh += '<div class="gc-ev' + (x.done ? ' done' : '') + (x.category === 'exam' ? ' exam' : '') + '" draggable="true" tabindex="0" role="button" data-gc="open" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" style="--ec:' + G.color(x) + ';top:' + it.top + 'px;height:' + it.h + 'px;left:calc(' + (it.col / it.n * 100) + '% + 1px);width:calc(' + (100 / it.n) + '% - 3px)" title="' + esc(tip(x)) + '"><b>' + esc(x.title) + '</b><small>' + G.fmtT(x.start) + (x.end ? '–' + G.fmtT(x.end) : '') + (x.subject ? ' · ' + esc(x.subject) : '') + '</small></div>'; }); });
      var slots = ''; for (var hh = hS; hh < hE; hh++) slots += '<div class="gc-slot" style="height:' + HP + 'px" data-gc="slot" data-date="' + d + '" data-hour="' + hh + '"></div>';
      var nl = d === t && nm >= hS * 60 && nm < hE * 60 ? '<i class="gc-now" style="top:' + (nm - hS * 60) * HP / 60 + 'px"></i>' : '';
      return '<div class="gc-wcol' + (d === t ? ' today' : '') + '" data-dropcol="' + d + '" data-hs="' + hS + '" data-hp="' + HP + '">' + slots + bh + eh + nl + '</div>';
    }).join('');
    return strip + '<div class="gc-week"><div class="gc-wscroll" id="gcWScroll" data-hp="' + HP + '" data-hs="' + hS + '">' + hdr + allday + '<div class="gc-wrow gc-wbody" style="grid-template-columns:' + tpl + '"><div class="gc-hrs">' + hours + '</div>' + colsH + '</div></div></div>';
  }
  G.afterMain = function () {
    var s = document.getElementById('gcWScroll'); if (s && G.prefs().view === 'week' && !s._init) { s._init = 1; var hS = +s.dataset.hs, hp = +s.dataset.hp, now = new Date(), tgt = Math.max(0, ((today() === D.ws(today(), 0) || true) ? Math.max(7, Math.min(now.getHours() - 1, 18)) : 7) - hS) * hp; s.scrollTop = tgt; }
  };

  /* agenda view */
  function agendaView() {
    var t = today(), pr = G.prefs(), wEnd = addD(D.ws(t, pr.ws), 6), tm = addD(t, 1), to = addD(t, ui.agendaDays);
    var all = G.range(t, to), groups = [['Today', []], ['Tomorrow', []], ['This week', []], ['Upcoming', []]];
    all.forEach(function (x) {
      if (x.date === t) groups[0][1].push(x); else if (x.date === tm) groups[1][1].push(x); else if (x.date <= wEnd) groups[2][1].push(x); else groups[3][1].push(x);
    });
    var h = '<div class="gc-agenda">', any = false;
    groups.forEach(function (g) {
      if (!g[1].length && g[0] !== 'Today') return; any = any || g[1].length > 0;
      h += '<section class="gc-ag ' + g[0].replace(' ', '').toLowerCase() + '"><h4>' + g[0] + '<small>' + g[1].length + '</small></h4>' + (g[1].length ? g[1].map(function (x, i, a) { var nd = i === 0 || a[i - 1].date !== x.date; return (nd && g[0] !== 'Today' ? '<div class="gc-agd' + (x.date === ui.date ? ' sel' : '') + '">' + G.fmtDate(x.date, { weekday: 'long', day: 'numeric', month: 'long' }) + '</div>' : '') + row(x); }).join('') : '<p class="gc-mut">Nothing scheduled for today. <button type="button" class="gc-link" data-gc="qadd" data-date="' + t + '">Plan something</button></p>') + '</section>';
    });
    if (!any && !G.filtersOn()) h += '<p class="gc-empty">' + ic('cal', 'glg') + '<span>Your calendar is clear. Add a study session, assignment or exam to begin.</span></p>';
    if (G.filtersOn() && !any) h += '<p class="gc-empty">' + ic('search', 'glg') + '<span>No events match your search or filters.</span></p>';
    h += '<div class="gc-agmore"><button type="button" class="gc-b" data-gc="agenda-more">Show 60 more days</button></div></div>';
    return h;
  }
  G.act['agenda-more'] = function () { ui.agendaDays += 60; P.body(); };

  /* shared event row (panel, agenda, up-next) */
  function row(x, slim) {
    var c = G.color(x), cat = G.cat(x.category), pr = G.prio(x.priority), key = x.key;
    var meta = [x.start ? G.fmtT(x.start) + (x.end ? '–' + G.fmtT(x.end) : '') : 'Any time', x.subject, cat.name].filter(Boolean).map(esc).join(' · ');
    var sm = ui.rowMenu === key ? '<div class="gc-rmenu"><button type="button" data-gc="mv" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" data-d="1">Tomorrow</button><button type="button" data-gc="mv" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" data-d="7">Next week</button><label>Pick date <input type="date" value="' + x.date + '" data-gc-chg="mvdate" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" aria-label="Move to date"></label></div>' : '';
    return '<div class="gc-row' + (x.done ? ' done' : '') + (x.block ? ' blk' : '') + '" style="--ec:' + c + '" data-key="' + esc(key) + '"><button type="button" class="gc-chk' + (x.done ? ' on' : '') + '" data-gc="toggle" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" role="checkbox" aria-checked="' + !!x.done + '" aria-label="' + (x.done ? 'Mark pending: ' : 'Mark complete: ') + esc(x.title) + '">' + (x.done ? ic('check') : '') + '</button>' +
      '<div class="gc-rb" draggable="true" tabindex="0" role="button" data-gc="open" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '"><b>' + (x.block ? ic('lock', 'xs') : '') + esc(x.title) + '</b><small>' + meta + '</small><span class="gc-tags"><span class="gc-pr" style="--pc:' + pr.color + '">' + pr.name + '</span>' + (x.isRec ? '<span class="gc-tg">' + ic('repeat', 'xs') + 'Repeats</span>' : '') + (x.topic ? '<span class="gc-tg">' + esc(x.topic) + '</span>' : '') + '</span></div>' +
      (slim ? '' : '<div class="gc-ra">' +  '<button type="button" class="gc-ib" data-gc="open" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" aria-label="Edit" title="Edit">' + ic('edit') + '</button><button type="button" class="gc-ib" data-gc="dup" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" aria-label="Duplicate" title="Duplicate">' + ic('copy') + '</button><button type="button" class="gc-ib" data-gc="rowmenu" data-key="' + esc(key) + '" aria-label="Move or reschedule" title="Move / reschedule">' + ic('move') + '</button><button type="button" class="gc-ib dng" data-gc="del" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" aria-label="Delete" title="Delete">' + ic('trash') + '</button></div>') + sm + '</div>';
  }
  G.row = row;

  /* ───────── layers: daily panel, editor, sheets ───────── */
  function layer() { return (ui.panel ? panel() : '') + (ui.sheet === 'filters' ? filterSheet() : '') + (ui.sheet === 'settings' ? settingsSheet() : '') + (ui.editor ? editor() : ''); }
  function panel() {
    var d = ui.date, t = today(), all = G.occ(d, d), vis = all.filter(G.match), hid = all.length - vis.length, s = G.daily(d, d)[0], g = G.goalFor(d) * 60, pct = g ? Math.min(100, Math.round(s.actual / g * 100)) : 0;
    var timed = vis.filter(function (x) { return x.start && !x.done && !x.block; }), any = vis.filter(function (x) { return !x.start && !x.done && !x.block; }), blocks = vis.filter(function (x) { return x.block && !x.done; }), done = vis.filter(function (x) { return x.done; });
    var sess = G.sessionsOn(d), dls = G.occ(addD(d, 1), addD(d, 7)).filter(function (x) { return !x.done && (x.category === 'exam' || x.category === 'assignment' || x.category === 'deadline'); }).slice(0, 4);
    var sec = function (h, a, cls) { return a.length ? '<section class="gc-ps ' + (cls || '') + '"><h5>' + h + '<small>' + a.length + '</small></h5>' + a.map(function (x) { return row(x); }).join('') + '</section>' : ''; };
    var label = G.fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return '<div class="gc-scrim" data-gc="close-panel"></div><aside class="gc-panel" role="dialog" aria-modal="true" aria-label="Daily schedule for ' + esc(label) + '"><div class="gc-grab" aria-hidden="true"></div>' +
      '<header class="gc-ph"><div><span class="gc-eyebrow">' + (d === t ? 'TODAY' : d < t ? 'PAST DAY' : G.daysTo(d) === 1 ? 'TOMORROW' : 'DAILY SCHEDULE') + '</span><h3>' + esc(label) + '</h3></div><div class="gc-phb">' + btn('pday-prev', 'Previous day', 'l') + btn('pday-next', 'Next day', 'r') + btn('close-panel', 'Close', 'x') + '</div></header>' +
      '<div class="gc-pbody"><div class="gc-prog"><div class="gc-ring big" style="--p:' + pct + '"><b>' + pct + '%</b></div><div><b>Study progress</b><p>' + G.fmtMin(s.actual) + ' studied · ' + G.fmtMin(s.planned) + ' planned</p><p class="gc-mut">' + (g ? (s.actual >= g ? 'Goal reached — splendid work!' : G.fmtMin(g - s.actual) + ' left to reach your ' + G.hours(g) + 'h goal') : 'No study goal set for this day') + '</p>' +
      '<label class="gc-goal">Goal <input type="number" min="0" max="16" step="0.5" value="' + G.hours(g) + '" data-gc-chg="daygoal" aria-label="Daily study goal in hours"> hours</label></div></div>' +
      '<div class="gc-quick"><button type="button" class="gc-b pri gsm" data-gc="qadd" data-date="' + d + '">' + ic('plus') + 'Event</button><button type="button" class="gc-b gsm" data-gc="qk" data-k="study" data-date="' + d + '">Study session</button><button type="button" class="gc-b gsm" data-gc="qk" data-k="assignment" data-date="' + d + '">Assignment</button><button type="button" class="gc-b gsm" data-gc="qk" data-k="exam" data-date="' + d + '">Exam</button><button type="button" class="gc-b gsm" data-gc="qk" data-k="block" data-date="' + d + '">Time block</button></div>' +
      (hid ? '<p class="gc-mut gc-hid">' + hid + ' event' + (hid > 1 ? 's' : '') + ' hidden by filters. <button type="button" class="gc-link" data-gc="clear-filters">Show all</button></p>' : '') +
      sec('Scheduled', timed) + sec('Deadlines &amp; any-time tasks', any) + sec('Reserved time blocks', blocks, 'blk') + sec('Completed', done, 'done') +
      (!vis.length ? '<p class="gc-empty gsm">' + ic('cal', 'glg') + '<span>Nothing planned for this day.</span></p>' : '') +
      (sess.length ? '<section class="gc-ps"><h5>Focus sessions<small>' + sess.length + '</small></h5>' + sess.map(function (x) { return '<div class="gc-sess">' + ic('hour', 'xs') + '<b>' + x.min + ' min</b> ' + esc(x.subject || 'Study') + (x.topic ? ' · ' + esc(x.topic) : '') + '</div>'; }).join('') + '</section>' : '') +
      (dls.length ? '<section class="gc-ps"><h5>Coming up this week</h5>' + dls.map(function (x) { return '<div class="gc-sess">' + ic('flame', 'xs') + '<b>' + G.fmtDate(x.date, { weekday: 'short', day: 'numeric', month: 'short' }) + '</b> ' + esc(x.title) + '</div>'; }).join('') + '</section>' : '') +
      '<div class="gc-pf"><button type="button" class="gc-b" data-gc="tab" data-v="map" data-go="map">' + ic('foot') + 'Open Marauder’s Map</button></div></div></aside>';
  }
  G.act['close-panel'] = function () { ui.panel = false; ui.rowMenu = ''; P.layer(); };
  G.act['pday-prev'] = function () { ui.date = addD(ui.date, -1); syncCur(); P.layer(); P.body(); };
  G.act['pday-next'] = function () { ui.date = addD(ui.date, 1); syncCur(); P.layer(); P.body(); };
  function syncCur() { if (G.prefs().view === 'month' && D.mk(ui.date) !== D.mk(ui.cur)) ui.cur = ui.date; else if (G.prefs().view === 'week' && D.ws(ui.date, G.prefs().ws) !== D.ws(ui.cur, G.prefs().ws)) ui.cur = ui.date; P.dash(); var t = document.getElementById('gcTitle'); if (t) t.textContent = title(); }
  G.act.day = function (el) { var d = el.dataset.date; if (!d) return; ui.date = d; ui.rowMenu = ''; ui.panel = true; P.layer(); P.body(); focusPanel(); };
  function focusPanel() { setTimeout(function () { var c = document.querySelector('.gc-panel .gc-phb .gc-b:last-child'); if (c) c.focus({ preventScroll: true }); }, 30); }
  G.act.selday = function (el) { ui.date = el.dataset.date; P.body(); P.dash(); };
  G.act.qadd = function (el) { openEditor({ date: el.dataset.date || ui.date }); };
  G.act.slot = function (el) { var h = +el.dataset.hour; openEditor({ date: el.dataset.date, start: D.minT(h * 60), end: D.minT(Math.min(1439, h * 60 + 60)) }); };
  G.act.add = function () { openEditor({ date: ui.date }); };
  G.act.qk = function (el) {
    var k = el.dataset.k, d = el.dataset.date || ui.date;
    if (k === 'block') return openEditor({ date: d, block: 1, category: 'study', start: '17:00', end: '19:00', title: 'Study block' });
    openEditor({ date: d, category: k, start: k === 'exam' ? '10:00' : k === 'study' ? '17:00' : '', end: k === 'exam' ? '13:00' : k === 'study' ? '18:00' : '' });
  };
  G.act.toggle = function (el) {
    var r = G.toggle(el.dataset.eid, el.dataset.orig); if (!r) return;
    var x = G.occOf(el.dataset.eid, el.dataset.orig); announce(r.news);
    if (r.done) G.toast('Completed “' + (x && x.title) + '”', 'ok', true);
  };
  G.act.dup = function (el) { var id = G.duplicate(el.dataset.eid, el.dataset.orig); if (id) G.toast('Duplicated — find the copy on the same day.', 'ok', true); };
  G.act.rowmenu = function (el) { ui.rowMenu = ui.rowMenu === el.dataset.key ? '' : el.dataset.key; P.layer(); P.body(); if (G.prefs().tab !== 'cal') P.main(); };
  G.act.mv = function (el) { var x = G.occOf(el.dataset.eid, el.dataset.orig); if (!x) return; var nd = addD(x.date, +el.dataset.d); ui.rowMenu = ''; if (G.move(el.dataset.eid, el.dataset.orig, nd)) G.toast('Moved to ' + G.fmtDate(nd, { weekday: 'short', day: 'numeric', month: 'short' }), 'ok', true); };
  G.chg.mvdate = function (el) { if (D.valid(el.value)) { ui.rowMenu = ''; if (G.move(el.dataset.eid, el.dataset.orig, el.value)) G.toast('Rescheduled to ' + G.fmtDate(el.value), 'ok', true); } };
  G.chg.daygoal = function (el) { G.setGoal(ui.date, parseFloat(el.value)); G.announce(G.evalGoals()); };
  G.act.del = function (el) {
    var x = G.occOf(el.dataset.eid, el.dataset.orig); if (!x) return;
    if (x.isRec) { ui.sheet = ''; ui.editor = { mode: 'delete', eid: x.eid, orig: x.orig, title: x.title }; P.layer(); return; }
    G.remove(x.eid, 'all', x.orig); G.toast('Deleted “' + x.title + '”', '', true);
  };

  /* toolbar */
  G.act.prev = function () { step(-1); }; G.act.next = function () { step(1); };
  function step(n) {
    var v = G.prefs().view;
    if (v === 'month') { var d = D.pd(ui.cur); d.setDate(1); d.setMonth(d.getMonth() + n); ui.cur = D.dk(d); ui.date = ui.cur === D.mk(today()) + '-01' && D.mk(ui.cur) === D.mk(today()) ? today() : ui.cur; }
    else ui.cur = addD(ui.cur, 30 * n);
    P.body(); P.dash(); var t = document.getElementById('gcTitle'); if (t) t.textContent = title();
  }
  G.act.today = function () { ui.cur = today(); ui.date = today(); P.body(); P.dash(); P.layer(); var t = document.getElementById('gcTitle'); if (t) t.textContent = title(); };
  G.act.view = function (el) { var v = el.dataset.v === 'agenda' ? 'agenda' : 'month'; G.setPref('view', v); ui.cur = ui.date; P.main(); P.dash(); };
  G.act.undo = function () { var l = G.undo(); if (l) { G.toast('Undid: ' + l, 'ok'); G.emit('data'); } else G.toast('Nothing to undo.'); };
  G.act.redo = function () { var l = G.redo(); if (l) { G.toast('Redid: ' + l, 'ok'); G.emit('data'); } };
  G.act.filters = function () { ui.sheet = 'filters'; ui.panel = false; P.layer(); };
  G.act.settings = function () { ui.sheet = 'settings'; ui.panel = false; P.layer(); };
  G.act['close-sheet'] = function () { ui.sheet = ''; P.layer(); };
  G.act['clear-filters'] = function () { G.f = { q: '', subj: [], cat: [], prio: [], status: 'all', type: '' }; G.filtersChanged(); };
  G.filtersChanged = function () { G.f = G.f; var q = document.getElementById('gcQ'); if (q) q.value = G.f.q; P.main(); P.layer(); };
  var qT = 0;
  G.inp.q = function (el) { clearTimeout(qT); qT = setTimeout(function () { G.f.q = el.value; P.body(); }, 140); };

  function checks(name, items, sel) { return items.map(function (i) { return '<label class="gc-chkp"><input type="checkbox" name="' + name + '" value="' + esc(i[0]) + '"' + (sel.indexOf(i[0]) >= 0 ? ' checked' : '') + '><span>' + (i[2] ? '<i style="background:' + i[2] + '"></i>' : '') + esc(i[1]) + '</span></label>'; }).join(''); }
  function filterSheet() {
    var f = G.f, rad = function (n, v, l) { return '<label class="gc-chkp"><input type="radio" name="' + n + '" value="' + v + '"' + ((n === 'fs' ? f.status : f.type) === v ? ' checked' : '') + '><span>' + l + '</span></label>'; };
    return '<div class="gc-scrim" data-gc="close-sheet"></div><div class="gc-modal" role="dialog" aria-modal="true" aria-label="Filters"><div class="gc-grab" aria-hidden="true"></div><header class="gc-mh"><h3>Filter events</h3>' + btn('close-sheet', 'Close', 'x') + '</header><form id="gcFilterForm" class="gc-mbody" data-gc-form="filters" onsubmit="return false"><fieldset><legend>Subjects</legend>' + checks('fsub', G.subjects().map(function (s) { return [s.name, s.name, s.color]; }), f.subj) + '</fieldset>' +
      '<fieldset><legend>Categories</legend>' + checks('fcat', G.cats().map(function (c) { return [c.id, c.name, c.color]; }), f.cat) + '</fieldset><fieldset><legend>Priority</legend>' + checks('fpri', G.PRIO.map(function (p) { return [p.id, p.name, p.color]; }), f.prio) + '</fieldset>' +
      '<fieldset><legend>Status</legend>' + rad('fs', 'all', 'All') + rad('fs', 'pending', 'Pending') + rad('fs', 'done', 'Completed') + '</fieldset><fieldset><legend>Quick type</legend>' + rad('ft', '', 'Everything') + rad('ft', 'exam', 'Examinations') + rad('ft', 'assignment', 'Assignments &amp; homework') + '</fieldset>' +
      '<div class="gc-mf"><button type="button" class="gc-b" data-gc="clear-filters">Clear all</button><button type="button" class="gc-b pri" data-gc="close-sheet">Done</button></div></form></div>';
  }
  G.chg.filters = function (el) {
    var f = document.getElementById('gcFilterForm'); if (!f) return; var fd = new FormData(f);
    G.f.subj = fd.getAll('fsub'); G.f.cat = fd.getAll('fcat'); G.f.prio = fd.getAll('fpri'); G.f.status = fd.get('fs') || 'all'; G.f.type = fd.get('ft') || '';
    P.body(); var b = document.querySelector('[data-gc="filters"]'); if (b) { var n = G.f.subj.length + G.f.cat.length + G.f.prio.length + (G.f.status !== 'all' ? 1 : 0) + (G.f.type ? 1 : 0); b.classList.toggle('on', !!n); b.querySelector('span').textContent = n ? 'Filters · ' + n : 'Filters'; }
  };

  function settingsSheet() {
    var pr = G.prefs(), S = G.S(), sel = function (name, opts, v) { return '<select name="' + name + '" class="gc-in">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    var hrs = []; for (var i = 0; i <= 24; i++) hrs.push([i, pad(i) + ':00']);
    var custS = S.subjects.map(function (s) { return '<span class="gc-tg"><i style="background:' + s.color + '"></i>' + esc(s.name) + '<button type="button" data-gc="rm-subj" data-v="' + esc(s.name) + '" aria-label="Remove ' + esc(s.name) + '">' + ic('x', 'xs') + '</button></span>'; }).join('') || '<span class="gc-mut">None yet</span>';
    var custC = S.cats.map(function (c) { return '<span class="gc-tg"><i style="background:' + c.color + '"></i>' + esc(c.name) + '<button type="button" data-gc="rm-cat" data-v="' + esc(c.id) + '" aria-label="Remove ' + esc(c.name) + '">' + ic('x', 'xs') + '</button></span>'; }).join('') || '<span class="gc-mut">None yet</span>';
    return '<div class="gc-scrim" data-gc="close-sheet"></div><div class="gc-modal" role="dialog" aria-modal="true" aria-label="Customise calendar"><div class="gc-grab" aria-hidden="true"></div><header class="gc-mh"><h3>Customise calendar</h3>' + btn('close-sheet', 'Close', 'x') + '</header><form id="gcSetForm" class="gc-mbody" data-gc-form="settings" onsubmit="return false"><div class="gc-fgrid">' +
      '<label class="gc-f">Week starts on' + sel('ws', [[6, 'Saturday'], [0, 'Sunday'], [1, 'Monday']], pr.ws) + '</label><label class="gc-f">Month cell size' + sel('dens', [['comfy', 'Comfortable'], ['compact', 'Compact']], pr.dens) + '</label>' +
      '<label class="gc-f">Time format' + sel('t24', [[0, '12-hour (9:30am)'], [1, '24-hour (09:30)']], pr.t24) + '</label>' +
      '<label class="gc-f">Daily study goal (hours)<input class="gc-in" type="number" name="gd" min="0" max="16" step="0.5" value="' + S.goals.daily + '"></label><label class="gc-f">Weekly study goal (hours)<input class="gc-in" type="number" name="gw" min="0" max="100" step="1" value="' + S.goals.weekly + '"></label></div>' +
      '<label class="gc-sw"><input type="checkbox" name="legend"' + (pr.legend ? ' checked' : '') + '><span>Show colour legend</span></label><label class="gc-sw"><input type="checkbox" name="showDone"' + (pr.showDone ? ' checked' : '') + '><span>Show completed events on the calendar</span></label>' +
      '<fieldset><legend>Your subjects</legend><div class="gc-tgs">' + custS + '</div><div class="gc-inl"><input class="gc-in" id="gcNS" placeholder="New subject, e.g. English" maxlength="40"><input type="color" id="gcNSC" value="#e6c15a" aria-label="Subject colour"><button type="button" class="gc-b gsm" data-gc="add-subj">Add</button></div></fieldset>' +
      '<fieldset><legend>Your categories</legend><div class="gc-tgs">' + custC + '</div><div class="gc-inl"><input class="gc-in" id="gcNC" placeholder="New category, e.g. Lab report" maxlength="40"><input type="color" id="gcNCC" value="#d6b25e" aria-label="Category colour"><label class="gc-sw gsm"><input type="checkbox" id="gcNCS"><span>counts as study time</span></label><button type="button" class="gc-b gsm" data-gc="add-cat">Add</button></div></fieldset>' +
      '<div class="gc-mf"><button type="button" class="gc-b pri" data-gc="close-sheet">Done</button></div></form></div>';
  }
  G.chg.settings = function () {
    var f = document.getElementById('gcSetForm'); if (!f) return; var fd = new FormData(f), pr = G.prefs(), S = G.S();
    pr.ws = +fd.get('ws'); pr.dens = fd.get('dens'); pr.t24 = +fd.get('t24'); pr.legend = fd.get('legend') ? 1 : 0; pr.showDone = fd.get('showDone') ? 1 : 0;
    S.goals.daily = Math.max(0, Math.min(16, parseFloat(fd.get('gd')) || 0)); S.goals.weekly = Math.max(0, Math.min(100, parseFloat(fd.get('gw')) || 0));
    G.save(); var r = document.getElementById('gcRoot'); if (r) r.dataset.dens = pr.dens; P.dash(); P.main();
  };
  G.act['add-subj'] = function () { var n = document.getElementById('gcNS'); if (n && n.value.trim()) { G.addSubject(n.value, document.getElementById('gcNSC').value); P.layer(); } };
  G.act['add-cat'] = function () { var n = document.getElementById('gcNC'); if (n && n.value.trim()) { G.addCat(n.value, document.getElementById('gcNCC').value, document.getElementById('gcNCS').checked); P.layer(); } };
  G.act['rm-subj'] = function (el) { G.removeSubject(el.dataset.v); P.layer(); };
  G.act['rm-cat'] = function (el) { G.removeCat(el.dataset.v); P.layer(); P.body(); };

  /* ───────── event editor ───────── */
  var CUR = { Physics: 'পদার্থবিজ্ঞান', Chemistry: 'রসায়ন', 'Higher Mathematics': 'উচ্চতর গণিত' };
  G.chaptersFor = function (subject) {
    var C = window.CL_HUBCORE && window.CL_HUBCORE.CURRICULUM, out = []; if (!C || !CUR[subject]) return out;
    Object.keys(C).forEach(function (k) { if (k.indexOf(CUR[subject]) === 0) out = out.concat(C[k]); }); return out;
  };
  function openEditor(o) {
    o = o || {}; ui.panel = false; ui.sheet = ''; var x = o.eid ? G.occOf(o.eid, o.orig) : null;
    if (o.eid && !x) return;
    var d = x ? Object.assign({}, x) : { id: D.uid('ev'), date: o.date || ui.date, start: o.start || '', end: o.end || '', title: o.title || '', category: o.category || 'study', subject: o.subject || '', priority: 'medium', block: o.block ? 1 : 0, rec: { f: 'none' } };
    ui.editor = { mode: x ? 'edit' : 'new', eid: x ? x.eid : null, orig: x ? x.orig : null, d: d, err: '' }; P.layer();
    setTimeout(function () { var t = document.getElementById('gcF_title'); if (t) { t.focus({ preventScroll: true }); if (!x) t.select(); } syncEditor(); }, 40);
  }
  G.openEditor = openEditor;
  G.act.open = function (el) { openEditor({ eid: el.dataset.eid, orig: el.dataset.orig }); };
  function editor() {
    var ed = ui.editor;
    if (ed.mode === 'delete') return '<div class="gc-scrim" data-gc="close-editor"></div><div class="gc-modal gsm" role="alertdialog" aria-modal="true" aria-label="Delete repeating event"><header class="gc-mh"><h3>Delete repeating event</h3>' + btn('close-editor', 'Close', 'x') + '</header><div class="gc-mbody"><p><b>“' + esc(ed.title) + '”</b> repeats. What would you like to delete?</p>' +
      '<div class="gc-stack"><button type="button" class="gc-b" data-gc="del-go" data-s="this">Only this event</button><button type="button" class="gc-b" data-gc="del-go" data-s="future">This and following events</button><button type="button" class="gc-b dng" data-gc="del-go" data-s="all">The entire series</button></div></div></div>';
    var d = ed.d, rec = d.rec || { f: 'none' }, isNew = ed.mode === 'new', isRec = G.isRec(d) && !isNew, cats = G.cats(), subs = G.subjects();
    var recP = rec.f === 'none' || !rec.f ? 'none' : rec.c || (rec.n || 1) > 1 || (rec.f === 'weekly' && rec.d && rec.d.length > 1) ? 'custom' : rec.f;
    var recU = rec.f === 'weekly' ? 'weeks' : rec.f === 'monthly' ? 'months' : 'days', sw = ['', ''].concat(PALETTE);
    var curC = d.color || '';
    var swatches = '<label class="gc-sw-c def"><input type="radio" name="color" value=""' + (!curC ? ' checked' : '') + '><i title="Default colour"></i></label>' + PALETTE.map(function (c) { return '<label class="gc-sw-c"><input type="radio" name="color" value="' + c + '"' + (curC === c ? ' checked' : '') + '><i style="background:' + c + '" title="' + c + '"></i></label>'; }).join('') + '<label class="gc-sw-c"><input type="radio" name="color" value="custom"' + (curC && PALETTE.indexOf(curC) < 0 ? ' checked' : '') + '><input type="color" name="colorc" value="' + (curC && /^#[0-9a-f]{6}$/i.test(curC) ? curC : '#e6c15a') + '" aria-label="Custom colour"></label>';
    var wdChips = [0, 1, 2, 3, 4, 5, 6].map(function (i) { var on = (rec.d && rec.d.length ? rec.d : [D.dow(d.date)]).indexOf(i) >= 0; return '<label class="gc-chkp"><input type="checkbox" name="recd" value="' + i + '"' + (on ? ' checked' : '') + '><span>' + WD[i] + '</span></label>'; }).join('');
    var endM = rec.until ? 'until' : rec.cnt ? 'count' : 'never';
    var scope = isRec ? '<fieldset class="gc-scope"><legend>This is a repeating event — apply changes to:</legend><label class="gc-chkp"><input type="radio" name="scope" value="this" data-gc-chg="ed-sync" checked><span>This event only</span></label><label class="gc-chkp"><input type="radio" name="scope" value="future" data-gc-chg="ed-sync"><span>This and following</span></label><label class="gc-chkp"><input type="radio" name="scope" value="all" data-gc-chg="ed-sync"><span>Entire series</span></label></fieldset>' : '';
    return '<div class="gc-scrim" data-gc="close-editor"></div><div class="gc-modal wide" role="dialog" aria-modal="true" aria-label="' + (isNew ? 'New event' : 'Edit event') + '"><div class="gc-grab" aria-hidden="true"></div><header class="gc-mh"><h3>' + (isNew ? 'New event' : 'Edit event') + (d.moved ? ' <small>(moved from ' + d.orig + ')</small>' : '') + '</h3>' + btn('close-editor', 'Close', 'x') + '</header>' +
      '<form id="gcForm" class="gc-mbody" data-gc-form="editor" novalidate autocomplete="off"><div id="gcErr" class="gc-err" role="alert">' + esc(ed.err) + '</div>' + scope +
      '<label class="gc-f wide">Title<input class="gc-in" id="gcF_title" name="title" maxlength="140" required value="' + esc(d.title) + '" placeholder="e.g. Vectors — solve worked examples"></label>' +
      '<div class="gc-fgrid"><label class="gc-f">Category<select class="gc-in" name="category" data-gc-chg="ed-sync">' + cats.map(function (c) { return '<option value="' + c.id + '"' + (d.category === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '<option value="__new__">＋ New category…</option></select></label>' +
      '<label class="gc-f">Subject<select class="gc-in" name="subject" data-gc-chg="ed-sync"><option value="">— none —</option>' + subs.map(function (s) { return '<option value="' + esc(s.name) + '"' + (d.subject === s.name ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + (d.subject && !G.subj(d.subject) ? '<option selected value="' + esc(d.subject) + '">' + esc(d.subject) + '</option>' : '') + '<option value="__new__">＋ New subject…</option></select></label></div>' +
      '<div class="gc-fgrid gc-newrow" id="gcNewCat" hidden><label class="gc-f">New category name<input class="gc-in" name="ncat" maxlength="40"></label><label class="gc-f">Colour<input type="color" name="ncatc" value="#d6b25e"></label><label class="gc-sw"><input type="checkbox" name="ncats"><span>counts as study time</span></label></div>' +
      '<div class="gc-fgrid gc-newrow" id="gcNewSub" hidden><label class="gc-f">New subject name<input class="gc-in" name="nsub" maxlength="40"></label><label class="gc-f">Colour<input type="color" name="nsubc" value="#e6c15a"></label></div>' +
      '<div class="gc-fgrid gc-dt"><label class="gc-f">Date<input class="gc-in" type="date" name="date" required value="' + esc(d.date) + '" data-gc-chg="ed-sync"></label><label class="gc-f gc-tm">Start<input class="gc-in" type="time" name="start" value="' + esc(d.start || '') + '"></label><label class="gc-f gc-tm">End<input class="gc-in" type="time" name="end" value="' + esc(d.end || '') + '"></label><label class="gc-sw"><input type="checkbox" name="allDay" data-gc-chg="ed-sync"' + (!d.start ? ' checked' : '') + '><span>No set time</span></label></div>' +
      '<fieldset class="gc-pri"><legend>Priority</legend>' + G.PRIO.map(function (p) { return '<label class="gc-chkp pr" style="--pc:' + p.color + '"><input type="radio" name="priority" value="' + p.id + '"' + ((d.priority || 'medium') === p.id ? ' checked' : '') + '><span>' + p.name + '</span></label>'; }).join('') + '</fieldset>' +
      '<fieldset class="gc-colors"><legend>Colour</legend><div class="gc-sws">' + swatches + '</div></fieldset>' +
      '<label class="gc-f wide">Description<textarea class="gc-in" name="desc" rows="2" maxlength="600" placeholder="What needs to be done?">' + esc(d.desc || '') + '</textarea></label>' +
      '<div class="gc-fgrid"><label class="gc-f">Chapter<input class="gc-in" name="chapter" list="gcChaps" maxlength="80" value="' + esc(d.chapter || '') + '" placeholder="Chapter"><datalist id="gcChaps">' + G.chaptersFor(d.subject).map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist></label><label class="gc-f">Topic<input class="gc-in" name="topic" maxlength="80" value="' + esc(d.topic || '') + '" placeholder="Topic"></label><label class="gc-f">Location<input class="gc-in" name="location" maxlength="80" value="' + esc(d.location || '') + '" placeholder="Library, Room 12, online…"></label></div>' +
      '<div class="gc-fgrid gc-cx" id="gcAsg" hidden><label class="gc-f">Assigned on<input class="gc-in" type="date" name="assigned" value="' + esc(d.assigned || '') + '"></label></div>' +
      '<div class="gc-f wide gc-cx" id="gcPrep" hidden><label>Preparation: <b id="gcPrepV">' + (d.prep | 0) + '%</b><input type="range" name="prep" min="0" max="100" step="5" value="' + (d.prep | 0) + '" data-gc-in="prep"></label></div>' +
      '<label class="gc-f wide">Notes<textarea class="gc-in" name="notes" rows="2" maxlength="800" placeholder="Private notes">' + esc(d.notes || '') + '</textarea></label>' +
      '<label class="gc-sw"><input type="checkbox" name="block"' + (d.block ? ' checked' : '') + '><span>Time block <small>— reserve this slot for focused study; shown with a lock pattern</small></span></label>' +
      '<fieldset id="gcRecSet"><legend>Repeat</legend><div class="gc-fgrid"><label class="gc-f">Repeats<select class="gc-in" name="recp" data-gc-chg="ed-sync">' + [['none', 'Does not repeat'], ['daily', 'Every day'], ['weekdays', 'Every weekday (Mon–Fri)'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['custom', 'Custom…']].map(function (o) { return '<option value="' + o[0] + '"' + (recP === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="gc-fgrid gc-cx" id="gcRecCustom" hidden><label class="gc-f">Every<input class="gc-in" type="number" name="recn" min="1" max="99" value="' + (rec.n || 1) + '"></label><label class="gc-f">Unit<select class="gc-in" name="recu" data-gc-chg="ed-sync"><option value="days"' + (recU === 'days' ? ' selected' : '') + '>day(s)</option><option value="weeks"' + (recU === 'weeks' ? ' selected' : '') + '>week(s)</option><option value="months"' + (recU === 'months' ? ' selected' : '') + '>month(s)</option></select></label><div class="gc-f wide gc-cx" id="gcRecDays" hidden><span>On days</span><div class="gc-chkps">' + wdChips + '</div></div></div>' +
      '<div class="gc-cx" id="gcRecEnd" hidden><div class="gc-chkps"><label class="gc-chkp"><input type="radio" name="rece" value="never"' + (endM === 'never' ? ' checked' : '') + ' data-gc-chg="ed-sync"><span>Never ends</span></label><label class="gc-chkp"><input type="radio" name="rece" value="until"' + (endM === 'until' ? ' checked' : '') + ' data-gc-chg="ed-sync"><span>Until</span></label><label class="gc-chkp"><input type="radio" name="rece" value="count"' + (endM === 'count' ? ' checked' : '') + ' data-gc-chg="ed-sync"><span>After</span></label></div><div class="gc-fgrid"><label class="gc-f" id="gcUntil" hidden>End date<input class="gc-in" type="date" name="recuntil" value="' + esc(rec.until || '') + '"></label><label class="gc-f" id="gcCount" hidden>Occurrences<input class="gc-in" type="number" name="reccnt" min="1" max="500" value="' + (rec.cnt || 10) + '"></label></div></div></fieldset>' +
      (!isNew ? '<label class="gc-sw"><input type="checkbox" name="done"' + (d.done ? ' checked' : '') + '><span>Completed</span></label>' : '') +
      '<div class="gc-mf"><button type="submit" class="gc-b pri" data-gc="ed-save">' + ic('check') + '<span>' + (isNew ? 'Add to calendar' : 'Save changes') + '</span></button><button type="button" class="gc-b" data-gc="close-editor">Cancel</button>' + (!isNew ? '<span class="gc-sp"></span><button type="button" class="gc-b" data-gc="dup" data-eid="' + esc(ed.eid) + '" data-orig="' + esc(ed.orig) + '">' + ic('copy') + '<span>Duplicate</span></button><button type="button" class="gc-b dng" data-gc="del" data-eid="' + esc(ed.eid) + '" data-orig="' + esc(ed.orig) + '">' + ic('trash') + '<span>Delete</span></button>' : '') + '</div></form></div>';
  }
  function syncEditor() {
    var f = document.getElementById('gcForm'); if (!f) return; var g = function (n) { return f.elements[n]; };
    var show = function (id, on) { var e = document.getElementById(id); if (e) e.hidden = !on; };
    show('gcNewCat', g('category').value === '__new__'); show('gcNewSub', g('subject').value === '__new__');
    var allDay = g('allDay').checked; f.querySelectorAll('.gc-tm').forEach(function (e) { e.style.display = allDay ? 'none' : ''; });
    var cat = g('category').value; show('gcAsg', cat === 'assignment' || cat === 'homework'); show('gcPrep', cat === 'exam');
    var rp = g('recp').value; show('gcRecCustom', rp === 'custom'); show('gcRecEnd', rp !== 'none'); show('gcRecDays', rp === 'custom' && g('recu').value === 'weeks');
    var re = f.querySelector('input[name="rece"]:checked'); show('gcUntil', re && re.value === 'until'); show('gcCount', re && re.value === 'count');
    var sc = f.querySelector('input[name="scope"]:checked'), rs = document.getElementById('gcRecSet'); if (rs) { var dis = sc && sc.value === 'this'; rs.disabled = !!dis; rs.style.opacity = dis ? .5 : 1; }
    var dl = document.getElementById('gcChaps'); if (dl && g('subject').value !== '__new__') dl.innerHTML = G.chaptersFor(g('subject').value).map(function (c) { return '<option value="' + esc(c) + '">'; }).join('');
  }
  G.chg['ed-sync'] = syncEditor; G.inp.prep = function (el) { var v = document.getElementById('gcPrepV'); if (v) v.textContent = el.value + '%'; };
  G.act['close-editor'] = function () { ui.editor = null; P.layer(); };
  G.act['del-go'] = function (el) { var ed = ui.editor; if (!ed) return; var x = G.occOf(ed.eid, ed.orig); G.remove(ed.eid, el.dataset.s, ed.orig); ui.editor = null; P.layer(); G.toast('Deleted “' + (x ? x.title : 'event') + '”', '', true); };
  function readDraft(f) {
    var fd = new FormData(f), v = function (n) { return String(fd.get(n) == null ? '' : fd.get(n)).trim(); }, allDay = !!fd.get('allDay');
    var d = { title: v('title'), desc: v('desc'), date: v('date'), allDay: allDay, start: allDay ? '' : v('start'), end: allDay ? '' : v('end'), subject: v('subject'), category: v('category'), priority: v('priority') || 'medium', location: v('location'), notes: v('notes'), chapter: v('chapter'), topic: v('topic'), block: fd.get('block') ? 1 : 0, assigned: v('assigned'), prep: parseInt(v('prep')) || 0 };
    var col = v('color'); d.color = col === 'custom' ? v('colorc') : col;
    var rp = v('recp'), r = { f: 'none' };
    if (rp && rp !== 'none') {
      if (rp === 'custom') { var u = v('recu'); r = { f: u === 'weeks' ? 'weekly' : u === 'months' ? 'monthly' : 'daily', n: Math.max(1, parseInt(v('recn')) || 1), c: 1 }; if (r.f === 'weekly') r.d = fd.getAll('recd').map(Number); }
      else { r = { f: rp, n: 1 }; if (rp === 'weekly' && /^\d{4}-/.test(d.date)) r.d = [D.dow(d.date)]; }
      var em = v('rece'); if (em === 'until') r.until = v('recuntil'); else if (em === 'count') r.cnt = Math.max(1, parseInt(v('reccnt')) || 1);
    }
    d.rec = r; if (fd.get('recp') == null) delete d.rec; /* repeat section disabled (editing a single occurrence) */ return d;
  }
  function edErr(m) { var e = document.getElementById('gcErr'); if (e) { e.textContent = m; e.scrollIntoView({ block: 'nearest' }); } if (ui.editor) ui.editor.err = m; }
  var saving = false;
  G.submitEditor = function (f) {
    if (saving || !ui.editor) return; var ed = ui.editor, d = readDraft(f), fd = new FormData(f);
    if (d.category === '__new__') { var nn = String(fd.get('ncat') || '').trim(); if (!nn) return edErr('Name your new category, or pick an existing one.'); d.category = G.addCat(nn, fd.get('ncatc'), !!fd.get('ncats')).id; }
    if (d.subject === '__new__') { var sn = String(fd.get('nsub') || '').trim(); if (!sn) return edErr('Name your new subject, or pick an existing one.'); d.subject = G.addSubject(sn, fd.get('nsubc')).name; }
    var errs = G.validate(d); if (errs.length) return edErr(errs[0]);
    saving = true; setTimeout(function () { saving = false; }, 400);
    if (ed.mode === 'new') {
      if (G.isDup(d)) { saving = false; return edErr('An identical event already exists at that date and time.'); }
      d.id = ed.d.id; d.done = 0; G.add(d); ui.date = d.date; ui.cur = d.date; ui.editor = null; P.all(); G.toast('Added “' + d.title + '” to ' + G.fmtDate(d.date, { day: 'numeric', month: 'short' }), 'ok', true);
    } else {
      var sc = (f.querySelector('input[name="scope"]:checked') || {}).value || 'all', wantDone = !!fd.get('done'), was = G.occOf(ed.eid, ed.orig);
      if (sc === 'this') delete d.rec;
      G.update(ed.eid, d, sc, ed.orig);
      var nowOcc = G.occOf(ed.eid, ed.orig) || G.occOf(ed.eid, d.date);
      if (was && nowOcc && !!was.done !== wantDone) { var r = G.toggle(nowOcc.eid, nowOcc.orig); if (r) announce(r.news); }
      ui.editor = null; P.all(); G.toast('Saved “' + d.title + '”', 'ok', true);
    }
  };

  /* ───────── global listeners (bound once) ───────── */
  var suppress = 0;
  document.addEventListener('click', function (e) {
    if (Date.now() < suppress) { return; }
    var el = e.target.closest && e.target.closest('[data-gc]'); if (!el) return;
    var f = G.act[el.dataset.gc]; if (!f) return;
    if (el.dataset.gc === 'ed-save') return; /* handled by form submit */
    f(el, e);
  });
  document.addEventListener('keydown', function (e) {
    var el = e.target; if (!el || !el.closest) return;
    if ((e.key === 'Enter' || e.key === ' ') && el.matches && el.matches('[data-gc="day"][role="gridcell"],[data-gc="open"][role="button"],.gc-rb')) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); el.click(); } }
  });
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.closest) return;
    var fm = el.closest('[data-gc-form]');
    if (fm) { var fn = G.chg[fm.dataset.gcForm]; if (fn) fn(el, e); }
    var n = el.dataset && el.dataset.gcChg; if (n && G.chg[n]) G.chg[n](el, e);
  });
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el || !el.dataset) return; var n = el.dataset.gcIn; if (n && G.inp[n]) G.inp[n](el, e);
    var fm = el.closest && el.closest('[data-gc-form="editor"]'); if (fm && ui.editor && ui.editor.err) edErr('');
  });
  document.addEventListener('submit', function (e) { var f = e.target; if (f && f.id === 'gcForm') { e.preventDefault(); G.submitEditor(f); } else if (f && f.closest && f.closest('#gcRoot')) e.preventDefault(); });

  /* keyboard shortcuts (only while the Calendar tab is on screen and nothing is being typed) */
  document.addEventListener('keydown', function (e) {
    var root = document.getElementById('gcRoot'); if (!root || document.getElementById('gcFocus')) return;
    var tag = (e.target.tagName || '').toLowerCase(), typing = /input|textarea|select/.test(tag) || e.target.isContentEditable;
    if (e.key === 'Escape') { if (ui.editor) { ui.editor = null; P.layer(); } else if (ui.sheet) { ui.sheet = ''; P.layer(); } else if (ui.panel) { ui.panel = false; P.layer(); } return; }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); G.act.undo(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z')) && !typing) { e.preventDefault(); G.act.redo(); return; }
    if (typing || e.ctrlKey || e.metaKey || e.altKey || ui.editor || ui.sheet || G.prefs().tab !== 'cal') return;
    var k = e.key.toLowerCase();
    if (k === 'n') { e.preventDefault(); openEditor({ date: ui.date }); } else if (k === 't') G.act.today(); else if (k === 'arrowleft') { e.preventDefault(); step(-1); } else if (k === 'arrowright') { e.preventDefault(); step(1); }
    else if (k === 'm' || k === 'a') { G.act.view({ dataset: { v: { m: 'month', a: 'agenda' }[k] } }); } else if (k === '/') { e.preventDefault(); var q = document.getElementById('gcQ'); if (q) q.focus(); }
  });

  /* ───────── drag & drop: mouse (native) + touch (long-press) ───────── */
  var drag = null;
  function chipOf(t) { return t.closest && t.closest('[data-gc="open"][draggable="true"]'); }
  document.addEventListener('dragstart', function (e) {
    var c = chipOf(e.target); if (!c) return; drag = { eid: c.dataset.eid, orig: c.dataset.orig };
    e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', c.dataset.eid + '@' + c.dataset.orig); } catch (x) { }
    setTimeout(function () { c.classList.add('drag'); }, 0); document.body.classList.add('gc-dragging');
  });
  document.addEventListener('dragend', function () { drag = null; document.body.classList.remove('gc-dragging'); document.querySelectorAll('.gc-over,.drag').forEach(function (n) { n.classList.remove('gc-over', 'drag'); }); });
  function targetAt(el, y) {
    var col = el.closest && el.closest('[data-dropcol]'); if (col) { var r = col.getBoundingClientRect(), hp = +col.dataset.hp, hs = +col.dataset.hs, m = Math.round(((y - r.top) / hp * 60) / 15) * 15 + hs * 60; m = Math.max(hs * 60, Math.min(1439, m)); return { el: col, date: col.dataset.dropcol, start: D.minT(m) }; }
    var c = el.closest && el.closest('[data-drop]'); if (c) return { el: c, date: c.dataset.drop, start: null };
    return null;
  }
  document.addEventListener('dragover', function (e) { if (!drag) return; var t = targetAt(e.target, e.clientY); document.querySelectorAll('.gc-over').forEach(function (n) { if (!t || n !== t.el) n.classList.remove('gc-over'); }); if (t) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; t.el.classList.add('gc-over'); } });
  document.addEventListener('drop', function (e) { if (!drag) return; var t = targetAt(e.target, e.clientY); if (!t) return; e.preventDefault(); doDrop(drag, t); drag = null; });
  function doDrop(dr, t) {
    var x = G.occOf(dr.eid, dr.orig); if (!x) return; var wasRec = x.isRec;
    if (G.move(dr.eid, dr.orig, t.date, t.start)) G.toast((wasRec ? 'Moved this occurrence of “' : 'Moved “') + x.title + '” to ' + G.fmtDate(t.date, { weekday: 'short', day: 'numeric', month: 'short' }) + (t.start ? ' at ' + G.fmtT(t.start) : ''), 'ok', true);
  }
  var td = null, ghost = null;
  document.addEventListener('touchstart', function (e) {
    var c = chipOf(e.target); if (!c || e.touches.length > 1) return; var t = e.touches[0];
    td = { c: c, x: t.clientX, y: t.clientY, on: false, tm: setTimeout(function () { if (!td) return; td.on = true; document.body.classList.add('gc-dragging'); c.classList.add('drag'); if (navigator.vibrate) navigator.vibrate(14); ghost = document.createElement('div'); ghost.className = 'gc-ghost'; ghost.textContent = (c.textContent || '').trim().slice(0, 40); document.body.appendChild(ghost); place(td.x, td.y); }, 380) };
  }, { passive: true });
  function place(x, y) { if (ghost) { ghost.style.left = x + 'px'; ghost.style.top = y + 'px'; } }
  document.addEventListener('touchmove', function (e) {
    if (!td) return; var t = e.touches[0];
    if (!td.on) { if (Math.hypot(t.clientX - td.x, t.clientY - td.y) > 10) { clearTimeout(td.tm); td = null; } return; }
    e.preventDefault(); td.x = t.clientX; td.y = t.clientY; place(t.clientX, t.clientY);
    var under = document.elementFromPoint(t.clientX, t.clientY), tg = under && targetAt(under, t.clientY); document.querySelectorAll('.gc-over').forEach(function (n) { if (!tg || n !== tg.el) n.classList.remove('gc-over'); }); if (tg) tg.el.classList.add('gc-over');
  }, { passive: false });
  function tEnd(e) {
    if (!td) return; clearTimeout(td.tm); var was = td; td = null;
    if (!was.on) return; suppress = Date.now() + 450; document.body.classList.remove('gc-dragging'); was.c.classList.remove('drag'); if (ghost) { ghost.remove(); ghost = null; }
    var under = document.elementFromPoint(was.x, was.y), tg = under && targetAt(under, was.y); document.querySelectorAll('.gc-over').forEach(function (n) { n.classList.remove('gc-over'); });
    if (tg) doDrop({ eid: was.c.dataset.eid, orig: was.c.dataset.orig }, tg);
  }
  document.addEventListener('touchend', tEnd); document.addEventListener('touchcancel', tEnd);

  /* re-render on breakpoint change and once a minute (now-line, "today" rollover) */
  if (mq.addEventListener) mq.addEventListener('change', function () { if (document.getElementById('gcRoot')) { var b = hubBody(); if (b && G.legacy && G.prefs().mode !== 'whole') { b.innerHTML = G.render(G.legacy); afterMount(); } } });
  setInterval(function () { if (document.getElementById('gcRoot') && !ui.editor && !document.getElementById('gcFocus')) { P.dash(); if (G.prefs().tab === 'cal' && G.prefs().view === 'week') { var n = document.querySelector('.gc-now'); if (n) { var s = document.getElementById('gcWScroll'); if (s) { var now = new Date(); n.style.top = (now.getHours() * 60 + now.getMinutes() - +s.dataset.hs * 60) * +s.dataset.hp / 60 + 'px'; } } } } }, 60000);
  window.addEventListener('hashchange', function () { ui.panel = false; ui.editor = null; ui.sheet = ''; setTimeout(P.layer, 60); });
})();
