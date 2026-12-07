/* Golden Snitch Student Hub v114 — core layer.
   Adds: shared helpers (CL_H114), tool catalogue with 9 sections, premium home (dashboard · search · pins),
   simplified tool-page navigation, redirects for merged tools, class-routine / assignment integration and reminders.
   Loads after the original Hub files and wraps (never replaces) their entry points. */
(function () {
  'use strict';
  var HP = window.CL_HUBPLUS, CORE = window.CL_HUBCORE, HUB = window.CL_HUB;
  if (!HP || !CORE || !HUB) return;
  var U = HP.u, E = U.E, bd = U.bd;
  var H = window.CL_H114 = { u: U, E: E, bd: bd, core: CORE, hp: HP, mods: {}, backup: [] };
  var TOOL_LABELS = {
    plan: 'Study Planner', week: 'Weekly Planner', monthly: 'Monthly Planner', syllabus: 'Syllabus Tracker', board: 'Assignment Board',
    focus: 'Focus Timer', exam: 'Exam Countdown', revision: 'Revision Planner', review: 'Smart Revision',
    goals: 'Study Goals', scores: 'Score Tracker', cards: 'Flashcards', notes: 'Notes Center', hab: 'Habit Tracker',
    form: 'Formula Library', gpa: 'GPA Calculator', backup: 'Backup & Restore', tools: 'Unit Converter',
    calculator: 'Scientific Calculator', geometry: 'Geometry Board', 'study-room': 'Study Room', 'focus-timer': 'Focus Timer',
    mistakes: 'Mistake Notebook', matrix: 'Matrix Calculator', eisenhower: 'Eisenhower Matrix',
    'exam-plan': 'Exam Plan Builder', 'marks-needed': 'Marks Needed Calculator', 'time-blocks': 'Time Blocking Planner',
    'next-up': 'Study Recommendation', feynman: 'Feynman Learning Notes', cornell: 'Cornell Notes',
    checklists: 'Study Checklists', sleep: 'Sleep Planner', 'eye-rest': 'Eye Rest Reminder', journal: 'Study Journal',
    vocab: 'Vocabulary Bank', academic: 'Academic Labs', 'exam-center': 'Exam Center', doubts: 'Doubt Tracker',
    molar: 'Molar Mass Calculator', vector: 'Vector Calculator', stats: 'Statistics Calculator', quad: 'Quadratic Solver',
    base: 'Number Base Converter', percent: 'Percentage & Ratio Calculator', balancer: 'Equation Balancer',
    elements: 'Periodic Table Explorer', solution: 'Solution Calculator', circuit: 'Circuit Lab',
    complex: 'Complex Number Calculator', counting: 'Counting Calculator', series: 'Sequences & Series',
    pace: 'Exam Pace Tracker', streak: 'Study Streak Tracker', wreview: 'Weekly Review', reading: 'Reading List',
    '#/shortcuts': 'MCQ Shortcuts', '#/solver': 'Formula Solver', '#/reference': 'Reference Guide', '#/share-card': 'Progress Card'
  };
  function labelFor(id, fallback) { return TOOL_LABELS[id] || fallback; }
  /* Apply the English names to tools registered before this layer loads. */
  (HP.tools || []).forEach(function (t) {
    if (t.id === 'matrix' && /Eisenhower/i.test(t.label || '')) t.id = 'eisenhower';
    if (TOOL_LABELS[t.id]) t.label = TOOL_LABELS[t.id];
  });
  (window.CL_STUDIO && window.CL_STUDIO.tiles || []).forEach(function (t) {
    var id = String(t.href || '').replace(/^#\/hub\//, '');
    if (id === 'matrix' && /Eisenhower/i.test(t.label || '')) { id = 'eisenhower'; t.href = '#/hub/eisenhower'; }
    if (TOOL_LABELS[id]) t.label = TOOL_LABELS[id];
  });
  CORE.TABS.forEach(function (t) {
    if (TOOL_LABELS[t[0]]) { var ic = String(t[1] || '').split(/\s+/)[0] || '•'; t[1] = ic + ' ' + TOOL_LABELS[t[0]]; }
  });

  /* ───────── helpers ───────── */
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  H.clone = clone;
  H.$ = function (s, r) { return (r || document).querySelector(s); };
  H.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  H.val = function (id) { var e = document.getElementById(id); return e ? String(e.value).trim() : ''; };
  H.num = function (id) { var v = H.val(id).replace(/,/g, '.'); if (v === '') return NaN; return Number(v); };
  H.today = function () { return U.dayKey(new Date()); };
  H.addDays = function (k, n) { var d = new Date(k + 'T00:00:00'); d.setDate(d.getDate() + n); return U.dayKey(d); };
  H.dayDiff = function (a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5); };
  H.MON = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  H.DAYB = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
  H.fmtDate = function (k) { var d = new Date(k + 'T00:00:00'); return isNaN(d) ? '' : bd(d.getDate()) + ' ' + H.MON[d.getMonth()]; };
  H.pct = function (a, b) { return b > 0 ? Math.round(a / b * 100) : 0; };
  H.opts = function (list, cur) { return list.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + E(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + E(l) + '</option>'; }).join(''); };
  H.empty = function (icon, msg) { return '<div class="h4-empty"><b>' + icon + '</b>' + msg + '</div>'; };
  H.bar = function (p, c) { return '<div class="h4-bar"' + (c ? ' style="--c:' + c + '"' : '') + '><i style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></div>'; };
  H.ring = function (p, label, c) { p = Math.max(0, Math.min(100, Math.round(p))); return '<div class="h4-ring" style="--p:' + p + ';--c:' + (c || 'var(--h4-acc)') + '"><b>' + bd(p) + '%</b></div>'; };
  H.stat = function (n, label, c) { return '<div class="h4-stat"' + (c ? ' style="--c:' + c + '"' : '') + '><b>' + n + '</b><span>' + label + '</span></div>'; };
  H.fail = function () { U.toast('সেভ করা যায়নি — ব্রাউজারের স্টোরেজ ভরে গেছে হতে পারে'); };
  H.SUBJECTS = CORE.SUBJECTS;
  H.chapters = function (sub) { return (CORE.CURRICULUM[sub] || []).slice(); };
  H.subjOpts = function (cur, blank) { return (blank ? '<option value="">' + blank + '</option>' : '') + H.opts(CORE.SUBJECTS, cur); };
  H.chapOpts = function (sub, cur, blank) { return '<option value="">' + (blank || 'অধ্যায় (ঐচ্ছিক)') + '</option>' + H.opts(H.chapters(sub), cur); };
  /* generic: <select data-h4sub="idOfChapterSelect"> keeps the chapter list in sync */
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var target = t.getAttribute('data-h4sub'); if (!target) return;
    var c = document.getElementById(target); if (c) c.innerHTML = H.chapOpts(t.value, '', c.getAttribute('data-blank') || null);
  });

  /* persistent stores (localStorage "clh114_<name>") */
  H.store = function (name, def) {
    var key = 'clh114_' + name;
    return {
      key: key,
      get: function () {
        var v = U.load(key, null);
        if (v == null || (Array.isArray(def) !== Array.isArray(v)) || typeof v !== typeof def) return clone(def);
        if (!Array.isArray(def) && typeof def === 'object') for (var k in def) if (!(k in v)) v[k] = clone(def[k]);
        return v;
      },
      set: function (v) { var ok = U.save(key, v); if (!ok) H.fail(); return ok; }
    };
  };
  var PREFS = H.store('prefs', { classRemind: 0, deadlineAlert: 1, lastAlert: '', cat: 'all' });
  H.prefs = PREFS;

  /* tool registration with catalogue metadata */
  var META = {};
  H.add = function (def) {
    if (TOOL_LABELS[def.id]) def.label = TOOL_LABELS[def.id];
    META[def.id] = { cat: def.cat, tags: def.tags || '', isNew: !!def.isNew, hide: !!def.hide, priority: def.priority || 0 };
    if (!REMOVED[def.id]) HP.add(def);
  };
  H.setMeta = function (id, m) { META[id] = Object.assign(META[id] || {}, m); };
  H.repaint = function () { HP.paint(); };

  /* ───────── sections (9) ───────── */
  var CATS = [
    { id: 'focus', icon: '⏱️', title: 'Focus & Study Room', bn: 'টাইমার, স্টপওয়াচ, কাউন্টডাউন ও পড়ার ইতিহাস', c: '#8b7cf6' },
    { id: 'planner', icon: '🗓️', title: 'Study Planner', bn: 'দৈনিক, সাপ্তাহিক ও মাসিক পরিকল্পনা · ক্লাস · অ্যাসাইনমেন্ট', c: '#4a7bd6' },
    { id: 'exam', icon: '🎯', title: 'Exam Center', bn: 'কাউন্টডাউন, পরিকল্পনা, লক্ষ্য নম্বর ও বোর্ড প্রশ্ন', c: '#2bb3a3' },
    { id: 'revise', icon: '📖', title: 'Revision & Practice', bn: 'সিলেবাস, ফ্ল্যাশকার্ড, স্মার্ট রিভিশন ও ভুলের খাতা', c: '#6c7ae0' },
    { id: 'progress', icon: '📈', title: 'Progress & Wellbeing', bn: 'ফলাফল, অভ্যাস, রিভিউ, GPA ও সুস্থতা', c: '#3dbd9b' },
    { id: 'notes', icon: '📝', title: 'Notes & Learning', bn: 'নোট, সূত্র, শব্দভান্ডার ও শেখার উপকরণ', c: '#3fa7c4' },
    { id: 'academic', icon: '⚛️', title: 'Academic Calculators & Labs', bn: 'ধাপে ধাপে সমাধান, ক্যালকুলেটর ও বিজ্ঞান-গণিত ল্যাব', c: '#5aa9e6' },
    { id: 'data', icon: '⚙️', title: 'Data & Settings', bn: 'ব্যাকআপ, রিস্টোর ও সেটিংস', c: '#8a94a8' },
    { id: 'dashboard', icon: '🏠', title: 'My Study Dashboard', bn: 'আজকের অবস্থা এক নজরে', c: '#5a8dee' }
  ];
  (function () { var HHc = window.CL_HUBHOME; if (HHc) CATS.forEach(function (c) { if (HHc.cats[c.id]) c.c = HHc.cats[c.id].c; }); })();
  H.CATS = CATS;
  var CATMAP = {
    dashboard: 'dashboard',
    plan: 'planner', week: 'planner', monthly: 'planner', 'time-blocks': 'planner', board: 'planner', routine: 'planner', eisenhower: 'planner', checklists: 'planner', attendance: 'planner',
    'study-room': 'focus', 'focus-timer': 'focus', focus: 'focus', 'next-up': 'focus', sound: 'focus',
    'exam-center': 'exam', exam: 'exam', 'exam-plan': 'exam', pace: 'exam', 'marks-needed': 'exam', papers: 'exam',
    syllabus: 'revise', cards: 'revise', review: 'revise', mistakes: 'revise', doubts: 'revise', revision: 'revise', '#/shortcuts': 'revise',
    notes: 'notes', form: 'notes', vocab: 'notes', mindmap: 'notes', labbook: 'notes', reading: 'notes', cornell: 'notes', feynman: 'notes', journal: 'notes', '#/reference': 'notes',
    academic: 'academic', calculator: 'academic', geometry: 'academic', tools: 'academic', '#/solver': 'academic', molar: 'academic', vector: 'academic', matrix: 'academic', stats: 'academic', quad: 'academic', base: 'academic', percent: 'academic', balancer: 'academic', elements: 'academic', solution: 'academic', circuit: 'academic', complex: 'academic', counting: 'academic', series: 'academic',
    scores: 'progress', goals: 'progress', hab: 'progress', streak: 'progress', wreview: 'progress', gpa: 'progress', sleep: 'progress', 'eye-rest': 'progress', '#/share-card': 'progress',
    backup: 'data'
  };
  /* tools that live inside another page (shown as sub-navigation there, not as separate tiles) */
  var MERGED = { cornell: 'notes', feynman: 'notes', journal: 'notes', revision: 'syllabus', 'time-blocks': 'week', 'exam-plan': 'exam-center', pace: 'exam-center', 'marks-needed': 'exam-center', focus: 'study-room', 'next-up': 'study-room', streak: 'hab', wreview: 'hab' };
    var EXTRA = [
    { href: '#/shortcuts', icon: '⚡', label: 'MCQ Shortcuts', desc: 'পদার্থ, রসায়ন ও উচ্চতর গণিতের শর্টকাট ও পরীক্ষার কৌশল' },
    { href: '#/solver', icon: '🧮', label: 'সূত্র সমাধান', desc: 'ধাপে ধাপে সূত্র সমাধান' },
    { href: '#/reference', icon: '📚', label: 'রেফারেন্স গাইড', desc: 'ধ্রুবক, আয়ন ও পরিচিতি' },
    { href: '#/share-card', icon: '🏅', label: 'অগ্রগতির কার্ড', desc: 'XP ও লেভেলের কার্ড' },
    { id: 'focus-timer', href: '#/hub/focus-timer', icon: '⏱️', label: 'Focus Timer', desc: 'A dedicated space for distraction-free study sessions', priority: 99 }
  ];
  var CORE_DESC = {
    plan: 'বিষয়, অধ্যায় ও অগ্রাধিকারসহ দৈনিক টাস্ক', week: 'Day by Day ও Whole Week — দুই ধরনের সাপ্তাহিক পরিকল্পনা', monthly: 'মাসজুড়ে বিষয়, বই ও ব্যক্তিগত টাস্ক',
    exam: 'পরীক্ষা পর্যন্ত দিন গণনা ও প্রস্তুতি', gpa: 'SSC/HSC GPA ও টার্গেট GPA হিসাব', goals: 'লক্ষ্য, মাইলস্টোন ও অগ্রগতি', scores: 'বিষয়ভিত্তিক ফলাফল, গ্রাফ ও দুর্বলতা বিশ্লেষণ',
    cards: 'প্রশ্ন-উত্তর ফ্ল্যাশকার্ড', review: 'Spaced repetition — সময়মতো পুনরাবৃত্তি', notes: 'Quick, Cornell, Feynman ও Journal এক জায়গায়', revision: 'কোন অধ্যায় আবার পড়বেন তা চিহ্নিত করুন',
    syllabus: 'চার ধাপের অগ্রগতি ও অধ্যায়ভিত্তিক রিভিশন', form: 'অধ্যায়ভিত্তিক সূত্র, প্রতীক, SI একক ও উদাহরণ', hab: 'অভ্যাস ট্র্যাকার ও স্বয়ংক্রিয় পরিসংখ্যান', backup: 'সব টুলের ডেটা — এক্সপোর্ট, ইমপোর্ট, মার্জ ও রিস্টোর',
    tools: 'Unit Converter — convert common academic and SI units', calculator: 'Scientific ও বিশেষ মোডের ক্যালকুলেটর', geometry: 'কোণ, কম্পাস, রেখা ও বৃত্ত আঁকার বোর্ড', focus: 'Pomodoro — এখন Study Room-এর ভেতরে'
  };
  var NEWIDS = { attendance: 1, academic: 1 };
  var REMOVED = { routine: 1, sound: 1, review: 1, papers: 1, labbook: 1, mindmap: 1, attendance: 1 };

  var hiddenTiles = {};
  function parseTab(t) { var p = t[1].split(' '), icon = p.shift(); return { id: t[0], icon: icon, label: p.join(' ') }; }
  function catalogue() {
    var out = [], seen = {};
    function push(o) {
      if (!o.id || seen[o.id] || REMOVED[o.id]) return; seen[o.id] = 1;
      var m = META[o.id] || {};
      o.label = labelFor(o.id, o.label);
      o.cat = m.cat || CATMAP[o.id] || 'academic';
      if (!CATS.some(function (c) { return c.id === o.cat; })) o.cat = CATMAP[o.id] || 'academic'; o.tags = m.tags || ''; o.isNew = !!(m.isNew || NEWIDS[o.id]);
      o.priority = m.priority || o.priority || 0;
      if (o.id === 'study-room') o.priority = 100;
      o.hidden = !!(MERGED[o.id] || m.hide || hiddenTiles[o.id]);
      o.href = o.href || '#/hub/' + o.id; out.push(o);
    }
    CORE.TABS.forEach(function (t) { var p = parseTab(t); push({ id: p.id, icon: p.icon, label: p.label, desc: CORE_DESC[p.id] || 'পড়াশোনার টুল' }); });
    var tiles = (window.CL_STUDIO && window.CL_STUDIO.tiles) || [];
    tiles.forEach(function (t) { var id = String(t.href || '').replace(/^#\/hub\//, ''); push({ id: id, icon: t.icon, label: t.label, desc: CORE_DESC[id] || t.desc }); });
    EXTRA.forEach(function (t) { push({ id: t.id || t.href, href: t.href, icon: t.icon, label: t.label, desc: t.desc }); });
    return out;
  }
  H.catalogue = catalogue;
  H.visibleCount = function () { return catalogue().filter(function (t) { return !t.hidden; }).length; };
  window.CL_HUB_TOOL_COUNT = H.visibleCount;
  function toolInfo(id) { return catalogue().filter(function (t) { return t.id === id; })[0]; }
  function catOf(id) { var t = toolInfo(id); var cid = t ? t.cat : (CATMAP[id] || 'academic'); return CATS.filter(function (c) { return c.id === cid; })[0] || CATS[6]; }
  H.catOf = catOf;

  /* fix: Eisenhower Matrix shared the id "matrix" with the Matrix Calculator → give it its own id */
  (function fixMatrixId() {
    var t = HP.tools.filter(function (x) { return x.id === 'matrix'; })[0];
    if (t && /Eisenhower/i.test(t.label)) {
      t.id = 'eisenhower';
      var tiles = (window.CL_STUDIO && window.CL_STUDIO.tiles) || [];
      tiles.forEach(function (x) { if (x.href === '#/hub/matrix' && /Eisenhower/i.test(x.label)) x.href = '#/hub/eisenhower'; });
      var fav = U.load('clpro_fav', []); if (Array.isArray(fav)) { /* old pin pointed at the ambiguous id: keep as is */ }
    }
  })();
  /* tiles for the two tools whose data lives in other files get friendlier labels */
  (function relabel() {
    var tiles = (window.CL_STUDIO && window.CL_STUDIO.tiles) || [];
    tiles.forEach(function (x) {
      if (x.href === '#/hub/matrix') x.label = 'Matrix Calculator';
      if (x.href === '#/hub/eisenhower') x.label = 'Eisenhower Matrix';
      if (x.href === '#/hub/mistakes') x.label = 'Mistake Notebook';
    });
  })();

  /* ───────── data snapshot (dashboard) ───────── */
  function roomData() { var D = U.load('clroom_v1', null); return D && Array.isArray(D.sessions) ? D : { sessions: [], subjects: [], settings: { daily: 180 } }; }
  function sessionsOn(dayKey) { var D = roomData(), n = 0; D.sessions.forEach(function (s) { if (s && s.start && U.dayKey(new Date(s.start)) === dayKey) n += +s.secs || 0; }); return n; }
  H.studySecs = sessionsOn;
  H.streak = function () {
    var D = roomData(), days = {}, k = H.today(), n = 0;
    D.sessions.forEach(function (s) { if (s && s.start && (+s.secs || 0) >= 60) days[U.dayKey(new Date(s.start))] = 1; });
    if (!days[k]) k = H.addDays(k, -1);
    while (days[k]) { n++; k = H.addDays(k, -1); }
    return n;
  };
  function weekRange() { var s = CORE.S(), sd = s.weekPlanner ? s.weekPlanner.startDay : 6, d = CORE.weekDates ? CORE.weekDates(sd, 0) : null; return d ? d.map(CORE.dateKey) : []; }
  H.weekKeys = weekRange;
  H.studyWeekSecs = function () { var t = 0; weekRange().forEach(function (k) { t += sessionsOn(k); }); return t; };
  H.last7 = function () { var out = [], k = H.today(); for (var i = 6; i >= 0; i--) { var d = H.addDays(k, -i); out.push({ k: d, secs: sessionsOn(d) }); } return out; };

  var ROUT = { days: [0, 1, 2, 3, 4], periods: [], cells: {} };
  function mins(t) { var p = String(t).split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  H.nextClass = function () {
    return null; /* class routine tool removed */
    var R = U.load('clpro_d_routine', null); if (!R || !R.periods) return null;
    var now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), best = null;
    for (var off = 0; off < 8; off++) {
      var d = (now.getDay() + off) % 7; if ((R.days || ROUT.days).indexOf(d) < 0) continue;
      R.periods.forEach(function (p) {
        var c = R.cells[d + '_' + p.id]; if (!c || !c.s) return;
        var st = mins(p.s), diff = off * 1440 + st - nm, en = mins(p.e);
        if (off === 0 && nm >= st && nm < en) { if (!best || best.now !== true) best = { subject: c.s, teacher: c.t || '', start: p.s, end: p.e, diff: 0, now: true, left: en - nm }; return; }
        if (diff > 0 && (!best || (!best.now && diff < best.diff))) best = { subject: c.s, teacher: c.t || '', start: p.s, end: p.e, diff: diff, now: false, day: d };
      });
      if (best && !best.now) break;
    }
    return best;
  };
  function ftime(m) { m = Math.max(0, Math.round(m)); var d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mm = m % 60; return (d ? bd(d) + ' দিন ' : '') + (h ? bd(h) + ' ঘ ' : '') + (!d ? bd(mm) + ' মি' : ''); }
  H.ftime = ftime;
  H.boardItems = function () { var B = U.load('clpro_d_board', null); return B && Array.isArray(B.items) ? B.items : []; };

  H.snap = function () {
    var s = CORE.S(), today = H.today(), now = Date.now(), out = {};
    var planOpen = s.plan.filter(function (x) { return x && !x.k; });
    var wk = (s.weekPlanner && s.weekPlanner.entries || []).filter(function (x) { return x.date === today; });
    var board = H.boardItems().filter(function (i) { return i.status !== 'done' && i.due && i.due <= today; });
    out.tasks = [];
    wk.forEach(function (x) { out.tasks.push({ t: x.t, sub: x.subject || '', done: !!x.done, src: 'দিনভিত্তিক', href: '#/hub/week?m=day' }); });
    planOpen.slice(0, 8).forEach(function (x) { out.tasks.push({ t: x.t, sub: x.subject || '', done: false, src: 'পরিকল্পনা', href: '#/hub/plan' }); });
    board.forEach(function (i) { out.tasks.push({ t: i.title, sub: i.subject || '', done: false, src: i.due < today ? 'দেরি!' : 'আজ ডেডলাইন', late: i.due < today, href: '#/hub/board' }); });
    out.tasksOpen = out.tasks.filter(function (x) { return !x.done; }).length;
    out.tasksDone = out.tasks.filter(function (x) { return x.done; }).length;
    out.exams = (s.exams || []).map(function (x) { return { n: x.n, d: x.d, left: H.dayDiff(today, x.d) }; }).filter(function (x) { return x.left >= 0; }).sort(function (a, b) { return a.left - b.left; });
    var cardsDue = (s.cards || []).filter(function (c) { var r = (s.reviewSchedule || {})[c.id]; return !r || (Number(r.dueAt) || 0) <= now; }).length;
    var syl = H.syl ? H.syl.stats() : { revise: 0, pct: 0, mastered: 0, total: 0, learning: 0, notStarted: 0 };
    out.cardsDue = cardsDue; out.sylRevise = syl.revise; out.syl = syl;
    out.mistakesOpen = (U.load('clhp_mistakes', []) || []).filter(function (m) { return !m.mastered && !m.fixed; }).length;
    out.todaySecs = sessionsOn(today); out.weekSecs = H.studyWeekSecs(); out.streak = H.streak();
    var room = roomData(); out.goalSecs = ((room.settings && room.settings.daily) || 180) * 60;
    out.ww = H.ww ? H.ww.summary() : { total: 0, done: 0, goal: '' };
    out.late = H.boardItems().filter(function (i) { return i.status !== 'done' && i.due && i.due < today; }).length;
    out.soon = H.boardItems().filter(function (i) { return i.status !== 'done' && i.due && i.due >= today && H.dayDiff(today, i.due) <= 2; }).length;
    out.next = H.nextClass();
    return out;
  };

  function dashboardHTML(full) {
    var d = H.snap(), h = '';
    var goalPct = H.pct(d.todaySecs, d.goalSecs), ex = d.exams[0];
    var tasks = d.tasks.filter(function (x) { return !x.done; }).slice(0, full ? 8 : 4);
    h += '<div class="h4-dash">';
    /* Today's tasks (v115f: richer premium card) */
    var tTotal = d.tasksDone + d.tasksOpen, tPct = tTotal ? Math.round(d.tasksDone / tTotal * 100) : 0;
    h += '<section class="h4-card h4-pro h4-d-tasks" style="--c:#4a7bd6"><div class="h4-pro-h"><span class="h4-pro-ic" aria-hidden="true">✅</span><div class="h4-pro-t"><h3>আজকের কাজ</h3><small>' + H.fmtDate(H.today()) + ' · ' + bd(tTotal) + 'টি টাস্ক</small></div><span class="h4-pro-badge">' + bd(tPct) + '%</span></div>';
    h += '<div class="h4-bar h4-pro-bar"><i style="width:' + tPct + '%"></i></div>';
    h += '<div class="h4-pro-kpis"><div class="h4-pk" style="--k:#4a7bd6"><b>' + bd(d.tasksOpen) + '</b><span>বাকি</span></div><div class="h4-pk" style="--k:#3dbd9b"><b>' + bd(d.tasksDone) + '</b><span>শেষ</span></div><div class="h4-pk" style="--k:#f2b45a"><b>' + bd(d.soon) + '</b><span>২ দিনে ডেডলাইন</span></div><div class="h4-pk" style="--k:' + (d.late ? '#ff7a8a' : '#8b7cf6') + '"><b>' + bd(d.late) + '</b><span>দেরি হয়েছে</span></div></div>';
    h += tasks.length ? '<div class="h4-list">' + tasks.map(function (x) { return '<a class="h4-item" href="' + x.href + '" style="text-decoration:none;color:inherit"><span class="tt">' + E(x.t) + (x.sub ? '<small>' + E(x.sub) + '</small>' : '') + '</span><span class="h4-chip ' + (x.late ? 'bad' : '') + '">' + E(x.src) + '</span></a>'; }).join('') + '</div>' : H.empty('🗓️', 'আজকের জন্য কোনো কাজ নেই।') + '<div class="h4-dash-cta"><a class="h4-btn pri" href="#/hub/week?m=day">＋ Add Today’s Task</a></div>';
    h += '</section>';
    /* Study time + goal (v115f) */
    var l7 = H.last7(), wsum = l7.reduce(function (t, x) { return t + x.secs; }, 0), wbest = Math.max.apply(null, l7.map(function (x) { return x.secs; }).concat([0])), wmx = Math.max(wbest, 1), left = Math.max(0, d.goalSecs - d.todaySecs), DN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'];
    h += '<section class="h4-card h4-pro h4-d-study" style="--c:#8b7cf6"><div class="h4-pro-h"><span class="h4-pro-ic" aria-hidden="true">⏱</span><div class="h4-pro-t"><h3>পড়ার সময়</h3><small>আজকের লক্ষ্য ' + U.dur(d.goalSecs) + '</small></div><span class="h4-pro-badge h4-flame">🔥 ' + bd(d.streak) + ' দিন</span></div>';
    h += '<div class="h4-pro-row"><div class="h4-ring2" style="--pv:' + Math.min(100, goalPct) + '"><b>' + bd(Math.min(100, goalPct)) + '%</b></div><div><b class="h4-pro-big">' + U.dur(d.todaySecs) + '</b><div class="h4-mut">আজ পড়েছেন</div><div class="h4-mut">' + (left ? 'লক্ষ্যে পৌঁছাতে আরও ' + U.dur(left) : 'আজকের লক্ষ্য পূর্ণ 🎉') + '</div></div></div>';
    h += '<div class="h4-pro-kpis k3"><div class="h4-pk" style="--k:#8b7cf6"><b>' + U.dur(d.weekSecs) + '</b><span>এই সপ্তাহে</span></div><div class="h4-pk" style="--k:#3fa7c4"><b>' + U.dur(Math.round(wsum / 7)) + '</b><span>দৈনিক গড়</span></div><div class="h4-pk" style="--k:#f2b45a"><b>' + U.dur(wbest) + '</b><span>সেরা দিন</span></div></div>';
    h += '<div class="h4-spark h4-spark2" style="--c:#8b7cf6">' + l7.map(function (x, i) { var dt = new Date(x.k + 'T00:00:00'); return '<div class="h4-sp"><i class="' + (x.secs ? '' : 'z') + '" title="' + H.fmtDate(x.k) + ' · ' + U.dur(x.secs) + '" style="height:' + Math.max(8, Math.round(x.secs / wmx * 100)) + '%;animation-delay:' + (i * 60) + 'ms"></i><em>' + (isNaN(dt) ? '' : DN[dt.getDay()]) + '</em></div>'; }).join('') + '</div>';
    h += '<div class="h4-row h4-pro-cta"><a class="h4-btn sm pri" href="#/hub/study-room">▶ Study Room</a></div></section>';
    if (full) {
    /* Upcoming exams */
    h += '<section class="h4-card h4-d-third" style="--c:#2bb3a3"><h3>🎯 আসন্ন পরীক্ষা</h3>';
    h += ex ? '<div class="h4-row" style="gap:12px"><div class="h4-ring" style="--p:' + Math.max(4, 100 - Math.min(100, ex.left)) + ';--c:#2bb3a3"><b>' + bd(ex.left) + '</b></div><div><b>' + E(ex.n) + '</b><div class="h4-mut">' + (ex.left === 0 ? 'আজই পরীক্ষা!' : bd(ex.left) + ' দিন বাকি') + ' · ' + H.fmtDate(ex.d) + '</div></div></div>' + (d.exams.length > 1 ? '<div class="h4-mut" style="margin-top:7px">পরের: ' + d.exams.slice(1, 3).map(function (x) { return E(x.n) + ' (' + bd(x.left) + ' দিন)'; }).join(', ') + '</div>' : '') : H.empty('📅', 'কোনো পরীক্ষা যোগ করা নেই');
    h += '<div class="h4-row" style="margin-top:8px"><a class="h4-btn sm" href="#/hub/exam-center">Exam Center</a></div></section>';
    /* Revision summary card removed from the dashboard by request. */
    /* Weekly goal */
    h += '<section class="h4-card h4-d-third" style="--c:#3fa7c4"><h3>🗓 সাপ্তাহিক লক্ষ্য</h3>' + (d.ww.total ? '<div class="h4-row" style="gap:12px">' + H.ring(H.pct(d.ww.done, d.ww.total), '', '#3fa7c4') + '<div><b>' + bd(d.ww.done) + '/' + bd(d.ww.total) + ' টাস্ক</b><div class="h4-mut">' + (d.ww.goal ? E(d.ww.goal) : 'Whole Week মোড') + '</div></div></div>' : H.empty('🎯', 'এই সপ্তাহের লক্ষ্য ঠিক করুন')) + '<div class="h4-row" style="margin-top:8px"><a class="h4-btn sm" href="#/hub/week">Weekly Planner</a></div></section>';
    /* Overall progress */
    h += '<section class="h4-card h4-d-third" style="--c:#3dbd9b"><h3>📈 সামগ্রিক অগ্রগতি</h3><div class="h4-row" style="gap:12px">' + H.ring(d.syl.pct, '', '#3dbd9b') + '<div><b>' + bd(d.syl.mastered) + '/' + bd(d.syl.total) + '</b><div class="h4-mut">অধ্যায় Mastered</div><div class="h4-mut">শিখছি ' + bd(d.syl.learning) + ' · শুরু হয়নি ' + bd(d.syl.notStarted) + '</div></div></div><div class="h4-row" style="margin-top:8px"><a class="h4-btn sm" href="#/hub/syllabus">Syllabus Tracker</a></div></section>';
    }
    h += '</div>';
    return h;
  }
  H.dashboardHTML = dashboardHTML;

  /* ───────── home (v179 premium redesign) ───────── */
  var FAV = 'clpro_fav';
  function favs() { var a = U.load(FAV, []); return Array.isArray(a) ? a : []; }
  function isFav(k) { return favs().indexOf(k) >= 0; }
  function toggleFav(k) { var a = favs(), i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.unshift(k); U.save(FAV, a.slice(0, 24)); return i < 0; }

  /* presentation data (icons, short copy, accents) lives in hub-home-data.js; tool ids and routes stay here */
  var HH = window.CL_HUBHOME || { icons: {}, cats: {}, tools: {}, essential: {}, svg: function () { return ''; } };
  function ico(name, cls) { return HH.svg(name, cls); }
  function toolIcon(t) { var k = HH.icons[t.id] ? t.id : (HH.icons[t.href] ? t.href : ((HH.cats[t.cat] || {}).icon || 'all')); return ico(k); }
  function catShort(c) { return (HH.cats[c.id] || {}).short || c.title; }

  /* v185: decorative animated preview (hub-previews-v185.js); a failure here must never break the card */
  function preview(t, c) { try { return window.CL_HUBPREV ? window.CL_HUBPREV.html(String(t.href).replace(/^#\/hub\//, ''), c.id) : ''; } catch (e) { return ''; } }
  function tileHTML(t, i) {
    var c = catOf(t.id), pinned = isFav(t.href), inf = HH.tools[t.id] || [t.desc || '', ''];
    var q = [t.label, t.desc, inf[0], inf[1], t.tags, c.title, catShort(c)].join(' ').toLowerCase();
    return '<div class="shx-tool' + (HH.essential[t.id] ? ' is-key' : '') + '" style="--c:' + c.c + ';--i:' + Math.min(i, 8) + '" data-q="' + E(q) + '" data-cat="' + c.id + '" data-id="' + E(String(t.href).replace(/^#\/hub\//, '')) + '">' +
      '<a class="shx-open" href="' + E(t.href) + '">' + preview(t, c) + '<span class="shx-ico">' + toolIcon(t) + '</span><span class="shx-body"><b class="shx-name">' + E(t.label) + '</b><span class="shx-desc">' + E(inf[0]) + '</span>' + (inf[1] ? '<span class="shx-why">' + E(inf[1]) + '</span>' : '') + '</span><span class="shx-go" aria-hidden="true">' + ico('arrow') + '</span></a>' +
      '<button type="button" class="shx-pin" data-pin="' + E(t.href) + '" aria-pressed="' + pinned + '" aria-label="' + (pinned ? 'Unpin ' : 'Pin ') + E(t.label) + '" title="' + (pinned ? 'Unpin' : 'Pin to top') + '">' + ico('star') + '</button></div>';
  }
  function pinChip(t) { var c = catOf(t.id); return '<a class="shx-chip" href="' + E(t.href) + '" style="--c:' + c.c + '">' + toolIcon(t) + '<span>' + E(t.label) + '</span></a>'; }
  function pinsHTML() {
    var all = catalogue();
    return favs().map(function (k) { return all.filter(function (t) { return t.href === k; })[0]; }).filter(Boolean).map(pinChip).join('');
  }

  /* ───────── My Study Dashboard (v180 · Hogwarts study ledger) ─────────
     Same live data as before (H.snap / H.last7); presentation only. No <section> tags inside: the global
     "#app section{padding:25px 0!important}" rule would strip the side padding of anything built from one. */
  var RANKS = [[0, 'First Year', 'প্রথম বর্ষ'], [3, 'Apprentice', 'শিক্ষানবিস'], [7, 'Prefect', 'প্রিফেক্ট'], [14, 'Head Student', 'হেড স্টুডেন্ট'], [30, 'Archmage', 'আর্চমেজ']];
  var SPELLS = [
    ['Lumos', 'অন্ধকার চ্যাপ্টারে আলো জ্বালুন — আজ একটা কঠিন টপিক বেছে নিন।'],
    ['Accio Focus', 'ফোন দূরে রাখুন, মনোযোগকে ডেকে আনুন।'],
    ['Alohomora', 'যে অধ্যায়টা আটকে আছে, আজ তার তালা খুলে ফেলুন।'],
    ['Wingardium Leviosa', 'একটু একটু করে পড়লে সিলেবাসের ভার পালকের মতো হালকা।'],
    ['Expecto Patronum', 'পরীক্ষার ভয় তাড়াতে প্রস্তুতিই আপনার সবচেয়ে বড় রক্ষক।'],
    ['Revelio', 'আজ নিজের দুর্বল জায়গাটা খুঁজে বের করুন।'],
    ['Reparo', 'ভুল করা প্রশ্নগুলো আজ মেরামত করে ফেলুন।'],
    ['Protego', '২৫ মিনিটের একটা শিল্ড বানান — এর মধ্যে কোনো বিক্ষেপ নয়।'],
    ['Nox', 'ঘুমের সময় হলে বই বন্ধ — বিশ্রামও পড়ারই অংশ।']
  ];
  function spellHTML(i) {
    var n = SPELLS.length, k = ((i % n) + n) % n, sp = SPELLS[k];
    return '<span class="shd-spell-ic">' + ico('wand') + '</span><span class="shd-spell-t"><b>' + E(sp[0]) + '</b><span>' + E(sp[1]) + '</span></span><span class="shd-spell-next" aria-hidden="true">' + ico('sparkle') + '</span>';
  }
  function dashHTML() {
    var d = H.snap(), goalPct = Math.min(100, H.pct(d.todaySecs, d.goalSecs)), tTotal = d.tasksDone + d.tasksOpen, tPct = tTotal ? Math.round(d.tasksDone / tTotal * 100) : 0, ex = d.exams[0];
    var open = d.tasks.filter(function (x) { return !x.done; }), l7 = H.last7(), WD = ['র', 'সো', 'ম', 'বু', 'বৃ', 'শু', 'শ'];
    var left = Math.max(0, d.goalSecs - d.todaySecs);
    /* rank + house points — derived from data the app already keeps, nothing new is stored */
    var rk = 0; RANKS.forEach(function (r, i) { if (d.streak >= r[0]) rk = i; });
    var nx = RANKS[rk + 1], rp = nx ? Math.round((d.streak - RANKS[rk][0]) / (nx[0] - RANKS[rk][0]) * 100) : 100;
    var pts = Math.floor(d.todaySecs / 60) + d.tasksDone * 10 + d.streak * 5;
    var R = 42, CIRC = Math.round(2 * Math.PI * R * 10) / 10, off = Math.round(CIRC * (1 - goalPct / 100) * 10) / 10;
    var h = '<div class="shd">';
    /* rank ribbon */
    h += '<div class="shd-rank shd-t" style="--i:0"><span class="shd-rank-ic">' + ico('trophy') + '</span><span class="shd-rank-t"><b>' + RANKS[rk][1] + '</b><span>' + (nx ? bd(Math.max(0, nx[0] - d.streak)) + ' দিন পরে ' + nx[1] : 'সর্বোচ্চ র‍্যাঙ্ক! ✨') + '</span></span><span class="shd-pts"><b>' + bd(pts) + '</b><span>হাউস পয়েন্ট</span></span><i class="shd-rank-bar" aria-hidden="true"><u style="--w:' + Math.max(rp > 0 ? 5 : 0, rp) + '%"></u></i></div>';
    /* hero: the Time-Turner ring */
    h += '<a class="shd-hero shd-t" style="--c:#a08cf0;--i:1" href="#/hub/study-room"><span class="shd-ringbox"><svg class="shd-ring" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><linearGradient id="shdRg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".55" stop-color="#f1b843"/><stop offset="1" stop-color="#c98a22"/></linearGradient></defs><circle class="shd-ring-t" cx="50" cy="50" r="' + R + '"/><circle class="shd-ring-p" cx="50" cy="50" r="' + R + '" stroke="url(#shdRg)" style="--len:' + CIRC + ';--off:' + off + '" stroke-dasharray="' + CIRC + '"/></svg>' + (goalPct < 100 ? '<span class="shd-orbit" aria-hidden="true"><i></i></span>' : '') + '<span class="shd-ring-c">' + ico(goalPct >= 100 ? 'sparkle' : 'exam') + '<b>' + bd(goalPct) + '%</b></span></span>' +
      '<span class="shd-hero-t"><em>Time-Turner</em><b>' + U.dur(d.todaySecs) + '</b><span class="shd-lab">আজ পড়েছেন</span><span class="shd-sub">' + (goalPct >= 100 ? 'আজকের লক্ষ্য পূর্ণ 🎉' : 'লক্ষ্য ' + U.dur(d.goalSecs) + ' · আরও ' + U.dur(left)) + '</span></span><span class="shd-go" aria-hidden="true">' + ico('arrow') + '</span></a>';
    /* tasks + streak */
    h += '<div class="shd-duo">';
    h += '<a class="shd-stat shd-t" style="--c:#5b93ef;--i:2" href="#/hub/week?m=day"><span class="shd-bd"><span class="shd-badge">' + ico('scroll') + '</span><em>Owl Post</em></span><b class="shd-val">' + bd(d.tasksOpen) + '</b><span class="shd-lab">আজকের কাজ বাকি</span><span class="shd-sub">' + (tTotal ? 'শেষ ' + bd(d.tasksDone) + '/' + bd(tTotal) + (d.late ? ' · <i class="bad">দেরি ' + bd(d.late) + '</i>' : '') : 'আজ কোনো টাস্ক নেই') + '</span><img class="shd-owl" src="assets/images/hp/owl.svg" alt="" width="46" height="46" loading="lazy" decoding="async"><i class="shd-bar"><u style="--w:' + Math.max(tPct > 0 ? 5 : 0, tPct) + '%"></u></i></a>';
    h += '<a class="shd-stat shd-t" style="--c:#f09a4a;--i:3" href="#/hub/study-room"><span class="shd-bd"><span class="shd-badge shd-fl">' + ico('flame') + '</span><em>Phoenix Flame</em></span><b class="shd-val">' + bd(d.streak) + ' দিন</b><span class="shd-lab">পড়ার স্ট্রিক</span>' +
      '<span class="shd-candles" aria-hidden="true">' + l7.map(function (x, i) { var dt = new Date(x.k + 'T00:00:00'); return '<span class="shd-cd' + (x.secs ? ' on' : '') + (i === 6 ? ' today' : '') + '" style="--j:' + i + '" title="' + H.fmtDate(x.k) + ' · ' + U.dur(x.secs) + '"><i></i><u></u><em>' + (isNaN(dt) ? '' : WD[dt.getDay()]) + '</em></span>'; }).join('') + '</span>' +
      '<span class="shd-sub">এই সপ্তাহে ' + U.dur(d.weekSecs) + '</span></a>';
    h += '</div>';
    /* exam countdown */
    var exDays = ex ? ex.left : 0, exPct = ex ? Math.max(6, 100 - Math.min(100, exDays)) : 0;
    h += '<a class="shd-exam shd-t" style="--c:#e0647a;--i:4" href="#/hub/exam-center"><span class="shd-exam-ic"><i></i><i></i>' + ico('exam-center') + '</span><span class="shd-exam-t"><em>O.W.L.s Countdown</em><span class="shd-lab">' + (ex ? E(ex.n) : 'আসন্ন পরীক্ষা') + '</span><span class="shd-sub">' + (ex ? H.fmtDate(ex.d) + (d.exams.length > 1 ? ' · আরও ' + bd(d.exams.length - 1) + 'টি' : '') : 'পরীক্ষা যোগ করুন') + '</span></span><b class="shd-val">' + (ex ? (exDays === 0 ? 'আজই!' : bd(exDays) + '<small> দিন</small>') : '—') + '</b>' + (ex ? '<i class="shd-bar"><u style="--w:' + exPct + '%"></u></i>' : '') + '</a>';
    /* spell of the day (tap for another one) */
    var si = (H._spellI == null) ? new Date().getDate() : H._spellI;
    h += '<button type="button" class="shd-spell shd-t" id="shdSpell" style="--i:5" data-i="' + si + '" aria-label="আজকের মন্ত্র — আরেকটি দেখতে ট্যাপ করুন">' + spellHTML(si) + '</button>';
    /* today's tasks — a parchment scroll */
    h += '<div class="shd-scroll shd-t" style="--i:6"><div class="shd-scroll-h"><span class="shd-scroll-ic">' + ico('scroll') + '</span><b>আজকের টাস্ক</b><span class="shd-date">' + H.fmtDate(H.today()) + '</span></div>';
    h += open.length ? '<div class="shd-tasks">' + open.slice(0, 3).map(function (x) { return '<a class="shd-task" href="' + x.href + '"><i class="shd-seal" aria-hidden="true"></i><span>' + E(x.t) + '</span><em' + (x.late ? ' class="bad"' : '') + '>' + E(x.src) + '</em></a>'; }).join('') + (open.length > 3 ? '<a class="shd-more" href="#/hub/dashboard">আরও ' + bd(open.length - 3) + 'টি টাস্ক</a>' : '') + '</div>'
      : '<div class="shd-none"><img src="assets/images/hp/owl.svg" alt="" width="64" height="64" loading="lazy" decoding="async"><p>আজকের জন্য কোনো কাজ নেই — একটি যোগ করুন।</p></div>';
    h += '<div class="shd-actions"><a class="shd-btn pri" href="#/hub/week?m=day">' + ico('plus') + 'Add Today’s Task</a><a class="shd-btn" href="#/hub/study-room">' + ico('focus-timer') + 'Study Room</a></div></div>';
    return h + '</div>';
  }

  function homePage() {
    var cat = PREFS.get(); cat.cat = 'all'; PREFS.set(cat);
    var list = catalogue().filter(function (t) { return !t.hidden; });
    var hr = new Date().getHours(), greet = hr < 5 ? 'শুভ রাত্রি' : hr < 12 ? 'শুভ সকাল' : hr < 17 ? 'শুভ অপরাহ্ন' : hr < 20 ? 'শুভ সন্ধ্যা' : 'শুভ রাত্রি';
    var h = '<section class="w pgw hub h4 shx-home">';
    h += '<div class="shx-head shx-reveal"><h1><span class="shx-t1">GOLDEN SNITCH</span><span class="shx-dot" aria-hidden="true">·</span><span class="shx-t2">STUDENT HUB</span></h1><p class="shx-sub"><b>' + greet + '!</b> পরিকল্পনা, মনোযোগ, রিভিশন, পরীক্ষা ও অগ্রগতি — সব এক জায়গায়। <span class="shx-count">' + bd(list.length) + 'টি টুল</span></p></div>';
    h += '<div class="shx-dash shx-reveal" id="hxDash" role="region" aria-labelledby="shxDashT"><span class="shd-star a" aria-hidden="true"></span><span class="shd-star b" aria-hidden="true"></span><span class="shd-star c" aria-hidden="true"></span><span class="shd-star d" aria-hidden="true"></span><img class="shd-snitch" src="assets/images/hp/snitch.svg" alt="" width="62" height="36" decoding="async"><div class="shx-dash-h"><h2 id="shxDashT">My Study Dashboard</h2><a class="shx-link" href="#/hub/dashboard">Full dashboard' + ico('arrow') + '</a></div><div id="h4Dash">' + dashHTML() + '</div></div>';
    h += '<div class="shx-find shx-reveal" id="h4Find" role="search"><label class="shx-search">' + ico('search') + '<input type="search" id="h4Q" placeholder="Search tools — e.g. GPA, Formula, Flashcards…" autocomplete="off" aria-label="Search tools"><button type="button" class="shx-clear" id="h4Clear" aria-label="Clear search" hidden>' + ico('close') + '</button></label>';
    h += '<div class="shx-cats" id="h4Chips" role="group" aria-label="Browse by category"><button type="button" class="shx-cat shx-cat-all" data-cat="all" aria-pressed="true">' + ico('all') + '<span>All tools</span><em>' + bd(list.length) + '</em></button>' +
      CATS.filter(function (c) { return c.id !== 'dashboard'; }).map(function (c) { var n = list.filter(function (t) { return t.cat === c.id; }).length; return '<button type="button" class="shx-cat" data-cat="' + c.id + '" aria-pressed="false" style="--c:' + c.c + '" title="' + E(c.title) + '">' + ico((HH.cats[c.id] || {}).icon || 'all') + '<span>' + E(catShort(c)) + '</span><em>' + bd(n) + '</em></button>'; }).join('') +
      '<button type="button" class="shx-cat shx-cat-jump" data-cat="dashboard" style="--c:' + ((HH.cats.dashboard || {}).c || '#d9bb70') + '" title="My Study Dashboard">' + ico('dashboard') + '<span>Dashboard</span></button></div>';
    h += '<p class="shx-status" id="h4Status" aria-live="polite"></p></div>';
    h += '<div class="shx-pinbox shx-reveal" id="h4PinBox" style="--c:#e3c987"><div class="shx-pin-h">' + ico('star') + '<b>Pinned tools</b></div><div class="shx-pinned" id="h4Pins">' + pinsHTML() + '</div><p class="shx-hint" id="h4Hint"' + (favs().length ? ' hidden' : '') + '>Pin the tools you use most — tap the star on any card and it will wait for you here.</p></div>';
    var n = 0;
    CATS.forEach(function (c) {
      if (c.id === 'dashboard') return;
      var items = list.filter(function (t) { return t.cat === c.id; }).sort(function (a, b) { return (b.priority || 0) - (a.priority || 0); });
      if (!items.length) return;
      h += '<section class="shx-sec shx-reveal" data-sec="' + c.id + '" style="--c:' + c.c + '" aria-labelledby="shx-h-' + c.id + '"><div class="shx-sec-h"><span class="shx-sec-ic" aria-hidden="true">' + ico((HH.cats[c.id] || {}).icon || 'all') + '</span><div class="shx-sec-t"><h2 id="shx-h-' + c.id + '">' + E(c.title) + '</h2><p>' + E(c.bn) + '</p></div><span class="shx-n">' + bd(items.length) + 'টি</span></div><div class="shx-grid">' + items.map(function (t, i) { n++; return tileHTML(t, i); }).join('') + '</div></section>';
    });
    h += '<div class="shx-empty" id="h4None" hidden><img src="assets/images/hp/owl.svg" alt="" width="88" height="88" loading="lazy" decoding="async"><b>No matching tool</b><span>Try a shorter word, or browse by category.</span><button type="button" class="shx-btn" id="h4Reset">Show all tools</button></div></section>';
    return h;
  }
  function mountHome(app) {
    var root = app.querySelector('.shx-home'); if (!root || root._b) return; root._b = 1;
    var q = root.querySelector('#h4Q'), clr = root.querySelector('#h4Clear'), status = root.querySelector('#h4Status'), timer = 0, io = null;
    var cards = H.$$('.shx-tool', root), secs = H.$$('.shx-sec', root), total = cards.length;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var bt = H._backTool; H._backTool = null;
    if (bt) { var jump = function () { var t = root.querySelector('.shx-tool[data-id="' + bt + '"]'); var y = 0; if (t && !t.hidden) y = Math.max(0, t.getBoundingClientRect().top + window.pageYOffset - window.innerHeight / 3); window.scrollTo({ top: y, behavior: 'instant' }); }; jump(); setTimeout(jump, 60); setTimeout(jump, 260); }
    /* gentle scroll-reveal: transform/opacity only, observer detaches after the first reveal */
    if (!reduce && 'IntersectionObserver' in window) {
      root.classList.add('shx-anim');
      io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.03 });
      H.$$('.shx-reveal', root).forEach(function (el) { io.observe(el); });
    }
    function apply() {
      var raw = q.value.trim().toLowerCase(), terms = raw ? raw.split(/\s+/) : [], cat = PREFS.get().cat, shown = 0;
      secs.forEach(function (sec) {
        var vis = 0, okc = cat === 'all' || sec.getAttribute('data-sec') === cat;
        H.$$('.shx-tool', sec).forEach(function (t) {
          var hay = t.getAttribute('data-q'), hit = okc && terms.every(function (w) { return hay.indexOf(w) >= 0; });
          if (t.hidden === hit) t.hidden = !hit; if (hit) vis++;
        });
        if (sec.hidden === !!vis) sec.hidden = !vis; shown += vis;
      });
      var none = root.querySelector('#h4None'); if (none) none.hidden = shown > 0;
      var pb = root.querySelector('#h4PinBox'); if (pb) pb.hidden = !!raw || cat !== 'all';
      clr.hidden = !raw;
      var filtered = !!raw || cat !== 'all';
      status.textContent = !filtered ? bd(total) + ' tools — pin your favourites with the star' : shown ? 'Showing ' + bd(shown) + ' of ' + bd(total) + ' tools' + (raw ? ' for “' + q.value.trim() + '”' : '') : '';
      status.classList.toggle('is-f', filtered);
    }
    function replay() { if (!io) return; secs.forEach(function (s) { if (!s.hidden) { s.classList.remove('is-in'); io.observe(s); } }); }
    function setCat(c, scroll) {
      var p = PREFS.get(); p.cat = c; PREFS.set(p);
      H.$$('#h4Chips .shx-cat', root).forEach(function (b) { if (b.getAttribute('data-cat') !== 'dashboard') b.setAttribute('aria-pressed', b.getAttribute('data-cat') === c); });
      apply(); replay();
      if (scroll) { var f = root.querySelector('#h4Find'); f && f.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }
    }
    q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(apply, 90); clr.hidden = !q.value; });
    root.addEventListener('click', function (e) {
      var pin = e.target.closest('.shx-pin');
      if (pin) {
        e.preventDefault(); e.stopPropagation();
        var on = toggleFav(pin.getAttribute('data-pin')), nm = (pin.closest('.shx-tool').querySelector('.shx-name') || {}).textContent || '';
        pin.setAttribute('aria-pressed', on); pin.setAttribute('aria-label', (on ? 'Unpin ' : 'Pin ') + nm); pin.title = on ? 'Unpin' : 'Pin to top';
        pin.classList.remove('pop'); void pin.offsetWidth; pin.classList.add('pop');
        var box = root.querySelector('#h4Pins'), hasF = favs().length; box.innerHTML = pinsHTML(); box.hidden = !hasF; root.querySelector('#h4Hint').hidden = !!hasF;
        if (on) { var fc = box.querySelector('.shx-chip'); if (fc) fc.classList.add('is-new'); }
        return;
      }
      var sp = e.target.closest('#shdSpell');
      if (sp) { var ni = (parseInt(sp.getAttribute('data-i'), 10) || 0) + 1; H._spellI = ni; sp.setAttribute('data-i', ni); sp.classList.remove('is-swap'); void sp.offsetWidth; sp.innerHTML = spellHTML(ni); sp.classList.add('is-swap'); return; }
      var chip = e.target.closest('#h4Chips .shx-cat');
      if (chip) {
        var c = chip.getAttribute('data-cat');
        if (c === 'dashboard') { var dsh = root.querySelector('#hxDash'); if (dsh) { dsh.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); dsh.classList.remove('is-ping'); void dsh.offsetWidth; dsh.classList.add('is-ping'); } return; }
        setCat(c, c !== 'all' || !!q.value.trim());
        return;
      }
      if (e.target.closest('#h4Clear')) { q.value = ''; apply(); q.focus(); return; }
      if (e.target.closest('#h4Reset')) { q.value = ''; setCat('all', false); }
    });
    apply();
    if (window.CL_HUBPREV) { try { window.CL_HUBPREV.mount(root); } catch (e) {} }
    /* gentle refresh of the live dashboard while the home is open — only touches the DOM when something changed */
    clearInterval(H._homeT); H._homeT = setInterval(function () { var d = document.getElementById('h4Dash'); if (!d) { clearInterval(H._homeT); return; } if (document.hidden) return; var s = dashHTML(); if (s !== d._s) { d._s = s; d.classList.add('shx-static'); d.innerHTML = s; } }, 60000);
  }

  /* ───────── tool pages: simple back navigation ───────── */
  function routeId() { return (location.hash.replace(/^#\/?/, '').split('/')[1] || '').split('?')[0]; }
  function navHTML(id) {
    var c = catOf(id);
    return '<div class="h4-crumb" style="--c:' + c.c + '"><a href="#/hub" data-h4cat="' + c.id + '">← Student Hub</a></div>';
  }
  function decorate(html, id) {
    if (!html || html.indexOf('hub-tool-page') < 0) return html;
    html = html.replace('class="w pgw hub hub-tool-page', 'class="w pgw hub h4 hub-tool-page');
    return html.replace(/<div class="hub-tool-page-nav">[\s\S]*?<\/div>/, navHTML(id));
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-h4cat]'); if (a) { H._backTool = routeId(); var p = PREFS.get(); p.cat = a.getAttribute('data-h4cat'); PREFS.set(p); } });

  /* ───────── redirects for merged tools ───────── */
  var REDIR = {
    cornell: function () { var s = H.store('notesui', { type: 'all' }); var v = s.get(); v.type = 'cornell'; s.set(v); return '#/hub/notes'; },
    feynman: function () { var s = H.store('notesui', { type: 'all' }); var v = s.get(); v.type = 'feynman'; s.set(v); return '#/hub/notes'; },
    journal: function () { var s = H.store('notesui', { type: 'all' }); var v = s.get(); v.type = 'journal'; s.set(v); return '#/hub/notes'; }
  };
  Object.keys(REMOVED).forEach(function (k) { REDIR[k] = function () { return '#/hub'; }; });
  H.redirects = REDIR;

  var prevPage = HUB.pages.hub, prevMount = HUB.mount;
  HUB.pages.hub = function () {
    var id = routeId();
    if (!id) return homePage();
    if (id === 'focus-timer') return '<section class="w pgw hub h4 hub-tool-page focus-timer-page">' +
      '<a class="focus-timer-back" href="#/hub" data-h4cat="focus"><span aria-hidden="true">←</span> Back to Student Hub</a>' +
      '<span class="h4-eyebrow focus-timer-eyebrow">FOCUS · RESET · REPEAT</span><h1>Focus Timer</h1>' +
      '<section class="h4-card focus-timer-card" style="--c:#b99a58">' +
      '<div class="focus-timer-mark" aria-hidden="true"><svg viewBox="0 0 48 48" role="presentation"><circle cx="24" cy="27" r="15.5"/><path d="M24 18v9l6 3.5M19 5.5h10M24 5.5v5M35.2 13.8l3-3"/><path d="M12.5 15.5 10 13M36 27h-2" opacity=".6"/></svg></div>' +
      '<div class="focus-timer-copy"><span class="focus-timer-kicker">YOUR FOCUS SPACE</span><h3>Make time for meaningful progress</h3><small>Choose a session, set your break, and give one task your full attention.</small></div>' +
      '<p class="h4-mut focus-timer-description">Every completed session is saved to your study history and Time-Turner, helping you track your progress with clarity.</p>' +
      '<button type="button" class="h4-btn pri focus-timer-start" data-gc="focus-open"><span aria-hidden="true">▶</span> Start a Focus Session</button>' +
      '</section></section>';
    if (REDIR[id]) { var to = REDIR[id](); setTimeout(function () { location.replace(to); }, 0); return '<section class="w pgw hub h4"></section>'; }
    var html = prevPage ? prevPage.apply(this, arguments) : '';
    return decorate(html, id);
  };
  HUB.mount = function (pg, app) {
    clearInterval(H._homeT);
    if (prevMount) prevMount(pg, app);
    if (pg !== 'hub') return;
    var id = routeId();
    if (!id) { mountHome(app); return; }
    if (id === 'geometry') bindGeometry();
    if (id === 'week' && /[?&]m=day(?:&|$)/.test(location.hash)) {
      setTimeout(function () { var input = document.getElementById('dT'); if (input) { input.focus({ preventScroll: true }); input.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 80);
    }
    if (H.onMount && H.onMount[id]) { try { H.onMount[id](app); } catch (e) { } }
    deadlineNudge();
  };
  H.onMount = {};

  /* The original geometry board was never wired to its canvas — bind it once on the document. */
  var geoBound = false;
  function bindGeometry() {
    if (geoBound) return; geoBound = true;
    document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('#geomCanvas')) CORE.geoDown(e); });
    document.addEventListener('pointermove', function (e) { if (e.target.closest && e.target.closest('#geomCanvas')) CORE.geoMove(e); });
    document.addEventListener('pointerup', function (e) { if (e.target.closest && e.target.closest('#geomCanvas')) CORE.geoUp(e); });
    document.addEventListener('pointercancel', function (e) { if (e.target.closest && e.target.closest('#geomCanvas')) CORE.geoUp(e); });
  }

  /* ───────── deadline + class reminders (light: one interval, 30 s) ───────── */
  function deadlineNudge() {
    var p = PREFS.get(), t = H.today(); if (!p.deadlineAlert || p.lastAlert === t) return;
    var late = H.boardItems().filter(function (i) { return i.status !== 'done' && i.due && i.due < t; }).length, due = H.boardItems().filter(function (i) { return i.status !== 'done' && i.due === t; }).length;
    if (late || due) { p.lastAlert = t; PREFS.set(p); U.toast((late ? '⚠️ ' + bd(late) + 'টি অ্যাসাইনমেন্ট দেরি হয়েছে' : '') + (late && due ? ' · ' : '') + (due ? '⏳ ' + bd(due) + 'টির ডেডলাইন আজ' : '')); }
  }
  var lastRemind = '';
  function classTick() {
    var p = PREFS.get(); if (!p.classRemind) return;
    var n = H.nextClass(); if (!n || n.now || n.diff > p.classRemind || n.diff < 1) return;
    var key = H.today() + n.start + n.subject; if (lastRemind === key) return; lastRemind = key;
    var msg = '🔔 ' + n.subject + ' ক্লাস ' + bd(Math.round(n.diff)) + ' মিনিট পরে (' + n.start + ')';
    U.toast(msg); U.beep([[740, 0, .15], [988, .2, .25]]);
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification('Golden Snitch · ক্লাস রিমাইন্ডার', { body: msg }); } catch (e) { }
  }
  setInterval(classTick, 30000);

  /* ───────── wrap existing tools: Class Routine · Assignment Board ───────── */
  function wrapTool(id, fn) { var t = HP.byId(id); if (t) fn(t); }
  wrapTool('routine', function (t) {
    var r0 = t.render, c0 = t.click, m0 = t.mount, un0 = t.unmount, tm = 0;
    function panel() {
      var n = H.nextClass(), p = PREFS.get(), perm = ('Notification' in window) ? Notification.permission : 'unsupported';
      return '<div class="h4 h4-card" id="h4Next" style="--c:#4a7bd6"><h3>⏭ পরের ক্লাস</h3>' + (n ? '<div class="h4-row" style="gap:16px"><div><div style="font-size:1.2rem;font-weight:700">' + E(n.subject) + '</div><div class="h4-mut">' + E(n.teacher || '') + ' ' + n.start + ' – ' + n.end + '</div></div><div class="h4-sp"></div><div style="text-align:right"><div class="h4-eyebrow">' + (n.now ? 'চলছে' : 'কাউন্টডাউন') + '</div><b style="font-size:1.4rem" id="h4NextT">' + (n.now ? bd(n.left) + ' মি বাকি' : ftime(n.diff)) + '</b></div></div>' : '<p class="h4-mut">রুটিনে ক্লাস যোগ করলে পরের ক্লাসের কাউন্টডাউন এখানে দেখাবে।</p>') +
        '<div class="h4-row" style="margin-top:10px"><span class="h4-mut">ক্লাস রিমাইন্ডার:</span><select class="h4-in" id="h4Rem" style="width:auto;min-height:36px">' + H.opts([[0, 'বন্ধ'], [5, '৫ মিনিট আগে'], [10, '১০ মিনিট আগে'], [15, '১৫ মিনিট আগে'], [30, '৩০ মিনিট আগে']], p.classRemind) + '</select>' + (perm === 'default' ? '<button type="button" class="h4-btn sm" data-a="h4-notif">🔔 ব্রাউজার নোটিফিকেশন চালু করুন</button>' : '') + '</div><p class="h4-mut" style="margin:6px 0 0">রিমাইন্ডার সাইট খোলা থাকলে টোস্ট ও শব্দে জানায়।</p></div>';
    }
    t.render = function () { return panel() + r0.call(t); };
    t.click = function (el, e) { if (el.dataset.a === 'h4-notif') { try { Notification.requestPermission().then(function () { HP.paint(); }); } catch (x) { } return; } return c0 && c0.call(t, el, e); };
    t.change = (function (old) { return function (el, e) { if (el.id === 'h4Rem') { var p = PREFS.get(); p.classRemind = +el.value || 0; PREFS.set(p); U.toast(p.classRemind ? 'রিমাইন্ডার চালু' : 'রিমাইন্ডার বন্ধ'); return; } if (old) return old.call(t, el, e); }; })(t.change);
    t.mount = function (root) { if (m0) m0.call(t, root); clearInterval(tm); tm = setInterval(function () { var el = document.getElementById('h4NextT'); if (!el) { clearInterval(tm); return; } var n = H.nextClass(); if (n) el.textContent = n.now ? bd(n.left) + ' মি বাকি' : ftime(n.diff); }, 20000); };
    t.unmount = function () { clearInterval(tm); if (un0) un0.call(t); };
  });
  wrapTool('board', function (t) {
    var r0 = t.render, c0 = t.click;
    function radar() {
      var today = H.today(), items = H.boardItems().filter(function (i) { return i.status !== 'done' && i.due; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
      var late = items.filter(function (i) { return i.due < today; }), soon = items.filter(function (i) { return i.due >= today && H.dayDiff(today, i.due) <= 3; });
      if (!late.length && !soon.length) return '<div class="h4 h4-card" style="--c:#2bb3a3"><h3>⏰ ডেডলাইন রাডার</h3><p class="h4-mut" style="margin:0">কোনো জরুরি ডেডলাইন নেই — চমৎকার! ✓</p></div>';
      function row(i, bad) { var d = H.dayDiff(today, i.due); return '<div class="h4-item"><span class="tt">' + E(i.title) + '<small>' + E(i.subject || '') + ' · ' + (bad ? bd(-d) + ' দিন দেরি' : d === 0 ? 'আজই শেষ' : bd(d) + ' দিন বাকি') + '</small></span><button type="button" class="h4-btn sm" data-a="h4-toplan" data-id="' + E(i.id) + '">＋ আজকের প্ল্যানে</button></div>'; }
      return '<div class="h4 h4-card" style="--c:' + (late.length ? '#ff7a8a' : '#f2b45a') + '"><h3>⏰ ডেডলাইন রাডার <small>' + (late.length ? '⚠️ ' + bd(late.length) + 'টি দেরি · ' : '') + bd(soon.length) + 'টি আসন্ন</small></h3><div class="h4-list">' + late.map(function (i) { return row(i, true); }).join('') + soon.map(function (i) { return row(i, false); }).join('') + '</div></div>';
    }
    t.render = function () { return radar() + r0.call(t); };
    t.click = function (el, e) {
      if (el.dataset.a === 'h4-toplan') {
        var it = H.boardItems().filter(function (i) { return i.id === el.dataset.id; })[0]; if (!it) return;
        var s = CORE.S(); if (s.plan.some(function (x) { return x.src === 'board:' + it.id; })) { U.toast('আগেই প্ল্যানে যোগ করা আছে'); return; }
        s.plan.unshift({ t: it.title, k: 0, subject: it.subject || 'অন্যান্য বিষয়', chapter: '', priority: it.prio === 'h' ? 'high' : it.prio === 'l' ? 'low' : 'medium', src: 'board:' + it.id });
        CORE.W(s); U.toast('Study Planner-এ যোগ হয়েছে ✓'); return;
      }
      return c0.call(t, el, e);
    };
  });

  /* settings for reminders live on the Data page; expose helpers */
  H.api = { catOf: catOf, toolInfo: toolInfo };
  /* keep the original tile count honest for site-level counters */
})();
