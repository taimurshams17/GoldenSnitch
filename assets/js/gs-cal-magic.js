/* Golden Snitch Student Hub — Calendar Planner (Hogwarts features)
   Time-Turner (productivity analytics) · Marauder's Map (day overview) · House Points (points, badges, streaks). */
(function () {
  'use strict';
  var G = window.GS_CAL; if (!G || !G.ui) return;
  var D = G.d, esc = D.esc, addD = D.addD, today = D.today, pad = D.pad, ic = G.ic, ui = G.ui, P = G.paint;
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var empty = function (icon, txt) { return '<p class="gc-empty gsm">' + ic(icon, 'glg') + '<span>' + txt + '</span></p>'; };

  /* ═════════ charts (inline SVG, no dependencies) ═════════ */
  var CH = G.charts = {};
  CH.bars = function (items, o) {
    o = o || {}; var W = 640, H = 230, L = 38, B = 34, T = 14, R = 8, n = items.length || 1, max = Math.max(1, Math.max.apply(null, items.map(function (i) { return Math.max(i.a || 0, i.b || 0); }))), step = Math.ceil(max / 4 * 2) / 2 || 1, top = step * 4;
    var iw = (W - L - R) / n, bw = Math.min(26, iw / 2.6), svg = '<svg class="gc-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Bar chart') + '" preserveAspectRatio="xMidYMid meet">';
    for (var k = 0; k <= 4; k++) { var y = T + (H - T - B) * (1 - k / 4); svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" class="gc-gl"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="gc-ax">' + (step * k) + (o.unit || '') + '</text>'; }
    items.forEach(function (it, i) {
      var cx = L + iw * i + iw / 2, ha = (H - T - B) * (it.a || 0) / top, hb = (H - T - B) * (it.b || 0) / top, base = H - B;
      svg += '<g class="gc-bg" tabindex="0" data-tip="' + esc(it.tip || '') + '"><rect x="' + (cx - iw / 2) + '" y="' + T + '" width="' + iw + '" height="' + (H - T - B) + '" class="gc-hit"/>' +
        '<rect x="' + (cx - bw - 1) + '" y="' + (base - ha) + '" width="' + bw + '" height="' + Math.max(0, ha) + '" rx="3" class="gc-b1"/><rect x="' + (cx + 1) + '" y="' + (base - hb) + '" width="' + bw + '" height="' + Math.max(0, hb) + '" rx="3" class="gc-b2"/>' +
        '<text x="' + cx + '" y="' + (H - 14) + '" text-anchor="middle" class="gc-ax' + (it.now ? ' now' : '') + '">' + esc(it.label) + '</text>' + (it.sub ? '<text x="' + cx + '" y="' + (H - 2) + '" text-anchor="middle" class="gc-ax gsm">' + esc(it.sub) + '</text>' : '') + '<title>' + esc(it.tip || '') + '</title></g>';
    });
    return '<div class="gc-chart">' + svg + '</svg><div class="gc-readout" aria-live="polite">Tap or hover a bar for details.</div><div class="gc-keys"><span><i class="k1"></i>' + esc(o.k1 || 'Planned') + '</span><span><i class="k2"></i>' + esc(o.k2 || 'Studied') + '</span></div></div>';
  };
  CH.rate = function (items) {
    var W = 640, H = 150, L = 38, B = 28, T = 10, R = 12, n = items.length || 1, iw = (W - L - R) / Math.max(1, n - 1 || 1), pts = items.map(function (it, i) { return [n === 1 ? (L + W - R) / 2 : L + iw * i, T + (H - T - B) * (1 - Math.min(100, it.v) / 100)]; });
    var svg = '<svg class="gc-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Task completion rate">';
    [0, 50, 100].forEach(function (g) { var y = T + (H - T - B) * (1 - g / 100); svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" class="gc-gl"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="gc-ax">' + g + '%</text>'; });
    if (pts.length > 1) svg += '<path d="M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join('L') + '" class="gc-ln"/>';
    items.forEach(function (it, i) { svg += '<g class="gc-bg" tabindex="0" data-tip="' + esc(it.tip) + '"><circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="12" class="gc-hit"/><circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="4" class="gc-dt"/><text x="' + pts[i][0] + '" y="' + (H - 8) + '" text-anchor="middle" class="gc-ax">' + esc(it.label) + '</text><title>' + esc(it.tip) + '</title></g>'; });
    return '<div class="gc-chart">' + svg + '</svg><div class="gc-readout" aria-live="polite">Tap or hover a point for details.</div></div>';
  };
  CH.donut = function (items, o) {
    o = o || {}; var tot = items.reduce(function (a, i) { return a + i.value; }, 0) || 1, R = 54, C = 2 * Math.PI * R, off = 0, svg = '<svg class="gc-svg donut" viewBox="0 0 150 150" role="img" aria-label="Time distribution by subject"><circle cx="75" cy="75" r="' + R + '" class="gc-dtrack"/>';
    items.forEach(function (it) { var len = it.value / tot * C; svg += '<circle cx="75" cy="75" r="' + R + '" fill="none" stroke="' + it.color + '" stroke-width="18" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 75 75)" class="gc-dseg" tabindex="0" data-tip="' + esc(it.label + ': ' + G.fmtMin(it.value) + ' (' + Math.round(it.value / tot * 100) + '%)') + '"><title>' + esc(it.label + ': ' + G.fmtMin(it.value) + ' (' + Math.round(it.value / tot * 100) + '%)') + '</title></circle>'; off += len; });
    svg += '<text x="75" y="76" text-anchor="middle" class="gc-dc">' + esc(o.center || '') + '</text><text x="75" y="92" text-anchor="middle" class="gc-ds">' + esc(o.sub || '') + '</text></svg>';
    return '<div class="gc-chart gc-donutw">' + svg + '<div class="gc-readout" aria-live="polite">Hover a segment.</div></div>';
  };
  function showTip(t) { var el = t.closest && t.closest('[data-tip]'); if (!el) return; var c = el.closest('.gc-chart'), r = c && c.querySelector('.gc-readout'); if (r) r.textContent = el.dataset.tip; }
  document.addEventListener('mouseover', function (e) { showTip(e.target); });
  document.addEventListener('focusin', function (e) { showTip(e.target); });
  document.addEventListener('click', function (e) { showTip(e.target); });

  /* ═════════ Time-Turner ═════════ */
  function buckets(kind) {
    var t = today(), ws = G.prefs().ws, out = [], i;
    if (kind === 'day') for (i = 13; i >= 0; i--) { var d = addD(t, -i); out.push({ from: d, to: d, label: String(+d.slice(8)), sub: WD[D.dow(d)], name: G.fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short' }), now: d === t }); }
    else if (kind === 'week') { var w0 = D.ws(t, ws); for (i = 7; i >= 0; i--) { var f = addD(w0, -7 * i); out.push({ from: f, to: addD(f, 6), label: G.fmtDate(f, { day: 'numeric', month: 'short' }), name: 'Week of ' + G.fmtDate(f, { day: 'numeric', month: 'short' }), now: i === 0 }); } }
    else { var y = +t.slice(0, 4), m = +t.slice(5, 7); for (i = 5; i >= 0; i--) { var dt = new Date(y, m - 1 - i, 1), yy = dt.getFullYear(), mm = dt.getMonth() + 1; out.push({ from: yy + '-' + pad(mm) + '-01', to: yy + '-' + pad(mm) + '-' + pad(D.dim(yy, mm)), label: dt.toLocaleDateString('en-GB', { month: 'short' }), name: dt.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), now: i === 0 }); } }
    return out;
  }
  G.turnerHTML = function () {
    var kind = ui.tt || 'week', bs = buckets(kind), from = bs[0].from, to = bs[bs.length - 1].to, daily = G.daily(from, to), sumB = function (b) { var r = { p: 0, a: 0, t: 0, d: 0, m: 0 }; daily.forEach(function (x) { if (x.date >= b.from && x.date <= b.to) { r.p += x.planned; r.a += x.actual; r.t += x.tasks; r.d += x.done; r.m += x.missed; } }); return r; };
    var rows = bs.map(function (b) { var r = sumB(b); r.b = b; return r; }), tp = 0, ta = 0, tt = 0, td = 0, tm = 0; rows.forEach(function (r) { tp += r.p; ta += r.a; tt += r.t; td += r.d; tm += r.m; });
    var bars = CH.bars(rows.map(function (r) { return { label: r.b.label, sub: r.b.sub, a: G.hours(r.p), b: G.hours(r.a), now: r.b.now, tip: r.b.name + ' — planned ' + G.fmtMin(r.p) + ', studied ' + G.fmtMin(r.a) + ' · tasks ' + r.d + '/' + r.t + ' done' + (r.m ? ', ' + r.m + ' missed' : '') }; }), { unit: 'h', label: 'Planned versus studied hours' });
    var rate = CH.rate(rows.map(function (r) { return { label: r.b.label, v: r.t ? Math.round(r.d / r.t * 100) : 0, tip: r.b.name + ' — ' + (r.t ? Math.round(r.d / r.t * 100) : 0) + '% of tasks completed (' + r.d + ' of ' + r.t + ')' }; }));
    var subs = G.bySubject(from, to), dTot = subs.reduce(function (a, s) { return a + Math.max(s.actual, 0); }, 0);
    var donut = subs.length && dTot ? CH.donut(subs.map(function (s) { var sj = G.subj(s.name); return { label: s.name, value: s.actual, color: sj ? sj.color : '#8a94a8' }; }).filter(function (s) { return s.value > 0; }), { center: G.hours(dTot) + 'h', sub: 'studied' }) : empty('chart', 'No completed study time in this period yet.');
    var legend = subs.map(function (s) { var sj = G.subj(s.name); return '<li><i style="background:' + (sj ? sj.color : '#8a94a8') + '"></i><b>' + esc(s.name) + '</b><span>' + G.fmtMin(s.actual) + ' <small>of ' + G.fmtMin(s.planned) + ' planned</small></span></li>'; }).join('');
    var seg = [['day', 'Daily'], ['week', 'Weekly'], ['month', 'Monthly']].map(function (k) { return '<button type="button" role="tab" aria-selected="' + (kind === k[0]) + '" class="' + (kind === k[0] ? 'on' : '') + '" data-gc="tt" data-v="' + k[0] + '">' + k[1] + '</button>'; }).join('');
    var kp = function (v, l, c) { return '<div class="gc-stat ' + (c || '') + '"><b>' + v + '</b><small>' + l + '</small></div>'; };
    return '<section class="gc-tt"><div class="gc-card"><div class="gc-row2"><div><span class="gc-eyebrow">TIME-TURNER</span><h4 class="m0">Planned versus actual study</h4></div><div class="gc-seg gsm" role="tablist" aria-label="Period">' + seg + '</div></div>' +
      '<div class="gc-kp">' + kp(G.hours(tp) + 'h', 'Planned') + kp(G.hours(ta) + 'h', 'Studied', 'ok') + kp(tp ? Math.round(ta / tp * 100) + '%' : '—', 'Plan met') + kp(td + '/' + tt, 'Tasks done') + kp(tm, 'Missed', tm ? 'bad' : '') + '</div>' + bars + '</div>' +
      '<div class="gc-cols"><div class="gc-card"><h4>' + ic('check') + 'Task completion rate</h4>' + rate + '</div><div class="gc-card"><h4>' + ic('chart') + 'Subject-wise time</h4><div class="gc-sub-split">' + donut + '<ul class="gc-lgd">' + legend + '</ul></div></div></div>' +
      '<div class="gc-card"><h4>' + ic('wand') + 'Insights</h4><ul class="gc-ins">' + insights().map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div>' + G.hubLinks('Go deeper in the Student Hub') + '</section>';
  };
  function insights() {
    var t = today(), out = [], from = addD(t, -55), d = G.daily(from, t), by = [0, 0, 0, 0, 0, 0, 0], cn = [0, 0, 0, 0, 0, 0, 0];
    d.forEach(function (x) { by[D.dow(x.date)] += x.actual; cn[D.dow(x.date)]++; });
    var best = 0, bv = 0; by.forEach(function (v, i) { var a = cn[i] ? v / cn[i] : 0; if (a > bv) { bv = a; best = i; } });
    if (bv > 0) out.push('<b>' + ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'][best] + '</b> are your most productive days — about ' + G.fmtMin(bv) + ' of study on average.');
    var l14 = d.slice(-14), hit = l14.filter(function (x) { var g = G.goalFor(x.date) * 60; return g && x.actual >= g; }).length, act = l14.filter(function (x) { return x.actual > 0; }).length;
    out.push('You studied on <b>' + act + ' of the last 14 days</b> and met your daily goal on <b>' + hit + '</b>.');
    var sb = G.bySubject(addD(t, -28), t).filter(function (s) { return s.planned > 0; }).sort(function (a, b) { return (b.planned - b.actual) - (a.planned - a.actual); })[0];
    if (sb && sb.planned - sb.actual >= 60) out.push('<b>' + esc(sb.name) + '</b> is ' + G.fmtMin(sb.planned - sb.actual) + ' behind plan over the last 4 weeks — consider booking a time block for it.');
    var all = G.bySubject(addD(t, -28), t).filter(function (s) { return s.actual > 0; }); if (all.length > 1) { all.sort(function (a, b) { return b.actual - a.actual; }); out.push('Most of your time went to <b>' + esc(all[0].name) + '</b>; <b>' + esc(all[all.length - 1].name) + '</b> had the least (' + G.fmtMin(all[all.length - 1].actual) + ').'); }
    var st = G.streak(); out.push(st.now ? 'You are on a <b>' + st.now + '-day study streak</b> (best: ' + st.best + ').' : (st.best ? 'Your best streak is ' + st.best + ' days — study today to begin a new one.' : 'Complete a task or a focus session today to start a streak.'));
    var wkTot = G.daily(D.ws(t, G.prefs().ws), t).reduce(function (a, x) { return a + x.actual; }, 0), lw = G.daily(addD(D.ws(t, G.prefs().ws), -7), addD(D.ws(t, G.prefs().ws), -1)).reduce(function (a, x) { return a + x.actual; }, 0);
    if (lw) out.push('This week so far: <b>' + G.fmtMin(wkTot) + '</b> versus ' + G.fmtMin(lw) + ' last week' + (wkTot > lw ? ' — you are ahead!' : '.'));
    return out;
  }
  G.act.tt = function (e) { ui.tt = e.dataset.v; P.main(); };
  G.act['goto-agenda'] = function () { G.setPref('tab', 'cal'); G.setPref('view', 'agenda'); P.tabs(); P.main(); };

  /* ═════════ House Points ═════════ */
  G.houseHTML = function () {
    var S = G.S(), pr = S.prefs, H = G.HOUSES[pr.house || ''], pts = G.points(), rk = G.rank(), st = G.streak(), t = today(), heat = '', i;
    for (i = 34; i >= 0; i--) { var d = addD(t, -i); heat += '<i class="' + (st.set[d] ? 'on' : '') + (d === t ? ' td' : '') + '" title="' + G.fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short' }) + (st.set[d] ? ' — studied' : '') + '"></i>'; }
    var pick = pr.house ? '' : '<div class="gc-card gc-pick"><h4>' + ic('wand') + 'The Sorting Hat awaits</h4><p class="gc-mut">Choose a house to dress your planner in its colours. You can change it at any time.</p><div class="gc-hcards">' + ['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff'].map(function (k) { return '<button type="button" class="gc-hcard" data-h="' + k + '" data-gc="house" data-v="' + k + '">' + G.crest(k, 44) + '<b>' + G.HOUSES[k].name + '</b><small>' + G.HOUSES[k].motto + '</small></button>'; }).join('') + '</div></div>';
    var badges = G.BADGES.map(function (b) { var got = S.points.badges[b.id]; return '<div class="gc-bdg ' + (got ? 'on' : '') + '" title="' + esc(b.d) + '"><span>' + ic(got ? 'star' : 'lock') + '</span><b>' + esc(b.name) + '</b><small>' + (got ? 'Earned ' + G.fmtDate(new Date(got).toISOString().slice(0, 10), { day: 'numeric', month: 'short' }) : esc(b.d)) + '</small></div>'; }).join('');
    var log = S.points.log.slice(-12).reverse().map(function (l) { return '<li><b>+' + l.p + '</b><span>' + esc(l.w || '') + '</span><small>' + G.fmtDate(l.d, { day: 'numeric', month: 'short' }) + '</small></li>'; }).join('');
    var wk = G.daily(D.ws(t, pr.ws), addD(D.ws(t, pr.ws), 6)).reduce(function (a, x) { return a + x.actual; }, 0), wg = S.goals.weekly * 60;
    return pick + '<section class="gc-cols"><div class="gc-card gc-hero"><div class="gc-hh">' + G.crest(pr.house, 72) + '<div><span class="gc-eyebrow">' + esc(H.name.toUpperCase()) + '</span><h3 class="m0">' + pts + ' House Points</h3><p class="gc-mut">' + esc(rk.name) + (rk.next ? ' · ' + rk.need + ' points to ' + esc(rk.next) : ' · the highest rank') + '</p></div></div><span class="gc-bar-t tall"><i style="width:' + rk.pct + '%"></i></span>' +
      '<div class="gc-kp"><div class="gc-stat"><b>' + st.now + '</b><small>Current streak</small></div><div class="gc-stat"><b>' + st.best + '</b><small>Best streak</small></div><div class="gc-stat"><b>' + Object.keys(S.points.badges).length + '/' + G.BADGES.length + '</b><small>Badges</small></div><div class="gc-stat"><b>' + (wg ? Math.min(100, Math.round(wk / wg * 100)) : 0) + '%</b><small>Weekly goal</small></div></div><h5 class="gc-h5">Last 5 weeks</h5><div class="gc-heat" aria-label="Study days in the last 35 days">' + heat + '</div><p class="gc-mut gsm">A day lights up when you finish a task or a focus session. Missing a day never costs you points.</p></div>' +
      '<div class="gc-card"><h4>' + ic('star') + 'How to earn points</h4><ul class="gc-earn"><li><b>+3 to +20</b> Complete a class, task, assignment or exam</li><li><b>+1 per 5 min</b> Finish a focus session (bonus for 25+ minutes)</li><li><b>+15</b> Reach your daily study goal</li><li><b>+50</b> Reach your weekly study goal</li><li><b>+10</b> Unlock a badge</li></ul><p class="gc-mut gsm">Points only ever go up. Nothing is deducted for missed tasks.</p><h5 class="gc-h5">Recent points</h5><ul class="gc-log">' + (log || '<li class="gc-mut">Complete a task to earn your first points.</li>') + '</ul></div></section><div class="gc-card"><h4>' + ic('star') + 'Badges</h4><div class="gc-bdgs">' + badges + '</div></div>';
  };

  /* ═════════ Marauder's Map ═════════ */
  G.mapHTML = function () {
    var d = ui.date, t = today(), isT = d === t, occ = G.occ(d, d), all = occ.filter(function (x) { return !x.block || true; }), timed = occ.filter(function (x) { return x.start && !x.block; }), blocks = occ.filter(function (x) { return x.start && x.block; }), any = occ.filter(function (x) { return !x.start; });
    var nav = '<div class="gc-mapnav"><button type="button" class="gc-b gsm" data-gc="map-d" data-d="-1" aria-label="Previous day">' + ic('l') + '</button><b>' + G.fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' }) + '</b><button type="button" class="gc-b gsm" data-gc="map-d" data-d="1" aria-label="Next day">' + ic('r') + '</button>' + (isT ? '' : '<button type="button" class="gc-b gsm" data-gc="map-d" data-d="0">Today</button>') + '</div>';
    if (!ui.mapOpen) return '<section class="gc-map closed"><div class="gc-parch fold"><div class="gc-ink"><span class="gc-eyebrow">A MAP FOR THE MISCHIEVOUS</span><h3>Messrs. Moony, Wormtail, Padfoot &amp; Prongs</h3><p>offer their compliments to Professor ' + 'Student' + ' and request that they stop poking their nose into other people’s schedules.</p><button type="button" class="gc-b pri" data-gc="map-open">' + ic('wand') + 'I solemnly swear that I am up to no good</button></div></div></section>';
    var S0 = 6 * 60, E0 = 24 * 60, segs = [], cursor = S0, nowM = new Date().getHours() * 60 + new Date().getMinutes(), items = timed.map(function (x) { var s = D.tmin(x.start), e = D.tmin(x.end); if (e == null || e <= s) e = Math.min(1439, s + 60); return { x: x, s: s, e: e }; }).sort(function (a, b) { return a.s - b.s; }), busy = 0, study = 0, free = 0;
    var html = '', placedNow = false, nowMark = '<div class="gc-here" aria-label="You are here"><span class="gc-feet">' + ic('foot') + '</span><b>You are here</b><small>' + G.fmtT(D.minT(nowM)) + '</small></div>';
    items.forEach(function (it) {
      if (it.s > cursor + 19) { var g = it.s - cursor; free += g; if (isT && !placedNow && nowM >= cursor && nowM < it.s) { placedNow = true; html += gap(cursor, it.s, d) + ''; html = html.replace(/<\/div>$/, nowMark + '</div>'); } else html += gap(cursor, it.s, d); }
      else if (isT && !placedNow && nowM >= cursor && nowM < it.s) { placedNow = true; html += nowMark; }
      var du = it.e - it.s; busy += du; if (G.cat(it.x.category).study) study += du;
      var inProg = isT && nowM >= it.s && nowM < it.e; if (inProg) placedNow = true;
      html += '<div class="gc-room' + (it.x.done ? ' done' : '') + (inProg ? ' now' : '') + (G.cat(it.x.category).study ? ' study' : '') + '" style="--ec:' + G.color(it.x) + '" data-gc="open" data-eid="' + esc(it.x.eid) + '" data-orig="' + it.x.orig + '" role="button" tabindex="0"><span class="gc-door">' + ic(G.cat(it.x.category).study ? 'scroll' : 'cal') + '</span><div><b>' + esc(it.x.title) + '</b><small>' + G.fmtT(it.x.start) + '–' + G.fmtT(D.minT(it.e)) + ' · ' + G.fmtMin(du) + (it.x.subject ? ' · ' + esc(it.x.subject) : '') + (it.x.location ? ' · ' + esc(it.x.location) : '') + '</small></div>' + (it.x.done ? '<em>Done</em>' : inProg ? '<em>Here now</em>' : '') + '</div><div class="gc-trail" aria-hidden="true">' + ic('foot') + ic('foot') + '</div>';
      cursor = Math.max(cursor, it.e);
    });
    if (cursor < E0 - 19) { free += E0 - cursor; html += gap(cursor, E0, d); if (isT && !placedNow && nowM >= cursor) { html = html.replace(/<\/div>$/, nowMark + '</div>'); placedNow = true; } }
    if (!items.length) html = '<p class="gc-empty gsm">' + ic('foot', 'glg') + '<span>The map shows no scheduled footsteps for this day — all ' + G.fmtMin(E0 - S0) + ' are yours.</span></p>' + '<button type="button" class="gc-b pri gsm" data-gc="qadd" data-date="' + d + '">' + ic('plus') + 'Plan something</button>';
    var tot = E0 - S0, pct = function (m) { return Math.max(0, Math.min(100, m / tot * 100)); };
    var bar = '<div class="gc-day24" role="img" aria-label="Day overview from 6am to midnight">' + items.map(function (it) { return '<i class="' + (G.cat(it.x.category).study ? 'st' : 'ev') + '" style="left:' + pct(it.s - S0) + '%;width:' + pct(it.e - it.s) + '%" title="' + esc(it.x.title + ' ' + G.fmtT(it.x.start)) + '"></i>'; }).join('') + blocks.map(function (b) { var s = D.tmin(b.start), e = D.tmin(b.end) || s + 60; return '<i class="bk" style="left:' + pct(s - S0) + '%;width:' + pct(e - s) + '%" title="Reserved: ' + esc(b.title) + '"></i>'; }).join('') + (isT && nowM >= S0 ? '<b style="left:' + pct(nowM - S0) + '%"></b>' : '') + '<span class="a">6am</span><span class="b">12pm</span><span class="c">6pm</span><span class="d">12am</span></div>';
    var whispers = G.occ(addD(d, isT ? 0 : 1), addD(d, 7)).filter(function (x) { return !x.done && (x.category === 'exam' || x.category === 'assignment' || x.category === 'deadline') && x.date !== d || (x.date === d && !x.done && (x.category === 'exam' || x.category === 'assignment' || x.category === 'deadline') && !x.start); });
    return '<section class="gc-map"><div class="gc-parch"><div class="gc-ink"><div class="gc-row2"><div><span class="gc-eyebrow">THE MARAUDER’S MAP</span><h3 class="m0">Mischief in progress</h3></div><button type="button" class="gc-b gsm" data-gc="map-close">Mischief managed</button></div>' + nav +
      '<div class="gc-mkp"><div><b>' + G.fmtMin(busy) + '</b><small>scheduled</small></div><div><b>' + G.fmtMin(study) + '</b><small>study periods</small></div><div><b>' + G.fmtMin(Math.max(0, free)) + '</b><small>free time</small></div><div><b>' + whispers.length + '</b><small>deadlines this week</small></div></div>' + bar +
      '<div class="gc-corr">' + html + '</div>' + (any.length ? '<h5 class="gc-h5">Roaming the castle (no set time)</h5>' + any.map(function (x) { return '<div class="gc-room slim' + (x.done ? ' done' : '') + '" style="--ec:' + G.color(x) + '" data-gc="open" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" role="button" tabindex="0"><span class="gc-door">' + ic('pin') + '</span><div><b>' + esc(x.title) + '</b><small>' + esc(G.cat(x.category).name) + (x.subject ? ' · ' + esc(x.subject) : '') + '</small></div></div>'; }).join('') : '') +
      '<h5 class="gc-h5">Whispers on the wind — deadlines</h5>' + (whispers.length ? whispers.slice(0, 6).map(function (x) { var n = G.daysTo(x.date); return '<div class="gc-whisper" data-gc="open" data-eid="' + esc(x.eid) + '" data-orig="' + x.orig + '" role="button" tabindex="0">' + ic(x.category === 'exam' ? 'flame' : 'scroll', 'xs') + '<b>' + esc(x.title) + '</b><small>' + (n <= 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days') + ' · ' + esc(x.subject || G.cat(x.category).name) + '</small></div>'; }).join('') : '<p class="gc-mut gsm">No exams or deadlines in the next week. The castle is quiet.</p>') + '</div></div></section>';
    function gap(a, b, date) { var m = b - a; return '<div class="gc-gap" data-gc="qfree" data-date="' + date + '" data-s="' + D.minT(a) + '" data-e="' + D.minT(Math.min(b, a + 90)) + '" role="button" tabindex="0" title="Plan something in this free time"><span>' + ic('foot') + ' Free time</span><b>' + G.fmtT(D.minT(a)) + '–' + G.fmtT(D.minT(Math.min(b, 1439))) + ' · ' + G.fmtMin(m) + '</b></div>'; }
  };
  G.act['map-open'] = function () { ui.mapOpen = true; P.main(); };
  G.act['map-close'] = function () { ui.mapOpen = false; P.main(); };
  G.act['map-d'] = function (e) { var n = +e.dataset.d; ui.date = n === 0 ? today() : addD(ui.date, n); ui.cur = ui.date; P.dash(); P.main(); };
  G.act.qfree = function (e) { G.openEditor({ date: e.dataset.date, start: e.dataset.s, end: e.dataset.e, category: 'study' }); };

  /* ═════════ Focus Timer ═════════ */
  var FS = { f: 25, b: 5, subject: '', topic: '', task: '', key: '' }, ftimer = 0, fmin = false;
  var beep = function () { try { var AC = window.AudioContext || window.webkitAudioContext, c = new AC(); [[660, 0], [880, .22], [1175, .44]].forEach(function (n) { var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(.0001, c.currentTime + n[1]); g.gain.exponentialRampToValueAtTime(.12, c.currentTime + n[1] + .03); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + n[1] + .3); o.connect(g); g.connect(c.destination); o.start(c.currentTime + n[1]); o.stop(c.currentTime + n[1] + .35); }); setTimeout(function () { c.close(); }, 1500); } catch (e) { } };
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
  function left(f) { return f.paused ? f.left : Math.max(0, (f.endAt - Date.now()) / 1000); }
  function fEl() { return document.getElementById('gcFocus'); }
  function fHouse() { return G.prefs().house || ''; }
  function openFocus(pre) {
    if (pre) { FS.subject = pre.subject || ''; FS.topic = pre.topic || ''; FS.task = pre.task || ''; FS.key = pre.key || ''; }
    fmin = false; var el = fEl(); if (!el) { el = document.createElement('div'); el.id = 'gcFocus'; el.className = 'gc-focus'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Focus Timer'); document.body.appendChild(el); }
    el.dataset.house = fHouse(); document.body.classList.add('gc-focusing'); pill(false); renderFocus(); clearInterval(ftimer); ftimer = setInterval(tickFocus, 250);
  }
  function closeFocus() { clearInterval(ftimer); var el = fEl(); if (el) el.remove(); document.body.classList.remove('gc-focusing'); pill(false); document.title = document.title.replace(/^\[\d\d:\d\d\]\s*/, ''); }
  function pill(on) {
    var p = document.getElementById('gcFocusPill'); if (!on) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement('button'); p.type = 'button'; p.id = 'gcFocusPill'; p.className = 'gc-fpill'; p.dataset.gc = 'f-restore'; document.body.appendChild(p); }
  }
  function renderFocus() {
    var el = fEl(), S = G.S(), f = S.focus; if (!el) return;
    var subs = G.subjects().map(function (s) { return '<option' + (s.name === FS.subject ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('');
    if (!f) {
      var t = today(), todo = G.occ(t, t).filter(function (x) { return !x.done && G.cat(x.category).study; }), opts = todo.map(function (x) { return '<option value="' + esc(x.key) + '"' + (FS.key === x.key ? ' selected' : '') + '>' + (x.start ? G.fmtT(x.start) + ' · ' : '') + esc(x.title) + '</option>'; }).join('');
      el.innerHTML = '<div class="gc-fwrap"><button type="button" class="gc-fx" data-gc="f-leave" aria-label="Leave Focus Timer">' + ic('x') + '</button><div class="gc-fc">' + G.crest(fHouse(), 54) + '<span class="gc-eyebrow">FOCUS TIMER</span><h2>Make time for what matters</h2><p class="gc-mut">Choose what to study, set your focus and break times, and begin.</p>' +
        '<div class="gc-fgrid"><label class="gc-f wide">Link to a task today (optional)<select class="gc-in" id="gcFT" data-gc-chg="f-task"><option value="">— no linked task —</option>' + opts + '</select></label><label class="gc-f">Subject<select class="gc-in" id="gcFS"><option value="">— choose —</option>' + subs + '</select></label><label class="gc-f">Topic<input class="gc-in" id="gcFTp" maxlength="80" value="' + esc(FS.topic) + '" placeholder="Topic or chapter"></label><label class="gc-f wide">Task<input class="gc-in" id="gcFTk" maxlength="120" value="' + esc(FS.task) + '" placeholder="e.g. Solve 10 vector problems"></label></div>' +
        '<fieldset><legend>Session length</legend><div class="gc-presets">' + [[25, 5], [50, 10]].map(function (p) { return '<button type="button" class="gc-preset' + (FS.f === p[0] && FS.b === p[1] && !FS.custom ? ' on' : '') + '" data-gc="f-preset" data-f="' + p[0] + '" data-b="' + p[1] + '"><b>' + p[0] + '/' + p[1] + '</b><small>' + p[0] + ' min focus · ' + p[1] + ' min break</small></button>'; }).join('') + '<button type="button" class="gc-preset' + (FS.custom ? ' on' : '') + '" data-gc="f-custom"><b>Custom</b><small>Choose your own</small></button></div>' +
        '<div class="gc-fgrid gc-cust"' + (FS.custom ? '' : ' hidden') + '><label class="gc-f">Focus (minutes)<input class="gc-in" id="gcFF" type="number" min="1" max="240" value="' + FS.f + '"></label><label class="gc-f">Break (minutes)<input class="gc-in" id="gcFB" type="number" min="0" max="60" value="' + FS.b + '"></label></div></fieldset><button type="button" class="gc-b pri glg" data-gc="f-start">' + ic('play') + 'Begin focus session</button></div></div></div>';
      return;
    }
    if (f.phase === 'summary') {
      var mk = f.key && G.occOf(f.key.split('@')[0], f.key.split('@')[1]);
      el.innerHTML = '<div class="gc-fwrap"><button type="button" class="gc-fx" data-gc="f-leave" aria-label="Leave Focus Timer">' + ic('x') + '</button><div class="gc-fc center">' + G.crest(fHouse(), 54) + '<span class="gc-eyebrow">WELL STUDIED</span><h2>' + f.total + ' minute' + (f.total === 1 ? '' : 's') + ' of focus</h2><p class="gc-mut">' + esc([f.subject, f.topic, f.task].filter(Boolean).join(' · ') || 'Study session') + '</p><p class="gc-gold">' + (f.news && f.news.length ? esc(f.news.join(' · ')) : 'Session saved to your study history.') + '</p><div class="gc-acts c">' + (mk && !mk.done ? '<button type="button" class="gc-b pri" data-gc="f-mark">' + ic('check') + 'Mark “' + esc(mk.title) + '” complete</button>' : '') + '<button type="button" class="gc-b" data-gc="f-again">Another round</button></div></div></div>'; return;
    }
    var tot = f.phase === 'focus' ? f.fMin * 60 : f.bMin * 60, l = left(f), p = tot ? 1 - l / tot : 1, R = 118, C = 2 * Math.PI * R;
    el.innerHTML = '<div class="gc-fwrap run ' + f.phase + '"><button type="button" class="gc-fx" data-gc="f-leave" aria-label="Leave Focus Timer">' + ic('x') + '</button><div class="gc-ftop"><span class="gc-eyebrow">' + (f.phase === 'focus' ? 'FOCUS' : 'BREAK') + ' · ' + f.fMin + '/' + f.bMin + '</span><div><button type="button" class="gc-b gsm" data-gc="f-min">Minimise</button></div></div><div class="gc-fc center"><div class="gc-ftask"><b>' + esc(f.subject || 'Study session') + '</b>' + (f.topic ? '<span>' + esc(f.topic) + '</span>' : '') + (f.task ? '<p>' + esc(f.task) + '</p>' : '') + '</div>' +
      '<div class="gc-fring"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="' + R + '" class="tr"/><circle cx="130" cy="130" r="' + R + '" class="pg" id="gcFR" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - p) + '" transform="rotate(-90 130 130)"/></svg><div class="gc-ftime"><b id="gcFTm" role="timer" aria-live="off">' + fmt(l) + '</b><small id="gcFLb">' + (f.paused ? 'Paused' : f.phase === 'focus' ? 'Stay with it' : 'Rest your eyes') + '</small></div></div>' +
      '<div class="gc-acts c">' + (f.phase === 'focus' ? '<button type="button" class="gc-b ' + (f.paused ? 'pri' : '') + ' glg" data-gc="' + (f.paused ? 'f-resume' : 'f-pause') + '" id="gcFPB">' + (f.paused ? 'Resume' : 'Pause') + '</button><button type="button" class="gc-b glg" data-gc="f-done">' + ic('check') + 'Complete session</button>' : '<button type="button" class="gc-b ' + (f.paused ? 'pri' : '') + ' glg" data-gc="' + (f.paused ? 'f-resume' : 'f-pause') + '">' + (f.paused ? 'Resume' : 'Pause') + '</button><button type="button" class="gc-b glg" data-gc="f-skip">Skip break</button>') + '</div></div></div>';
  }
  function tickFocus() {
    var el = fEl(), S = G.S(), f = S.focus; if (!f || f.phase === 'summary') { if (fmin && f) {} return; }
    var l = left(f), tm = document.getElementById('gcFTm'); if (tm) tm.textContent = fmt(l);
    var tot = f.phase === 'focus' ? f.fMin * 60 : f.bMin * 60, r = document.getElementById('gcFR'); if (r) { var C = 2 * Math.PI * 118; r.setAttribute('stroke-dashoffset', C * (l / tot)); }
    document.title = '[' + fmt(l) + '] ' + document.title.replace(/^\[\d\d:\d\d\]\s*/, '');
    var p = document.getElementById('gcFocusPill'); if (p) p.innerHTML = ic('hour') + '<b>' + fmt(l) + '</b><span>' + (f.paused ? 'paused' : f.phase) + '</span>';
    if (!f.paused && l <= 0) phaseEnd(true);
  }
  function recordFocus(f, mins, auto) {
    mins = Math.round(mins); if (mins < 1) return null; var d = today();
    var news = G.addSession({ id: f.sid + '-' + (f.rounds || 0), date: d, ts: Date.now(), min: mins, subject: f.subject, topic: f.topic, task: f.task, key: f.key || '', mode: f.fMin + '/' + f.bMin, auto: auto ? 1 : 0 });
    f.total = (f.total || 0) + mins; f.rounds = (f.rounds || 0) + 1; f.news = (f.news || []).concat(news || []); return news;
  }
  function phaseEnd(natural) {
    var S = G.S(), f = S.focus; if (!f) return;
    if (f.phase === 'focus') {
      recordFocus(f, f.fMin, true); beep();
      if (f.bMin > 0) { f.phase = 'break'; f.paused = false; f.endAt = Date.now() + f.bMin * 60000; G.save(); if (fmin) { G.toast('Focus session complete — enjoy your break!', 'ok'); } else renderFocus(); G.announce(f.news.slice(-2)); }
      else { f.phase = 'summary'; G.save(); if (fmin) restore(); else renderFocus(); }
    } else { beep(); f.phase = 'summary'; G.save(); if (fmin) { restore(); } else renderFocus(); }
  }
  function restore() { fmin = false; pill(false); openFocus(); }
  G.act['focus-open'] = function () { var S = G.S(); if (S.focus) { fmin = false; openFocus(); } else openFocus(); };
  G.chg['f-task'] = function (e) { if (!e.value) { FS.key = ''; return; } var a = e.value.split('@'), x = G.occOf(a[0], a[1]); if (x) { FS.key = x.key; FS.subject = x.subject || ''; FS.topic = x.topic || x.chapter || ''; FS.task = x.title; document.getElementById('gcFS').value = FS.subject; document.getElementById('gcFTp').value = FS.topic; document.getElementById('gcFTk').value = FS.task; } };
  G.act['f-preset'] = function (e) { FS.f = +e.dataset.f; FS.b = +e.dataset.b; FS.custom = false; keepFields(); renderFocus(); };
  G.act['f-custom'] = function () { FS.custom = true; keepFields(); renderFocus(); };
  function keepFields() { var g = function (i) { var e = document.getElementById(i); return e ? e.value : ''; }; FS.subject = g('gcFS'); FS.topic = g('gcFTp').trim(); FS.task = g('gcFTk').trim(); var t = g('gcFT'); FS.key = t || FS.key; if (FS.custom) { FS.f = Math.max(1, Math.min(240, parseInt(g('gcFF')) || FS.f)); FS.b = Math.max(0, Math.min(60, isNaN(parseInt(g('gcFB'))) ? FS.b : parseInt(g('gcFB')))); } }
  G.act['f-start'] = function () {
    keepFields(); var S = G.S(); if (FS.custom) { FS.f = Math.max(1, Math.min(240, FS.f)); }
    S.focus = { sid: D.uid('fs'), phase: 'focus', fMin: FS.f, bMin: FS.b, subject: FS.subject, topic: FS.topic, task: FS.task, key: FS.key, endAt: Date.now() + FS.f * 60000, paused: false, left: FS.f * 60, total: 0, rounds: 0, news: [] }; G.save(); renderFocus(); P.head();
  };
  G.act['f-pause'] = function () { var f = G.S().focus; if (!f || f.paused) return; f.left = left(f); f.paused = true; G.save(); renderFocus(); };
  G.act['f-resume'] = function () { var f = G.S().focus; if (!f || !f.paused) return; f.endAt = Date.now() + f.left * 1000; f.paused = false; G.save(); renderFocus(); };
  G.act['f-done'] = function () {
    var f = G.S().focus; if (!f) return; var tot = f.fMin * 60, done = tot - left(f), mins = Math.round(done / 60);
    if (mins < 1) { G.toast('Less than a minute studied — nothing to record yet.', 'warn'); return; }
    recordFocus(f, mins, false); f.phase = 'summary'; G.save(); renderFocus(); G.announce(f.news.slice(-2)); beep();
  };
  G.act['f-skip'] = function () { var f = G.S().focus; if (!f) return; f.phase = 'summary'; G.save(); renderFocus(); };
  G.act['f-again'] = function () { var S = G.S(), f = S.focus; if (!f) return; var keep = { subject: f.subject, topic: f.topic, task: f.task, key: f.key }; S.focus = { sid: D.uid('fs'), phase: 'focus', fMin: f.fMin, bMin: f.bMin, subject: keep.subject, topic: keep.topic, task: keep.task, key: keep.key, endAt: Date.now() + f.fMin * 60000, paused: false, left: f.fMin * 60, total: 0, rounds: 0, news: [] }; G.save(); renderFocus(); };
  G.act['f-mark'] = function () { var f = G.S().focus; if (!f || !f.key) return; var a = f.key.split('@'), r = G.toggle(a[0], a[1]); if (r) { G.announce(r.news); } var b = document.querySelector('.gc-fc [data-gc="f-mark"]'); if (b) b.remove(); };
  G.act['f-leave'] = function () {
    var S = G.S(), f = S.focus;
    if (f && f.phase === 'focus') {
      var mins = Math.round((f.fMin * 60 - left(f)) / 60);
      if (mins >= 1 && confirm('Save your ' + mins + ' completed minutes to study history before leaving? Choose Cancel to leave without saving.')) recordFocus(f, mins, false);
    }
    S.focus = null; G.save(); closeFocus(); P.head(); G.emit('data');
  };
  G.act['f-min'] = function () { var el = fEl(); if (el) el.remove(); document.body.classList.remove('gc-focusing'); fmin = true; pill(true); tickFocus(); };
  G.act['f-restore'] = function () { restore(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fEl()) { var f = G.S().focus; if (f && f.phase !== 'summary') G.act['f-min'](); else G.act['f-leave'](); } });
  G.afterMount = function () { var f = G.S().focus; if (f && !fEl() && !fmin && f.phase !== 'summary') { /* running session elsewhere (refresh): show pill */ fmin = true; pill(true); clearInterval(ftimer); ftimer = setInterval(tickFocus, 500); } };
  /* resume a session that was running when the page was closed / refreshed */
  (function () { var f = G.S().focus; if (!f) return; setTimeout(function () { if (f.phase === 'summary') { G.S().focus = null; G.save(); return; } fmin = true; pill(true); clearInterval(ftimer); ftimer = setInterval(tickFocus, 500); tickFocus(); }, 400); })();
})();
