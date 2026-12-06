/* Golden Snitch Student Hub — Calendar Planner (core)
   Storage, date helpers, recurrence engine, event mutations (with undo), study statistics,
   House Points and badges. No DOM here. Everything lives in localStorage key `clh114_gscal`
   (picked up automatically by the Hub backup/restore). The legacy Whole Month Planner keeps
   its own data (clhub_v1.monthlyPlan) and is never touched by this file. */
(function () {
  'use strict';
  var KEY = 'clh114_gscal';
  var G = window.GS_CAL = window.GS_CAL || {};

  /* ───────── date helpers (all dates are local 'YYYY-MM-DD' keys) ───────── */
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  var dk = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var pd = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var dn = function (k) { var p = String(k).split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); };
  var addD = function (k, n) { var d = pd(k); d.setDate(d.getDate() + n); return dk(d); };
  var today = function () { return dk(new Date()); };
  var dow = function (k) { return pd(k).getDay(); };
  var validDate = function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k || '') && dk(pd(k)) === k; };
  var tmin = function (t) { if (!/^\d{1,2}:\d{2}$/.test(t || '')) return null; var p = t.split(':'); var h = +p[0], m = +p[1]; return h > 23 || m > 59 ? null : h * 60 + m; };
  var minT = function (m) { m = Math.max(0, Math.min(1439, Math.round(m))); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
  var dim = function (y, m) { return new Date(y, m, 0).getDate(); }; /* m = 1..12 */
  var monthKey = function (k) { return String(k).slice(0, 7); };
  var weekStart = function (k, ws) { var d = dow(k); return addD(k, -((d - ws + 7) % 7)); };
  var uid = function (p) { return (p || 'e') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  G.d = { pad: pad, dk: dk, pd: pd, dn: dn, addD: addD, today: today, dow: dow, valid: validDate, tmin: tmin, minT: minT, dim: dim, mk: monthKey, ws: weekStart, uid: uid, esc: esc };

  /* ───────── catalogues ───────── */
  var CATS = [
    { id: 'study', name: 'Study Session', color: '#5b8def', study: 1, task: 1, pts: 10 },
    { id: 'homework', name: 'Homework', color: '#e0a243', study: 1, task: 1, pts: 8 },
    { id: 'assignment', name: 'Assignment', color: '#d9665a', study: 0, task: 1, pts: 15 },
    { id: 'exam', name: 'Examination', color: '#b3263e', study: 0, task: 1, pts: 20 },
    { id: 'revision', name: 'Revision', color: '#3fb38a', study: 1, task: 1, pts: 10 },
    { id: 'class', name: 'Class', color: '#8a94a8', study: 0, task: 0, pts: 3 },
    { id: 'project', name: 'Project', color: '#9b7be0', study: 1, task: 1, pts: 12 },
    { id: 'personal', name: 'Personal Task', color: '#d6b25e', study: 0, task: 1, pts: 4 },
    { id: 'deadline', name: 'Important Deadline', color: '#ff7a59', study: 0, task: 1, pts: 12 }
  ];
  var SUBJ = [
    { name: 'Physics', color: '#4aa3ff' }, { name: 'Chemistry', color: '#36c28e' }, { name: 'Higher Mathematics', color: '#c58bff' }
  ];
  var PRIO = [{ id: 'low', name: 'Low', color: '#6fbf9a', w: 0 }, { id: 'medium', name: 'Medium', color: '#e6c15a', w: 1 }, { id: 'high', name: 'High', color: '#f08a4b', w: 2 }, { id: 'urgent', name: 'Urgent', color: '#e5484d', w: 3 }];
  var HOUSES = {
    '': { name: 'Hogwarts', motto: 'Draco dormiens nunquam titillandus', letter: 'H' },
    gryffindor: { name: 'Gryffindor', motto: 'Courage, bravery & chivalry', letter: 'G' },
    slytherin: { name: 'Slytherin', motto: 'Ambition, cunning & resourcefulness', letter: 'S' },
    ravenclaw: { name: 'Ravenclaw', motto: 'Wit, learning & wisdom', letter: 'R' },
    hufflepuff: { name: 'Hufflepuff', motto: 'Hard work, patience & loyalty', letter: 'H' }
  };
  var RANKS = [[0, 'First Year'], [60, 'Second Year'], [160, 'Third Year'], [320, 'Fourth Year'], [560, 'Fifth Year (O.W.L.s)'], [900, 'Sixth Year'], [1400, 'Seventh Year (N.E.W.T.s)'], [2200, 'Prefect'], [3200, 'Head of House']];
  G.CATS = CATS; G.SUBJ = SUBJ; G.PRIO = PRIO; G.HOUSES = HOUSES; G.RANKS = RANKS;

  /* ───────── store ───────── */
  function blank() {
    return {
      v: 1, events: [], subjects: [], cats: [],
      goals: { daily: 3, weekly: 18, byDate: {} },
      sessions: [], points: { log: [], badges: {} }, reflections: {}, inbox: [], fired: {},
      focus: null,
      prefs: { house: '', view: 'month', tab: 'cal', mode: 'cal', ws: 6, dens: 'comfy', hS: 6, hE: 24, legend: 1, showDone: 1, t24: 0, notif: 0 }
    };
  }
  var S = blank();
  function sanitize(o) {
    var b = blank();
    if (!o || typeof o !== 'object') return b;
    ['events', 'subjects', 'cats', 'sessions', 'inbox'].forEach(function (k) { if (Array.isArray(o[k])) b[k] = o[k].filter(function (x) { return x && typeof x === 'object'; }); });
    if (o.goals && typeof o.goals === 'object') { b.goals.daily = +o.goals.daily >= 0 ? +o.goals.daily : 3; b.goals.weekly = +o.goals.weekly >= 0 ? +o.goals.weekly : 18; b.goals.byDate = o.goals.byDate && typeof o.goals.byDate === 'object' ? o.goals.byDate : {}; }
    if (o.points && typeof o.points === 'object') { if (Array.isArray(o.points.log)) b.points.log = o.points.log.filter(function (x) { return x && x.k; }).map(function (x) { if (/^pens:/i.test(x.k || '') || /reflection/i.test(x.w || '')) return Object.assign({}, x, { k: String(x.k || '').replace(/^pens:/i, 'monthly:'), w: 'Monthly study bonus' }); return x; }); if (o.points.badges && typeof o.points.badges === 'object') { b.points.badges = Object.assign({}, o.points.badges); delete b.points.badges.pens; } }
    ['reflections', 'fired'].forEach(function (k) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) b[k] = o[k]; });
    if (o.focus && typeof o.focus === 'object') b.focus = o.focus;
    if (o.prefs && typeof o.prefs === 'object') Object.keys(b.prefs).forEach(function (k) { if (o.prefs[k] !== undefined) b.prefs[k] = o.prefs[k]; });
    if (['cal', 'turner', 'map', 'house'].indexOf(b.prefs.tab) < 0) b.prefs.tab = 'cal';
    b.events = b.events.filter(function (e) { return e.id && validDate(e.date); });
    return b;
  }
  function load() { try { S = sanitize(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { S = blank(); } }
  var lastErr = 0;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
    catch (e) { if (Date.now() - lastErr > 4000) { lastErr = Date.now(); G.toast && G.toast('Could not save — browser storage is full or blocked.', 'warn'); } return false; }
  }
  load();
  window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); G.emit && G.emit('external'); } });
  G.S = function () { return S; };
  G.save = save;
  G.prefs = function () { return S.prefs; };
  G.setPref = function (k, v) { S.prefs[k] = v; save(); };
  G.listeners = [];
  G.on = function (fn) { G.listeners.push(fn); };
  G.emit = function (what) { G.listeners.forEach(function (f) { try { f(what); } catch (e) { console.error(e); } }); };

  /* ───────── undo ───────── */
  var undoStack = [], redoStack = [];
  function snap(label) {
    undoStack.push({ label: label || 'change', events: JSON.stringify(S.events), sessions: JSON.stringify(S.sessions), subjects: JSON.stringify(S.subjects), cats: JSON.stringify(S.cats), goals: JSON.stringify(S.goals) });
    if (undoStack.length > 40) undoStack.shift(); redoStack.length = 0;
  }
  G.canUndo = function () { return undoStack.length > 0; };
  G.canRedo = function () { return redoStack.length > 0; };
  function cur() { return { events: JSON.stringify(S.events), sessions: JSON.stringify(S.sessions), subjects: JSON.stringify(S.subjects), cats: JSON.stringify(S.cats), goals: JSON.stringify(S.goals) }; }
  function restore(s) { S.events = JSON.parse(s.events); S.sessions = JSON.parse(s.sessions); S.subjects = JSON.parse(s.subjects); S.cats = JSON.parse(s.cats); S.goals = JSON.parse(s.goals); }
  G.undo = function () { var s = undoStack.pop(); if (!s) return null; var c = cur(); c.label = s.label; redoStack.push(c); restore(s); save(); return s.label; };
  G.redo = function () { var s = redoStack.pop(); if (!s) return null; var c = cur(); c.label = s.label; undoStack.push(c); restore(s); save(); return s.label; };
  G.snap = snap;

  /* ───────── catalogue lookups ───────── */
  G.cats = function () { return CATS.concat(S.cats); };
  G.cat = function (id) { var a = G.cats(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return CATS[0]; };
  G.subjects = function () { return SUBJ.concat(S.subjects); };
  G.subj = function (n) { var a = G.subjects(); for (var i = 0; i < a.length; i++) if (a[i].name === n) return a[i]; return null; };
  G.prio = function (id) { for (var i = 0; i < PRIO.length; i++) if (PRIO[i].id === id) return PRIO[i]; return PRIO[1]; };
  G.color = function (x) { return x.color || (G.cat(x.category) || CATS[0]).color; };
  G.addSubject = function (name, color) {
    name = String(name || '').trim().slice(0, 40); if (!name) return null;
    var ex = G.subj(name); if (ex) return ex;
    snap('add subject'); var s = { name: name, color: /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#e6c15a' }; S.subjects.push(s); save(); return s;
  };
  G.addCat = function (name, color, study) {
    name = String(name || '').trim().slice(0, 40); if (!name) return null;
    var low = name.toLowerCase(), a = G.cats();
    for (var i = 0; i < a.length; i++) if (a[i].name.toLowerCase() === low) return a[i];
    snap('add category'); var c = { id: 'c_' + uid('k'), name: name, color: /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#d6b25e', study: study ? 1 : 0, task: 1, pts: 6 }; S.cats.push(c); save(); return c;
  };
  G.removeSubject = function (name) { snap('remove subject'); S.subjects = S.subjects.filter(function (s) { return s.name !== name; }); save(); };
  G.removeCat = function (id) { snap('remove category'); S.cats = S.cats.filter(function (c) { return c.id !== id; }); S.events.forEach(function (e) { if (e.category === id) e.category = 'study'; }); save(); };

  /* ───────── recurrence engine ───────── */
  function recOn(ev) { return !!(ev.rec && ev.rec.f && ev.rec.f !== 'none'); }
  function matches(ev, d, sdn, iv) {
    var r = ev.rec, f = r.f;
    if (f === 'daily') return (dn(d) - sdn) % iv === 0;
    if (f === 'weekdays') { var w = dow(d); return w >= 1 && w <= 5; }
    if (f === 'weekly') {
      var days = r.d && r.d.length ? r.d : [dow(ev.date)];
      if (days.indexOf(dow(d)) < 0) return false;
      var ws = S.prefs.ws, a = Math.floor((dn(weekStart(d, ws)) - dn(weekStart(ev.date, ws))) / 7);
      return a >= 0 && a % iv === 0;
    }
    if (f === 'monthly') {
      var s = ev.date.split('-'), x = d.split('-'), diff = (+x[0] - +s[0]) * 12 + (+x[1] - +s[1]);
      if (diff < 0 || diff % iv) return false;
      return +x[2] === Math.min(+s[2], dim(+x[0], +x[1]));
    }
    return false;
  }
  function baseDates(ev, from, to) {
    var s = ev.date;
    if (!recOn(ev)) return s >= from && s <= to ? [s] : [];
    var r = ev.rec, out = [], end = r.until && r.until < to ? r.until : to;
    if (end < from || s > end) return [];
    var iv = Math.max(1, (r.n | 0) || 1), total = (r.cnt | 0) || 0, sdn = dn(s), cnt = 0, c = total ? s : (from > s ? from : s), guard = 0;
    while (c <= end && guard++ < 4500) {
      if (matches(ev, c, sdn, iv)) { cnt++; if (total && cnt > total) break; if (c >= from) out.push(c); }
      c = addD(c, 1);
    }
    return out;
  }
  function expand(ev, from, to, out) {
    var ex = ev.ex || {}, rec = recOn(ev), moved = false, k;
    for (k in ex) if (ex[k] && ex[k].o && ex[k].o.date) { moved = true; break; }
    var list = baseDates(ev, moved ? addD(from, -400) : from, moved ? addD(to, 400) : to);
    list.forEach(function (orig) {
      var e = ex[orig]; if (e && e.del) return;
      var ov = e && e.o || null, date = ov && ov.date || orig;
      if (date < from || date > to) return;
      var x = Object.assign({}, ev, ov || {});
      x.date = date; x.orig = orig; x.eid = ev.id; x.key = ev.id + '@' + orig; x.isRec = rec; x.moved = !!(ov && ov.date && ov.date !== orig);
      x.done = rec ? !!(ev.dm && ev.dm[orig]) : !!ev.done;
      out.push(x);
    });
  }
  function sOf(x) { var m = tmin(x.start); return m == null ? -1 : m; }
  function cmp(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (sOf(a) - sOf(b)) || (a.title < b.title ? -1 : a.title > b.title ? 1 : 0); }
  G.occ = function (from, to) { var out = []; S.events.forEach(function (ev) { expand(ev, from, to, out); }); out.sort(cmp); return out; };
  G.occOf = function (eid, orig) { var ev = G.ev(eid); if (!ev) return null; var out = []; expand(ev, addD(orig, -400), addD(orig, 400), out); for (var i = 0; i < out.length; i++) if (out[i].orig === orig) return out[i]; return null; };
  G.ev = function (id) { for (var i = 0; i < S.events.length; i++) if (S.events[i].id === id) return S.events[i]; return null; };
  G.isRec = recOn;
  G.dur = function (x) { var a = tmin(x.start), b = tmin(x.end); if (a != null && b != null && b > a) return b - a; return a != null ? 60 : 60; };
  G.recText = function (r) {
    if (!r || !r.f || r.f === 'none') return 'Does not repeat';
    var n = (r.n | 0) || 1, t;
    var D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    if (r.f === 'daily') t = n > 1 ? 'Every ' + n + ' days' : 'Every day';
    else if (r.f === 'weekdays') t = 'Every weekday (Mon–Fri)';
    else if (r.f === 'weekly') t = (n > 1 ? 'Every ' + n + ' weeks' : 'Every week') + (r.d && r.d.length ? ' on ' + r.d.slice().sort().map(function (i) { return D[i]; }).join(', ') : '');
    else t = n > 1 ? 'Every ' + n + ' months' : 'Every month';
    if (r.until) t += ' until ' + r.until; else if (r.cnt) t += ', ' + r.cnt + ' times';
    return t;
  };

  /* ───────── filters (in-memory UI state) ───────── */
  G.f = { q: '', subj: [], cat: [], prio: [], status: 'all', type: '' };
  G.filtersOn = function () { var f = G.f; return !!(f.q || f.subj.length || f.cat.length || f.prio.length || f.status !== 'all' || f.type); };
  G.match = function (x) {
    var f = G.f;
    if (f.subj.length && f.subj.indexOf(x.subject || '') < 0) return false;
    if (f.cat.length && f.cat.indexOf(x.category) < 0) return false;
    if (f.prio.length && f.prio.indexOf(x.priority || 'medium') < 0) return false;
    if (f.status === 'done' && !x.done) return false;
    if (f.status === 'pending' && x.done) return false;
    if (f.type === 'exam' && x.category !== 'exam') return false;
    if (f.type === 'assignment' && x.category !== 'assignment' && x.category !== 'homework') return false;
    if (!S.prefs.showDone && x.done && f.status !== 'done') return false;
    var q = f.q.trim().toLowerCase();
    if (q) {
      var hay = [x.title, x.subject, G.cat(x.category).name, x.desc, x.topic, x.chapter, x.notes, x.location].join(' ').toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  };
  G.range = function (from, to, all) { var a = G.occ(from, to); return all ? a : a.filter(G.match); };

  /* ───────── mutations ───────── */
  var FIELDS = ['title', 'desc', 'date', 'start', 'end', 'allDay', 'subject', 'category', 'priority', 'color', 'location', 'notes', 'rem', 'chapter', 'topic', 'block', 'assigned', 'prep'];
  G.makeEvent = function (d) {
    var e = { id: d.id || uid('ev'), createdAt: Date.now() };
    FIELDS.forEach(function (k) { if (d[k] !== undefined) e[k] = d[k]; });
    e.title = String(e.title || '').trim().slice(0, 140); e.priority = e.priority || 'medium'; e.category = e.category || 'study';
    e.rec = d.rec && d.rec.f && d.rec.f !== 'none' ? d.rec : { f: 'none' };
    e.ex = d.ex || {}; e.dm = d.dm || {}; e.done = d.done ? 1 : 0;
    if (d.group) e.group = d.group;
    return e;
  };
  G.validate = function (d) {
    var errs = [];
    if (!String(d.title || '').trim()) errs.push('Please enter a title.');
    if (!validDate(d.date)) errs.push('Please choose a valid date.');
    var a = tmin(d.start), b = tmin(d.end);
    if (!d.allDay) {
      if (d.start && a == null) errs.push('Start time is not valid.');
      if (d.end && b == null) errs.push('End time is not valid.');
      if (d.end && !d.start) errs.push('Add a start time before an end time.');
      if (a != null && b != null && b <= a) errs.push('End time must be after the start time.');
    }
    if (d.rec && d.rec.f !== 'none') {
      if (d.rec.until && (!validDate(d.rec.until) || d.rec.until < d.date)) errs.push('“Repeat until” must be on or after the start date.');
      if (d.rec.f === 'weekly' && d.rec.d && !d.rec.d.length) errs.push('Pick at least one weekday for the weekly repeat.');
    }
    return errs;
  };
  G.isDup = function (d, ignoreId) {
    var t = String(d.title || '').trim().toLowerCase();
    return S.events.some(function (e) { return e.id !== ignoreId && !recOn(e) && e.date === d.date && (e.start || '') === (d.start || '') && String(e.title || '').trim().toLowerCase() === t && e.category === d.category; });
  };
  G.add = function (d) {
    var ex = G.ev(d.id); if (ex) return ex.id; /* idempotent: a double-submit can never create two events */
    snap('add event'); var e = G.makeEvent(d); S.events.push(e); save(); G.emit('data'); return e.id;
  };
  function patchOf(p) { var o = {}; FIELDS.forEach(function (k) { if (p[k] !== undefined && k !== 'date') o[k] = p[k]; }); return o; }
  /* scope: 'all' | 'this' | 'future'. orig = original occurrence date of the series */
  G.update = function (eid, p, scope, orig) {
    var ev = G.ev(eid); if (!ev) return;
    snap('edit event'); var rec = recOn(ev);
    if (!rec || scope === 'all') {
      var po = patchOf(p); Object.assign(ev, po);
      if (p.date && validDate(p.date)) {
        if (!rec) ev.date = p.date;
        else if (orig) { var cd = (G.occOf(eid, orig) || { date: orig }).date; if (p.date !== cd) ev.date = addD(ev.date, dn(p.date) - dn(cd)); }
      }
      if (p.rec) ev.rec = p.rec.f && p.rec.f !== 'none' ? p.rec : { f: 'none' };
      if (!recOn(ev)) { ev.ex = {}; ev.dm = {}; }
    } else if (scope === 'this') {
      ev.ex = ev.ex || {}; var cu = ev.ex[orig] || {}; cu.o = Object.assign(cu.o || {}, patchOf(p)); if (p.date && p.date !== orig) cu.o.date = p.date; else if (cu.o.date && p.date === orig) delete cu.o.date;
      ev.ex[orig] = cu;
    } else if (scope === 'future') {
      var clone = JSON.parse(JSON.stringify(ev)); clone.id = uid('ev'); clone.createdAt = Date.now();
      Object.assign(clone, patchOf(p)); var shift = p.date ? dn(p.date) - dn((G.occOf(eid, orig) || { date: orig }).date) : 0;
      clone.date = addD(orig, shift); if (p.rec) clone.rec = p.rec;
      clone.ex = {}; clone.dm = {};
      Object.keys(ev.ex || {}).forEach(function (k) { if (k >= orig) { delete ev.ex[k]; } });
      Object.keys(ev.dm || {}).forEach(function (k) { if (k >= orig) { clone.dm[addD(k, shift)] = ev.dm[k]; delete ev.dm[k]; } });
      if (orig <= ev.date) S.events = S.events.filter(function (e) { return e.id !== ev.id; }); else ev.rec = Object.assign({}, ev.rec, { until: addD(orig, -1), cnt: 0 });
      S.events.push(clone);
    }
    save(); G.emit('data');
  };
  G.remove = function (eid, scope, orig) {
    var ev = G.ev(eid); if (!ev) return;
    snap('delete event');
    if (!recOn(ev) || scope === 'all') S.events = S.events.filter(function (e) { return e.id !== eid; });
    else if (scope === 'this') { ev.ex = ev.ex || {}; ev.ex[orig] = { del: 1 }; }
    else { Object.keys(ev.ex || {}).forEach(function (k) { if (k >= orig) delete ev.ex[k]; }); Object.keys(ev.dm || {}).forEach(function (k) { if (k >= orig) delete ev.dm[k]; }); if (orig <= ev.date) S.events = S.events.filter(function (e) { return e.id !== eid; }); else ev.rec = Object.assign({}, ev.rec, { until: addD(orig, -1), cnt: 0 }); }
    save(); G.emit('data');
  };
  /* drag-and-drop / reschedule. For recurring events only this occurrence moves. */
  G.move = function (eid, orig, date, start) {
    var ev = G.ev(eid), x = G.occOf(eid, orig); if (!ev || !x || !validDate(date)) return false;
    if (date === x.date && (start == null || start === x.start)) return false;
    var patch = { date: date };
    if (start != null && tmin(start) != null) { var du = x.start && x.end ? tmin(x.end) - tmin(x.start) : 0; patch.start = start; if (du > 0) patch.end = minT(Math.min(1439, tmin(start) + du)); else if (x.end) patch.end = ''; patch.allDay = false; }
    snap('move event');
    if (!recOn(ev)) { Object.assign(ev, patch); }
    else { ev.ex = ev.ex || {}; var c = ev.ex[orig] || {}; c.o = Object.assign(c.o || {}, patch); if (c.o.date === orig) delete c.o.date; ev.ex[orig] = c; }
    save(); G.emit('data'); return true;
  };
  G.duplicate = function (eid, orig, date) {
    var x = G.occOf(eid, orig); if (!x) return null;
    var d = {}; FIELDS.forEach(function (k) { if (x[k] !== undefined) d[k] = x[k]; });
    d.title = x.title + ' (copy)'; d.date = date || x.date; d.rec = { f: 'none' }; d.done = 0; delete d.id;
    return G.add(d);
  };
  G.toggle = function (eid, orig) {
    var ev = G.ev(eid); if (!ev) return null; var x = G.occOf(eid, orig); if (!x) return null;
    snap(x.done ? 'mark pending' : 'complete');
    var nd = !x.done;
    if (recOn(ev)) { ev.dm = ev.dm || {}; if (nd) ev.dm[orig] = Date.now(); else delete ev.dm[orig]; } else { ev.done = nd ? 1 : 0; ev.doneAt = nd ? Date.now() : 0; }
    save(); var news = [];
    if (nd) news = G.awardEvent(x);
    G.emit('data'); return { done: nd, news: news };
  };
  G.setPrep = function (eid, orig, v) { var ev = G.ev(eid); if (!ev) return; v = Math.max(0, Math.min(100, +v || 0)); if (recOn(ev)) { ev.ex = ev.ex || {}; var c = ev.ex[orig] || {}; c.o = Object.assign(c.o || {}, { prep: v }); ev.ex[orig] = c; } else ev.prep = v; save(); G.emit('data'); };
  G.setGoal = function (date, h) { snap('study goal'); h = Math.max(0, Math.min(16, +h || 0)); if (date) S.goals.byDate[date] = h; else S.goals.daily = h; save(); G.emit('data'); };
  G.goalFor = function (date) { var v = S.goals.byDate[date]; return v != null ? +v : S.goals.daily; };

  /* ───────── study time & statistics ───────── */
  G.sessionsOn = function (date) { return S.sessions.filter(function (s) { return s.date === date; }); };
  /* actual minutes studied on date: focus sessions + completed study events that have no focus session of their own */
  G.actualMin = function (date, occs) {
    var m = 0, linked = {}; G.sessionsOn(date).forEach(function (s) { m += s.min | 0; if (s.key) linked[s.key] = 1; });
    (occs || G.occ(date, date)).forEach(function (x) { if (x.done && G.cat(x.category).study && !linked[x.key]) m += G.dur(x); });
    return m;
  };
  /* planned minutes = union of timed study intervals (a study session inside a reserved block is not counted twice) + untimed study events */
  G.plannedMin = function (date, occs) {
    var iv = [], m = 0;
    (occs || G.occ(date, date)).forEach(function (x) {
      if (!G.cat(x.category).study) return; var a = tmin(x.start);
      if (a == null) { m += G.dur(x); return; }
      var b = tmin(x.end); if (b == null || b <= a) b = a + 60; iv.push([a, Math.min(b, 1440)]);
    });
    iv.sort(function (p, q) { return p[0] - q[0]; });
    var cs = -1, ce = -1; iv.forEach(function (v) { if (v[0] > ce) { if (ce > cs) m += ce - cs; cs = v[0]; ce = v[1]; } else if (v[1] > ce) ce = v[1]; });
    if (ce > cs) m += ce - cs; return m;
  };
  /* per-day table for a range: [{date, planned, actual, tasks, done, missed}] */
  G.daily = function (from, to) {
    var occs = G.occ(from, to), by = {}, t = today(), out = [];
    occs.forEach(function (x) { (by[x.date] = by[x.date] || []).push(x); });
    for (var d = from, g = 0; d <= to && g < 800; d = addD(d, 1), g++) {
      var a = by[d] || [], tk = a.filter(function (x) { return G.cat(x.category).task; });
      out.push({ date: d, planned: G.plannedMin(d, a), actual: G.actualMin(d, a), tasks: tk.length, done: tk.filter(function (x) { return x.done; }).length, missed: d < t ? tk.filter(function (x) { return !x.done; }).length : 0 });
    }
    return out;
  };
  G.bySubject = function (from, to) {
    var occs = G.occ(from, to), map = {}, linked = {};
    function row(n) { n = n || 'No subject'; return map[n] || (map[n] = { name: n, planned: 0, actual: 0 }); }
    S.sessions.forEach(function (s) { if (s.date >= from && s.date <= to) { row(s.subject).actual += s.min | 0; if (s.key) linked[s.key] = 1; } });
    occs.forEach(function (x) { if (!G.cat(x.category).study) return; var r = row(x.subject), m = G.dur(x); r.planned += m; if (x.done && !linked[x.key]) r.actual += m; });
    return Object.keys(map).map(function (k) { return map[k]; }).filter(function (r) { return r.planned || r.actual; });
  };
  G.streak = function () {
    var t = today(), from = addD(t, -400), set = {};
    S.sessions.forEach(function (s) { if (s.min > 0) set[s.date] = 1; });
    G.occ(from, t).forEach(function (x) { if (x.done && G.cat(x.category).task) set[x.date] = 1; });
    var c = set[t] ? t : addD(t, -1), n = 0; while (set[c] && n < 400) { n++; c = addD(c, -1); }
    var best = 0, run = 0; for (var d = from; d <= t; d = addD(d, 1)) { if (set[d]) { run++; if (run > best) best = run; } else run = 0; }
    return { now: n, best: best, set: set, todayDone: !!set[t] };
  };
  G.summary = function (from, to) {
    var occs = G.occ(from, to), t = today(), tk = occs.filter(function (x) { return G.cat(x.category).task; });
    var done = tk.filter(function (x) { return x.done; }).length, pl = 0, ac = 0;
    G.daily(from, to).forEach(function (d) { pl += d.planned; ac += d.actual; });
    var over = G.overdue();
    var ex = G.upcomingExams(180);
    return { total: tk.length, done: done, pending: tk.length - done, pct: tk.length ? Math.round(done / tk.length * 100) : 0, overdue: over.length, exams: ex, planned: pl, actual: ac };
  };
  G.overdue = function () { var t = today(); return G.occ(addD(t, -120), addD(t, -1)).filter(function (x) { return !x.done && G.cat(x.category).task; }); };
  G.upcomingExams = function (days) { var t = today(); return G.occ(t, addD(t, days || 120)).filter(function (x) { return x.category === 'exam' && !x.done; }); };
  G.assignments = function () { var t = today(); return G.occ(addD(t, -90), addD(t, 240)).filter(function (x) { return x.category === 'assignment' || x.category === 'homework'; }); };
  G.fmtMin = function (m) { m = Math.round(m || 0); var h = Math.floor(m / 60), r = m % 60; return h ? h + 'h' + (r ? ' ' + r + 'm' : '') : r + 'm'; };
  G.hours = function (m) { return Math.round((m || 0) / 6) / 10; };
  G.fmtT = function (t) { var m = tmin(t); if (m == null) return ''; if (S.prefs.t24) return minT(m); var h = Math.floor(m / 60), ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m % 60 ? ':' + pad(m % 60) : '') + ap; };
  G.fmtDate = function (k, o) { return pd(k).toLocaleDateString('en-GB', o || { day: 'numeric', month: 'short', year: 'numeric' }); };
  G.daysTo = function (k) { return dn(k) - dn(today()); };

  /* ───────── House Points & badges ───────── */
  G.points = function () { var n = 0; S.points.log.forEach(function (l) { n += l.p | 0; }); return n; };
  G.award = function (key, pts, why) {
    if (!(pts > 0)) return 0; /* points only ever go up */
    for (var i = 0; i < S.points.log.length; i++) if (S.points.log[i].k === key) return 0;
    S.points.log.push({ t: Date.now(), k: key, p: pts | 0, w: why, d: today() });
    if (S.points.log.length > 4000) S.points.log = S.points.log.slice(-4000);
    save(); return pts | 0;
  };
  G.rank = function () { var p = G.points(), r = 0; RANKS.forEach(function (x, i) { if (p >= x[0]) r = i; }); var nx = RANKS[r + 1]; return { name: RANKS[r][1], next: nx ? nx[1] : '', need: nx ? nx[0] - p : 0, pct: nx ? Math.round((p - RANKS[r][0]) / (nx[0] - RANKS[r][0]) * 100) : 100 }; };
  G.awardEvent = function (x) {
    var c = G.cat(x.category), p = (c.pts || 5) + ((G.prio(x.priority).w) || 0) * 2;
    var got = G.award('done:' + x.key, p, 'Completed “' + (x.title || '') + '”'), news = [];
    if (got) news.push('+' + got + ' House Points — ' + (x.title || 'task'));
    return news.concat(G.evalGoals(), G.evalBadges());
  };
  G.awardSession = function (s) {
    var pts = Math.min(40, Math.floor(s.min / 5) + (s.min >= 25 ? 5 : 0)), got = G.award('focus:' + s.id, pts, 'Focus session · ' + s.min + ' min'), news = [];
    if (got) news.push('+' + got + ' House Points — focus session');
    return news.concat(G.evalGoals(), G.evalBadges());
  };
  G.evalGoals = function () {
    var t = today(), news = [], g = G.goalFor(t) * 60;
    if (g > 0 && G.actualMin(t) >= g && G.award('goal:day:' + t, 15, 'Daily study goal reached')) news.push('+15 House Points — daily goal reached');
    var ws = weekStart(t, S.prefs.ws), wg = (S.goals.weekly || 0) * 60;
    if (wg > 0) { var tot = 0; G.daily(ws, addD(ws, 6)).forEach(function (d) { tot += d.actual; }); if (tot >= wg && G.award('goal:week:' + ws, 50, 'Weekly study goal reached')) news.push('+50 House Points — weekly goal reached'); }
    return news;
  };
  var BADGES = [
    { id: 'first', name: 'First Spell', d: 'Complete your first task.', ok: function (c) { return c.done >= 1; } },
    { id: 'ten', name: 'Prefect’s Badge', d: 'Complete 10 tasks.', ok: function (c) { return c.done >= 10; } },
    { id: 'fifty', name: 'Order of Merlin', d: 'Complete 50 tasks.', ok: function (c) { return c.done >= 50; } },
    { id: 'focus1', name: 'Focus Timer Starter', d: 'Finish your first focus session.', ok: function (c) { return c.sessions >= 1; } },
    { id: 'focus10', name: 'Time-Turner', d: 'Finish 10 focus sessions.', ok: function (c) { return c.sessions >= 10; } },
    { id: 'phys', name: 'Astronomy Tower', d: 'Study Physics for 10 hours.', ok: function (c) { return c.sub.Physics >= 600; } },
    { id: 'chem', name: 'Potions Master', d: 'Study Chemistry for 10 hours.', ok: function (c) { return c.sub.Chemistry >= 600; } },
    { id: 'math', name: 'Arithmancy Ace', d: 'Study Higher Mathematics for 10 hours.', ok: function (c) { return c.sub['Higher Mathematics'] >= 600; } },
    { id: 's3', name: 'Lumos Streak', d: 'Study 3 days in a row.', ok: function (c) { return c.best >= 3; } },
    { id: 's7', name: 'Patronus Streak', d: 'Study 7 days in a row.', ok: function (c) { return c.best >= 7; } },
    { id: 's14', name: 'Phoenix Streak', d: 'Study 14 days in a row.', ok: function (c) { return c.best >= 14; } },
    { id: 's30', name: 'Hogwarts Legend', d: 'Study 30 days in a row.', ok: function (c) { return c.best >= 30; } },
    { id: 'exam', name: 'O.W.L. Achiever', d: 'Complete an examination.', ok: function (c) { return c.exams >= 1; } },
    { id: 'asg', name: 'Top of the Class', d: 'Complete 5 assignments.', ok: function (c) { return c.asg >= 5; } },
    { id: 'goal', name: 'Seeker’s Focus', d: 'Reach a daily study goal.', ok: function (c) { return c.goals >= 1; } },
    { id: 'wgoal', name: 'House Champion', d: 'Reach a weekly study goal.', ok: function (c) { return c.wgoals >= 1; } }
  ];
  G.BADGES = BADGES;
  G.evalBadges = function () {
    var t = today(), occs = G.occ(addD(t, -400), t), c = { done: 0, exams: 0, asg: 0, sessions: S.sessions.length, sub: {}, best: 0, goals: 0, wgoals: 0 };
    occs.forEach(function (x) { if (x.done) { c.done++; if (x.category === 'exam') c.exams++; if (x.category === 'assignment') c.asg++; } });
    G.bySubject(addD(t, -400), t).forEach(function (r) { c.sub[r.name] = r.actual; });
    c.best = G.streak().best;
    S.points.log.forEach(function (l) { if (/^goal:day:/.test(l.k)) c.goals++; if (/^goal:week:/.test(l.k)) c.wgoals++; });
    var news = [];
    BADGES.forEach(function (b) { if (!S.points.badges[b.id] && b.ok(c)) { S.points.badges[b.id] = Date.now(); news.push('Badge unlocked — ' + b.name); G.award('badge:' + b.id, 10, 'Badge · ' + b.name); } });
    if (news.length) save();
    return news;
  };
  G.addSession = function (s) {
    s.id = s.id || uid('fs'); if (S.sessions.some(function (x) { return x.id === s.id; })) return [];
    snap('focus session'); S.sessions.push(s); if (S.sessions.length > 3000) S.sessions = S.sessions.slice(-3000); save();
    var n = G.awardSession(s); G.emit('data'); return n;
  };

  try { if (window.CL_H114 && window.CL_H114.backup) window.CL_H114.backup.push({ id: 'gscal', label: 'Calendar Planner (events, goals, study history and House Points)', keys: [KEY] }); } catch (e) { }

  /* init: evaluate today's goals/badges once per load so earlier activity is never missed */
  setTimeout(function () { try { var n = G.evalGoals().concat(G.evalBadges()); if (n.length && G.toast) G.toast(n.join(' · '), 'ok'); } catch (e) { } }, 1500);
})();
