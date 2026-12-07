/* Student Hub previews · scenes A — Focus, Planner, Exam Center, Revision (15 tools). Needs hub-previews-v185.js. */
(function () {
  'use strict';
  var P = window.CL_HUBPREV; if (!P) return;
  var K = P.k, R = K.R, Ci = K.Ci, Ln = K.Ln, Pa = K.Pa, T = K.T, G = K.G, S = K.S, ph = K.phase;
  function RG(cx, cy, r, c, s) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" pathLength="100"' + K.cl(c) + K.st(s) + '/>'; }
  function chk(x, y, c, s) { return Pa('M' + x + ' ' + y + 'l1.7 1.8 3.3-3.7', c || 'sg w2 dr', s); }
  var VB = 'transform-box:view-box;';

  /* ── Study Room: ring + subject bars + streak ── */
  P.add('study-room', 'focus', function () {
    var o = R(22, 9, 216, 74, 11, 'p');
    o += RG(64, 46, 24, 'sm w3') + RG(64, 46, 24, 'sa w3 ring', '--d:6s;--o:30');
    o += T(64, 49, '2:45', 'ink tx', 12, '', 'middle') + T(64, 59, 'today', 'dim tx', 6.5, '', 'middle');
    o += T(108, 20, 'This week', 'dim tx', 6.5) + R(196, 10, 34, 13, 6.5, 'fz') + G('pls', S(2.4, 0, 0), Ci(204, 16.5, 2.4, 'fy')) + T(210, 19.4, '7 days', 'ink tx', 6.2);
    var rows = [['Phy', 74, 'fa'], ['Chem', 52, 'fb'], ['Math', 36, 'fc']];
    rows.forEach(function (r, i) {
      var y = 32 + i * 17;
      o += Ci(110, y, 2.8, r[2]) + T(117, y + 2.8, r[0], 'mut tx', 7.5) + R(144, y - 3, 84, 6, 3, 'fz') + R(144, y - 3, r[1], 6, 3, r[2] + ' rt', S(7, i, .5));
    });
    o += G('tw', S(3, 0, 0), Ci(32, 20, 1.5, 'fw')) + G('tw', S(3.4, 1, 1), Ci(96, 74, 1.2, 'fw'));
    return o;
  });

  /* ── Focus Timer: depleting dial ── */
  P.add('focus-timer', 'focus', function () {
    var o = Ci(130, 46, 38, 'fz') + G('rot', '--d:40s', Ci(130, 46, 35, 'sm w1 ds'));
    o += RG(130, 46, 28, 'sm w4') + RG(130, 46, 28, 'sa w4 dep', '--d:8s;--o:66');
    o += G('dot', '--d:8s;--r:238deg;' + VB + 'transform-origin:130px 46px', Ci(130, 18, 3.6, 'fw'));
    o += ph(4, 8, ['25:00', '19:45', '14:30', '09:15'].map(function (t) { return T(130, 51, t, 'ink mono', 14, '', 'middle'); }));
    o += T(130, 62, 'focus', 'dim tx', 6.5, '', 'middle');
    o += R(24, 33, 48, 20, 10, 'p') + G('pls', S(2.4, 0, 0), Ci(36, 43, 3, 'fa')) + T(44, 46, 'Focus', 'ink tx', 8);
    o += R(190, 28, 46, 32, 9, 'p') + T(213, 40, 'Rounds', 'mut tx', 6.8, '', 'middle');
    [0, 1, 2, 3].forEach(function (i) { o += (i < 3 ? Ci(198 + i * 9.5, 51, 2.8, 'fa') : G('pls', S(2.4, 0, 0), Ci(198 + i * 9.5, 51, 2.8, 'fc'))); });
    return o;
  });

  /* ── Study Planner (daily) ── */
  P.add('plan', 'planner', function () {
    var o = R(34, 6, 192, 80, 10, 'p') + T(46, 20, 'Today', 'ink tx', 9.5) + T(214, 20, '4 tasks', 'mut tx', 7, '', 'end');
    o += R(40, 27, 180, 13, 5, 'fa', S(8, 0, 0) + ';opacity:.24').replace('class="pv-fa"', 'class="pv-fa pv-hl"');
    var sub = [['Phy', 'fa'], ['Chem', 'fb'], ['Math', 'fc'], ['Eng', 'fy']], w = [70, 56, 80, 48], tm = ['8:00', '9:30', '11:00', '2:00'];
    sub.forEach(function (s, i) {
      var y = 28 + i * 14;
      o += Ci(50, y + 6, 4.2, 'sm w1');
      if (i < 3) o += chk(47.4, y + 6.2, 'sg w2 dr', S(8, i, 1.6));
      o += R(62, y + 4, w[i], 4, 2, 'fm') + R(170, y + 1.5, 28, 9, 4.5, s[1]) + T(184, y + 8, s[0], 'fk tx', 5.8, '', 'middle') + T(214, y + 8.4, tm[i], 'dim tx', 6.2, '', 'end');
    });
    return o;
  });

  /* ── Weekly Planner ── */
  P.add('week', 'planner', function () {
    var o = R(16, 5, 228, 82, 10, 'p'), L = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], x0 = 22;
    o += R(x0 + 31 + 1, 9, 29, 74, 7, 'fa', S(8, 0, 0) + ';--x:62px;opacity:.2').replace('class="pv-fa"', 'class="pv-fa pv-ph"');
    L.forEach(function (l, i) { o += T(x0 + i * 31 + 15, 20, l, i === 1 ? 'ink tx' : 'mut tx', 7.5, '', 'middle'); });
    var it = [[0, 0, 'fa'], [1, 0, 'fb'], [1, 1, 'fc'], [1, 3, 'fy'], [2, 0, 'fa'], [2, 2, 'fy'], [3, 1, 'fb'], [3, 3, 'fa'], [4, 0, 'fc'], [4, 1, 'fa'], [5, 2, 'fb'], [6, 0, 'fy']];
    it.forEach(function (p, i) {
      var x = x0 + p[0] * 31 + 3, y = 27 + p[1] * 13;
      o += G('pop', S(8, i, .5), R(x, y, 25, 8, 4, p[2]) + (i % 3 === 0 ? Pa('M' + (x + 4) + ' ' + (y + 4.2) + 'l1.5 1.5 2.8-3', 'sw w1 dr') : R(x + 5, y + 3, 12, 2, 1, 'fk', 'opacity:.35')));
    });
    return o;
  });

  /* ── Monthly Planner ── */
  P.add('monthly', 'planner', function () {
    var o = R(30, 5, 200, 82, 10, 'p') + T(42, 19, 'December', 'ink tx', 8.5) + T(218, 19, '‹  ›', 'mut tx', 9, '', 'end'), r, c;
    for (r = 0; r < 4; r++) for (c = 0; c < 7; c++) o += R(42 + c * 25, 26 + r * 14, 22, 11, 3.2, 'fz');
    var ev = [[0, 2, 'fa'], [0, 5, 'fb'], [1, 1, 'fc'], [1, 4, 'fy'], [2, 3, 'fa'], [3, 0, 'fb']];
    ev.forEach(function (e, i) { o += G('pop', S(8, i, .6), R(42 + e[1] * 25, 26 + e[0] * 14, 22, 11, 3.2, e[2])); });
    o += G('rt', S(8, 4, 1) , R(42 + 4 * 25, 26 + 2 * 14, 72, 11, 3.2, 'fb', 'opacity:.85'));
    o += G('pls', S(2.4, 0, 0), R(116, 39, 24, 13, 4, 'sw w1'));
    o += G('mv', S(6, 0, 0) + ';--x:140px;--y:0px', Ci(52, 31.5, 2, 'fw'));
    return o;
  });

  /* ── Eisenhower Matrix ── */
  P.add('eisenhower', 'planner', function () {
    var q = [[34, 7, 'Do', 'fr'], [133, 7, 'Plan', 'fb'], [34, 49, 'Delegate', 'fy'], [133, 49, 'Drop', 'fm']], o = '';
    q.forEach(function (a, i) {
      o += R(a[0], a[1], 93, 36, 8, a[3], 'opacity:.2') + R(a[0], a[1], 93, 36, 8, 'sm w1') + T(a[0] + 9, a[1] + 11, a[2], 'ink tx', 7.5);
      o += Ci(a[0] + 12, a[1] + 21, 2.3, a[3]) + R(a[0] + 18, a[1] + 19, 40 - i * 4, 4, 2, 'fm');
      if (i < 3) o += Ci(a[0] + 12, a[1] + 29, 2.3, a[3]) + R(a[0] + 18, a[1] + 27, 28, 4, 2, 'fm');
    });
    o += G('mv', S(6, 0, 0) + ';--x:0px;--y:-42px', R(146, 66, 42, 11, 5.5, 'fw') + R(152, 70.2, 22, 2.6, 1.3, 'fk', 'opacity:.5'));
    return o;
  });

  /* ── Study Checklists ── */
  P.add('checklists', 'planner', function () {
    var o = R(24, 7, 128, 78, 10, 'p') + T(36, 20, 'Exam bag', 'ink tx', 8.5), items = ['Admit card', 'Pens & pencils', 'Calculator', 'Water bottle'];
    items.forEach(function (t, i) { var y = 32 + i * 13; o += R(36, y - 6, 8, 8, 2.4, 'sm w1') + chk(37, y - 1.8, 'sg w2 dr', S(8, i, 2)) + T(51, y + 1, t, 'mut tx', 7.2); });
    o += G('fl', S(4.6, 0, 0), Pa('M184 38c0-12 26-12 26 0', 'sw w2') + R(171, 38, 52, 42, 10, 'fb') + R(182, 56, 30, 15, 5, 'fk', 'opacity:.45') + Ln(171, 52, 223, 52, 'sw w1', 'opacity:.35'));
    o += Ci(218, 32, 11, 'fg') + ph(4, 8, ['1/4', '2/4', '3/4', '4/4'].map(function (t) { return T(218, 35, t, 'fk tx', 8, '', 'middle'); }));
    return o;
  });

  /* ── Assignment Board (kanban) ── */
  P.add('board', 'planner', function () {
    var cols = [['To do', 'fy'], ['Doing', 'fb'], ['Done', 'fg']], o = '';
    cols.forEach(function (c, i) {
      var x = 22 + i * 70;
      o += R(x, 7, 64, 78, 8, 'p') + Ci(x + 9, 18, 2.6, c[1]) + T(x + 16, 20.6, c[0], 'mut tx', 7);
      if (i === 0) o += R(x + 6, 45, 52, 13, 4, 'p2') + R(x + 11, 50, 26, 3.4, 1.7, 'fm') + R(x + 6, 62, 52, 13, 4, 'p2') + R(x + 11, 67, 20, 3.4, 1.7, 'fm');
      if (i === 1) o += R(x + 6, 45, 52, 13, 4, 'p2') + R(x + 11, 50, 32, 3.4, 1.7, 'fm');
      if (i === 2) o += R(x + 6, 45, 52, 13, 4, 'p2') + R(x + 11, 50, 22, 3.4, 1.7, 'fm') + Pa('M' + (x + 46) + ' 51.5l2 2 4-4.4', 'sg w2');
    });
    o += G('kan', S(7, 0, 0), R(28, 29, 52, 13, 4, 'fa') + R(33, 34, 28, 3.4, 1.7, 'fw', 'opacity:.9') + Ci(73, 35.5, 2, 'fw'));
    return o;
  });

  /* ── Exam Center: countdown + plan timeline + pace gauge ── */
  P.add('exam-center', 'exam', function () {
    var o = Ci(54, 46, 31, 'fz') + RG(54, 46, 24, 'sm w4') + RG(54, 46, 24, 'sa w4 ring', '--d:7s;--o:34');
    o += T(54, 51, '12', 'ink tx', 17, '', 'middle') + T(54, 61, 'days', 'dim tx', 6.5, '', 'middle');
    o += R(100, 20, 130, 3, 1.5, 'fz') + R(100, 20, 88, 3, 1.5, 'fb rt', S(7, 0, 0));
    ['Plan', 'Revise', 'Mock', 'Exam'].forEach(function (t, i) {
      var x = 102 + i * 42;
      o += (i < 3 ? Ci(x, 21.5, 4, 'fb') : G('pls', S(2.4, 0, 0), Ci(x, 21.5, 4.6, 'fa'))) + T(x, 36, t, 'mut tx', 6.2, '', 'middle');
    });
    o += Pa('M118 82a28 28 0 0 1 56 0', 'sm w3') + Pa('M118 82a28 28 0 0 1 36 -26', 'sc w3 dr', S(7, 0, 0));
    o += G('swg', S(3.6, 0, 0) + ';--r:42deg;' + VB + 'transform-origin:146px 82px', Ln(146, 82, 146, 62, 'sw w2')) + Ci(146, 82, 3, 'fw');
    o += T(146, 90, 'pace', 'dim tx', 6, '', 'middle');
    o += R(188, 54, 44, 28, 8, 'p2') + T(210, 65, 'Target', 'dim tx', 6, '', 'middle') + T(210, 77, '80 / 100', 'ink tx', 8.2, '', 'middle');
    return o;
  });

  /* ── Exam Countdown ── */
  P.add('exam', 'exam', function () {
    var o = R(26, 11, 58, 68, 9, 'p') + R(26, 11, 58, 16, 9, 'fa') + R(26, 20, 58, 7, 0, 'fa') + Ci(41, 11, 2.2, 'fk') + Ci(69, 11, 2.2, 'fk') + T(55, 23, 'DEC', 'fk tx', 8, '', 'middle');
    var r, c, n = 0;
    for (r = 0; r < 3; r++) for (c = 0; c < 4; c++) {
      var cx = 38 + c * 12, cy = 40 + r * 12;
      o += n < 6 ? Ci(cx, cy, 2.6, 'fm') : (n === 6 ? G('pls', S(2.4, 0, 0), Ci(cx, cy, 3, 'fy')) : n === 11 ? Ci(cx, cy, 3.2, 'fa') : Ci(cx, cy, 2.6, 'fz'));
      n++;
    }
    o += G('pls', S(2.2, 0, 0), Ci(38 + 3 * 12, 40 + 2 * 12, 6.4, 'sa w1'));
    o += Ci(168, 46, 33, 'fz') + RG(168, 46, 26, 'sm w4') + RG(168, 46, 26, 'sa w4 dep', '--d:6s;--o:34');
    o += ph(3, 6, ['09', '08', '07'].map(function (t) { return T(168, 52, t, 'ink tx', 19, '', 'middle'); })) + T(168, 62, 'days left', 'dim tx', 6.2, '', 'middle');
    o += R(208, 31, 28, 13, 5, 'p2') + T(222, 40.4, '14h', 'ink tx', 7, '', 'middle') + R(208, 49, 28, 13, 5, 'p2') + G('pls', S(1.6, 0, 0), T(222, 58.4, '36m', 'fb tx', 7, '', 'middle'));
    return o;
  });

  /* ── Syllabus Tracker ── */
  P.add('syllabus', 'revise', function () {
    var o = R(22, 6, 216, 80, 10, 'p'), rows = [['Ch 1', 120, 'fg', '100%'], ['Ch 2', 91, 'fc', '76%'], ['Ch 3', 58, 'fb', '48%'], ['Ch 4', 24, 'fa', '20%']];
    rows.forEach(function (r, i) {
      var y = 19 + i * 17;
      o += T(34, y + 2.6, r[0], 'mut tx', 7.2) + R(66, y - 3, 120, 6, 3, 'fz') + R(66, y - 3, r[1], 6, 3, r[2] + ' rt', S(7, i, .55)) + T(224, y + 2.6, r[3], 'ink tx', 7.2, '', 'end');
    });
    o += G('pop', S(7, 0, 0), Ci(198, 19, 4.4, 'fg') + Pa('M195.8 19.2l1.6 1.6 3-3.4', 'sw w1'));
    return o;
  });

  /* ── Mistake Notebook ── */
  P.add('mistakes', 'revise', function () {
    var o = R(58, 6, 148, 80, 7, 'p2') + [0, 1, 2, 3, 4].map(function (i) { return Ci(58, 14 + i * 15, 2.6, 'fk'); }).join('');
    [28, 44, 60, 76].forEach(function (y) { o += Ln(70, y, 198, y, 'sm w1'); });
    o += R(72, 14, 80, 12, 3, 'fy rt', S(8, 0, 0) + ';opacity:.22');
    o += T(74, 25, '2x + 3 = 11', 'ink mono', 9) + Pa('M72 20 L150 20', 'sr w2 dr', S(8, 1, .8)) + Pa('M180 15l8 8M188 15l-8 8', 'sr w2 dr', S(8, 1, .8));
    o += G('pop', S(8, 2, 1), T(74, 41, 'x = 4', 'fg mono', 9)) + chk(112, 38, 'sg w2 dr', S(8, 3, 1));
    o += G('pop', S(8, 3, 1.1), R(74, 49, 72, 12, 6, 'fy') + T(110, 57.6, 'Sign error', 'fk tx', 6.8, '', 'middle'));
    o += G('fl', S(3.4, 0, 0), Pa('M184 62l12-12 4 4-12 12-5 1z', 'fa') + Pa('M184 62l-1 5 5-1z', 'fy'));
    return o;
  });

  /* ── Doubt Tracker ── */
  P.add('doubts', 'revise', function () {
    var o = G('pop', S(6, 0, 0), R(28, 8, 116, 28, 10, 'p2') + Ci(43, 22, 6.4, 'fa') + T(43, 25, '?', 'fk tx', 8.5, '', 'middle') + R(56, 16, 70, 3.6, 1.8, 'fm') + R(56, 24, 46, 3.6, 1.8, 'fm'));
    o += G('pop', S(6, 1, 1.1), R(116, 40, 118, 28, 10, 'fb') + R(128, 48, 74, 3.6, 1.8, 'fw', 'opacity:.85') + R(128, 56, 52, 3.6, 1.8, 'fw', 'opacity:.85') + Ci(218, 54, 6.4, 'fg') + Pa('M215 54.2l2.2 2.2 4-4.4', 'sw w2'));
    o += ph(2, 6, [R(28, 71, 58, 14, 7, 'fy', 'opacity:.2') + Ci(38, 78, 2.8, 'fy') + T(45, 80.6, 'Open', 'ink tx', 7.2), R(28, 71, 68, 14, 7, 'fg', 'opacity:.22') + Ci(38, 78, 2.8, 'fg') + T(45, 80.6, 'Resolved', 'ink tx', 7.2)]);
    [0, 1, 2].forEach(function (i) { o += G('pls', S(1.2, i, .25), Ci(126 + i * 8, 78, 2.2, 'fw')); });
    return o;
  });

  /* ── Flashcards: card flips front → back ── */
  P.add('cards', 'revise', function () {
    var o = G('', 'transform:rotate(-8deg)', R(84, 16, 98, 62, 10, 'p2')) + G('', 'transform:rotate(6deg)', R(78, 14, 98, 62, 10, 'p'));
    var front = R(80, 14, 100, 64, 10, 'fa') + R(80, 14, 100, 64, 10, 'sw w1', 'opacity:.28') + T(130, 44, 'H₂O', 'ink sf', 21, '', 'middle') + T(130, 66, 'tap to flip', 'ink tx', 6.5, 'opacity:.7', 'middle');
    var back = R(80, 14, 100, 64, 10, 'fc') + T(130, 47, 'Water', 'fk tx', 17, '', 'middle') + T(130, 64, 'polar · 18 g/mol', 'fk tx', 6.5, 'opacity:.7', 'middle');
    o += G('fl', S(5, 0, 0), G('fpf', S(6, 0, 0), front) + G('fpb', S(6, 0, 0), back));
    o += G('rot', '--d:6s', Pa('M208 42a9 9 0 1 1-3-6.5M206 31v5h-5', 'sw w2', 'opacity:.7'));
    [0, 1, 2, 3, 4].forEach(function (i) { o += Ci(112 + i * 9, 86, 1.8, i < 3 ? 'fc' : 'fm'); });
    return o;
  });

  /* ── MCQ Shortcuts · a swarm of quick tricks / formulas popping in, three drifting rows ── */
  P.add('#/shortcuts', 'revise', function (K) {
    var rows = [
      { y: 7,  dx: '-16px', off: 0,  items: [['(a+b)²', 0], ['n(n+1)/2', 1], ['×11', 2], ['√2≈1.41', 0], ['½mv²', 1], ['x⁻¹', 2]] },
      { y: 34, dx: '16px',  off: 3,  items: [['v²=u²+2as', 1], ['10%→÷10', 0], ['sin30°=½', 2], ['log10=1', 0], ['π≈22/7', 1]] },
      { y: 61, dx: '-12px', off: 6,  items: [['a²−b²', 2], ['÷5=×2÷10', 0], ['H₂O', 1], ['PV=nRT', 0], ['Δ=b²−4ac', 2], ['e≈2.72', 1]] }
    ];
    var tone = ['fa', 'fb', 'fc'], o = '', n = 0;
    rows.forEach(function (r, ri) {
      var x = ri === 1 ? -22 : (ri === 2 ? -6 : 4), inner = '';
      r.items.forEach(function (it, k) {
        var w = Math.round(it[0].length * 5.1 + 20), hot = it[1], i = k * 3 + ri; n++;
        var chip = K.R(x, r.y, w, 21, 7, 'p2') + ((i % 4) === 1 ? K.Pa('M' + (x + 9.5) + ' ' + (r.y + 5) + 'l-3.8 6h3l-1.4 5 5-6.6h-3.4z', 'fy') : K.Ci(x + 8, r.y + 10.5, 2.6, tone[hot])) +
          K.T(x + 15, r.y + 13.8, it[0], 'ink mono', 7.6);
        if ((i % 4) === 3) chip += K.R(x, r.y, w, 21, 7, tone[hot].replace('f', 's') + ' w1', 'opacity:.9');
        inner += K.G('pop', K.S(7.2, i, 0.62), chip);
        x += w + 7;
      });
      o += K.G('mv', '--d:' + (7 + ri) + 's;--t:-' + (ri * 2) + 's;--x:' + r.dx + ';--y:0px', inner);
    });
    o += K.G('sh', K.S(5.6, 0, 0), K.Pa('M0 0h60l-22 92h-60z', 'fw', 'opacity:.08'));
    return o;
  });
})();
