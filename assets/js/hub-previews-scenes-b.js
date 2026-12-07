/* Student Hub previews · scenes B — Progress & Wellbeing, Notes & Learning, Data (13 tools). Needs hub-previews-v185.js. */
(function () {
  'use strict';
  var P = window.CL_HUBPREV; if (!P) return;
  var K = P.k, R = K.R, Ci = K.Ci, Ln = K.Ln, Pa = K.Pa, T = K.T, G = K.G, S = K.S, ph = K.phase;
  function RG(cx, cy, r, c, s) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" pathLength="100"' + K.cl(c) + K.st(s) + '/>'; }
  var VB = 'transform-box:view-box;';
  var STAR = 'M0-5L1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3z';
  function star(x, y, c, s) { return '<g transform="translate(' + x + ' ' + y + ')">' + Pa(STAR, c, s) + '</g>'; }

  /* ── Score Tracker ── */
  P.add('scores', 'progress', function () {
    var o = R(20, 5, 220, 82, 10, 'p') + Ln(34, 72, 226, 72, 'sm w1');
    o += Ci(36, 16, 2.5, 'fa') + T(41, 18.4, 'Phy', 'mut tx', 6.5) + Ci(64, 16, 2.5, 'fc') + T(69, 18.4, 'Chem', 'mut tx', 6.5) + Ci(98, 16, 2.5, 'fy') + T(103, 18.4, 'Math', 'mut tx', 6.5);
    var h = [22, 30, 26, 38, 34, 46], col = ['fa', 'fc', 'fy', 'fr', 'fa', 'fc'];
    h.forEach(function (v, i) { o += R(40 + i * 28, 72 - v, 14, v, 3, col[i] + ' up', S(7, i, .35) + ';opacity:.9'); });
    o += Pa('M47 50L75 42 103 46 131 34 159 38 187 26', 'sw w2 dr', S(7, 3, .3));
    o += G('pop', S(7, 3, .3), Ci(187, 26, 4, 'fw') + Ci(187, 26, 8, 'fg', 'opacity:.25'));
    o += R(194, 38, 32, 15, 7.5, 'fg') + T(210, 48.4, '+12%', 'fk tx', 7.8, '', 'middle');
    return o;
  });

  /* ── GPA Calculator ── */
  P.add('gpa', 'progress', function () {
    var o = Pa('M30 66a36 36 0 0 1 72 0', 'sm w4') + Pa('M30 66a36 36 0 0 1 72 0', 'sa w4 dr', S(6, 0, 0));
    o += ph(3, 6, ['4.50', '4.75', '5.00'].map(function (t) { return T(66, 60, t, 'ink tx', 17, '', 'middle'); }));
    o += T(66, 74, 'GPA', 'dim tx', 6.5, '', 'middle') + G('tw', S(2.8, 0, 0), Ci(98, 28, 1.6, 'fw'));
    [['Physics', 'A+', 'fg'], ['Chemistry', 'A', 'fc'], ['Math', 'A+', 'fg']].forEach(function (r, i) {
      var y = 11 + i * 25;
      o += G('pop', S(6, i, .8), R(122, y, 100, 20, 7, 'p') + T(132, y + 13, r[0], 'mut tx', 7.8) + R(184, y + 4.5, 30, 11, 5.5, r[2]) + T(199, y + 12.4, r[1], 'fk tx', 7.4, '', 'middle'));
    });
    return o;
  });

  /* ── Habit Tracker ── */
  P.add('hab', 'progress', function () {
    var col = ['fa', 'fc', 'fy', 'fo'], m = ['1111111', '1101110', '1011101', '0111011'], o = '';
    m.forEach(function (row, r) {
      var y = 14 + r * 17;
      o += Ci(30, y + 5.5, 3, col[r]);
      for (var c = 0; c < 7; c++) {
        var x = 42 + c * 19;
        o += row.charAt(c) === '1' ? G('pop', S(7, c + r, .3), R(x, y, 15, 11, 3.6, col[r])) : R(x, y, 15, 11, 3.6, 'fz');
      }
    });
    o += G('fl', S(2.6, 0, 0), Pa('M214 16c1 8 9 11 9 21a9 9 0 0 1-18 0c0-5 3-7 5-10 1 3 2 4 4 4 0-5-1-10 0-15z', 'fo') + Pa('M214 30c0 4 4 5 4 9a4 4 0 0 1-8 0c0-3 4-5 4-9z', 'fy'));
    o += T(214, 62, '7', 'ink tx', 14, '', 'middle') + T(214, 72, 'day streak', 'dim tx', 6, '', 'middle');
    return o;
  });

  /* ── Study Goals ── */
  P.add('goals', 'progress', function () {
    var o = T(34, 17, 'Goal progress', 'dim tx', 6.6) + ph(3, 6, ['40%', '60%', '72%'].map(function (t) { return T(34, 41, t, 'ink tx', 19); }));
    o += RG(108, 31, 12, 'sm w3') + RG(108, 31, 12, 'sa w3 ring', '--d:6s;--o:28');
    o += R(34, 62.5, 190, 3, 1.5, 'fz') + R(34, 62.5, 120, 3, 1.5, 'fa rt', S(6, 0, 0));
    [34, 92, 150, 208].forEach(function (x, i) {
      o += i < 3 ? Ci(x, 64, 4.6, 'fa') : Ci(x, 64, 4.6, 'fm');
      if (i < 3) o += G('pop', S(6, i, .8), Pa('M' + (x - 2.2) + ' 64.2l1.6 1.6 3-3.4', 'sw w1'));
      o += T(x, 80, 'M' + (i + 1), 'dim tx', 6, '', 'middle');
    });
    o += Ln(228, 64, 228, 34, 'sw w2') + G('flag', S(2, 0, 0), Pa('M228 34l17 5-17 6z', 'fy')) + G('pls', S(2.4, 0, 0), Ci(228, 64, 4.4, 'fy'));
    return o;
  });

  /* ── Sleep Planner ── */
  P.add('sleep', ['#818cf8', '#38bdf8', '#fbbf24'], function () {
    var o = Ci(52, 40, 28, 'fy', 'opacity:.07') + G('fl', S(5, 0, 0), Pa('M56 20a19 19 0 1 0 16 28 15 15 0 0 1-16-28z', 'fy'));
    [[26, 18, 2.8, 0], [88, 14, 3.4, 1], [30, 68, 2.4, 2], [96, 64, 2.8, 3]].forEach(function (s) { o += G('tw', S(3.2, s[3], .8), star(s[0], s[1], 'fw', 'transform:scale(' + s[2] / 5 + ')')); });
    [['z', 78, 40, 8], ['Z', 88, 30, 11], ['Z', 100, 19, 14]].forEach(function (z, i) { o += G('pls', S(2.4, i, .5), T(z[1], z[2], z[0], 'mut sf', z[3])); });
    o += R(120, 12, 112, 17, 8.5, 'p') + T(130, 23.6, 'Wake at', 'mut tx', 7) + T(224, 23.6, '6:00 AM', 'fy tx', 8, '', 'end');
    o += Ln(120, 46, 232, 46, 'sm w1', 'opacity:.5') + Pa('M120 52H133V68H147V78H163V60H177V70H191V78H205V60H219V52H232', 'sb w2 dr', S(7, 0, 0));
    o += T(120, 89, '10:30 PM', 'dim tx', 6) + T(232, 89, '6:00 AM', 'dim tx', 6, '', 'end');
    return o;
  });

  /* ── Eye Rest Reminder ── */
  P.add('eye-rest', ['#34d399', '#22d3ee', '#a7f3d0'], function () {
    var o = G('eye', S(5, 0, 0), Pa('M22 46C34 26 70 26 82 46 70 66 34 66 22 46z', 'p2') + Pa('M22 46C34 26 70 26 82 46 70 66 34 66 22 46z', 'sw w2') +
      G('mv', S(5, 0, 0) + ';--x:7px', Ci(52, 46, 11, 'fb') + Ci(52, 46, 5, 'fk') + Ci(56, 42, 2.2, 'fw')));
    o += T(52, 84, '20 · 20 · 20', 'dim tx', 6.6, '', 'middle');
    o += Ci(150, 44, 30, 'fz') + RG(150, 44, 23, 'sm w4') + RG(150, 44, 23, 'sc w4 dep', '--d:8s;--o:100');
    o += ph(4, 8, ['20', '15', '10', '05'].map(function (t) { return T(150, 50, t, 'ink tx', 17, '', 'middle'); })) + T(150, 60, 'sec', 'dim tx', 6.2, '', 'middle');
    o += Pa('M192 72l15-22 10 14 8-10 16 18z', 'fa', 'opacity:.55') + G('pls', S(3, 0, 0), Ci(226, 34, 5.4, 'fy')) + T(218, 84, 'look far away', 'dim tx', 6.2, '', 'middle');
    return o;
  });

  /* ── Progress Card ── */
  P.add('#/share-card', ['#fbbf24', '#34d399', '#22d3ee'], function () {
    var o = '<clipPath id="pvShareClip"><rect x="68" y="9" width="124" height="74" rx="12"/></clipPath>';
    o += G('fl', S(5, 0, 0), R(68, 9, 124, 74, 12, 'p2') + R(68, 9, 124, 74, 12, 'sw w1', 'opacity:.3') +
      RG(97, 44, 16, 'sm w3') + RG(97, 44, 16, 'sa w3 ring', '--d:6s;--o:24') + Ci(97, 44, 10.5, 'fa') + T(97, 48.4, '7', 'fk tx', 13, '', 'middle') + T(97, 70, 'LEVEL', 'dim tx', 5.4, '', 'middle') +
      T(122, 28, 'Archmage', 'ink sf', 12) + R(122, 36, 58, 5, 2.5, 'fz') + R(122, 36, 40, 5, 2.5, 'fb rt', S(6, 0, 0)) + T(122, 55, '2,450 XP', 'mut tx', 7.4) +
      R(122, 62, 28, 12, 6, 'fz') + T(136, 70.4, '12 days', 'ink tx', 6, '', 'middle') + R(154, 62, 26, 12, 6, 'fz') + T(167, 70.4, 'Top 5', 'ink tx', 6, '', 'middle') +
      G('', '', G('sh', S(4.4, 0, 0), '<g transform="translate(72 9)">' + Pa('M0 0h16l-9 74h-16z', 'fw', 'opacity:.16') + '</g>'), ' clip-path="url(#pvShareClip)"'));
    o += star(50, 20, 'fy', 'animation:hpvTw 2.6s ease-in-out infinite') + star(214, 30, 'fc', 'animation:hpvTw 3.1s ease-in-out -1s infinite') + star(206, 72, 'fy', 'animation:hpvTw 2.9s ease-in-out -2s infinite');
    return o;
  });

  /* ── Notes Center ── */
  P.add('notes', 'notes', function () {
    var o = R(36, 6, 188, 82, 9, 'p2') + R(44, 12, 34, 11, 5.5, 'fa') + T(61, 19.6, 'Quick', 'fk tx', 6.6, '', 'middle') + R(82, 12, 38, 11, 5.5, 'fz') + T(101, 19.6, 'Cornell', 'mut tx', 6.6, '', 'middle') + R(124, 12, 44, 11, 5.5, 'fz') + T(146, 19.6, 'Feynman', 'mut tx', 6.6, '', 'middle');
    o += Ln(78, 30, 78, 80, 'sm w1');
    [34, 52, 70].forEach(function (y, i) { o += R(46, y, 24, 4, 2, 'fc rt', S(7, i + 1, .8) + ';opacity:.8'); });
    o += R(86, 30, 70, 5, 2.5, 'fb rt', S(7, 0, 0));
    [[42, 112], [51, 98], [60, 106], [69, 84]].forEach(function (l, i) { o += R(86, l[0], l[1], 3.6, 1.8, 'fm rt', S(7, i + 1, .7)); });
    o += R(46, 78, 168, 4.5, 2.2, 'fa rt', S(7, 5, .6) + ';opacity:.55');
    o += G('pls', S(3, 0, 0), Pa('M206 88L224 70V88z', 'fc', 'opacity:.55'));
    o += G('fl', S(3.4, 0, 0), '<g transform="translate(196 38) rotate(40)">' + R(-3, -14, 6, 22, 2, 'fy') + Pa('M-3 8h6l-3 6z', 'fw') + R(-3, -14, 6, 4, 1.5, 'fr') + '</g>');
    return o;
  });

  /* ── Formula Library ── */
  P.add('form', 'notes', function () {
    var f = [['E = mc²', 'fa', 80, 28], ['F = ma', 'fb', 180, 28], ['v = u + at', 'fc', 80, 64], ['PV = nRT', 'fy', 180, 64]], o = T(130, 70, 'Σ', 'fc sf', 66, 'opacity:.07', 'middle');
    f.forEach(function (a, i) {
      var cx = a[2], cy = a[3];
      o += G('pop', S(8, i, 1), R(cx - 43, cy - 14, 86, 28, 9, 'p') + R(cx - 43, cy - 14, 3.4, 28, 1.7, a[1]) + T(cx + 2, cy + 4.2, a[0], 'ink sf', 12, '', 'middle') + R(cx - 28, cy + 8.5, 56, 1.8, .9, a[1] + ' rt', S(8, i, 1) + ';opacity:.6'));
    });
    return o;
  });

  /* ── Vocabulary Bank ── */
  P.add('vocab', 'notes', function () {
    var w = [['Inertia', 'জড়তা', 'Physics', 'fa'], ['Mole', 'মোল', 'Chemistry', 'fb'], ['Vector', 'ভেক্টর', 'Math', 'fc']];
    var o = G('', 'transform:rotate(-4deg)', R(56, 14, 150, 62, 12, 'p')) + R(50, 11, 160, 64, 12, 'p2') + R(50, 11, 160, 64, 12, 'sw w1', 'opacity:.2');
    o += ph(3, 7.5, w.map(function (x) {
      return R(66, 22, 60, 11, 5.5, x[3]) + T(96, 30, x[2], 'fk tx', 6.6, '', 'middle') + T(66, 52, x[0], 'ink sf', 18) + R(64, 55, x[0].length * 10 + 6, 5, 2.5, 'fy rt', '--d:2.5s;--t:0s;opacity:.45') + R(148, 40, 50, 20, 10, 'fy') + T(173, 53.5, x[1], 'fk bn', 10.5, '', 'middle');
    }));
    o += [0, 1, 2].map(function (i) { return Ci(120 + i * 9, 84, 2, 'fz'); }).join('') + ph(3, 7.5, [0, 1, 2].map(function (i) { return Ci(120 + i * 9, 84, 2.2, 'fc'); }));
    o += G('tw', S(3, 0, 0), star(40, 20, 'fy')) + G('tw', S(3.6, 1, 1), star(224, 70, 'fc'));
    return o;
  });

  /* ── Reading List ── */
  P.add('reading', 'notes', function () {
    var o = R(26, 20, 44, 56, 5, 'p2') + R(70, 20, 44, 56, 5, 'p') + Ln(70, 20, 70, 76, 'sm w1');
    [30, 38, 46, 54].forEach(function (y, i) { o += Ln(33, y, 62, y, 'sm w1') + Ln(77, y, 106 - (i % 2) * 8, y, 'sm w1'); });
    o += G('pgf', S(6, 0, 0), R(70, 20, 44, 56, 5, 'fb') + Ln(77, 32, 104, 32, 'sw w1', 'opacity:.4') + Ln(77, 42, 98, 42, 'sw w1', 'opacity:.4'));
    o += Pa('M52 20h8v19l-4-3-4 3z', 'fr');
    [['Book', 'fa', 40], ['Course', 'fb', 26], ['Video', 'fc', 12]].forEach(function (r, i) {
      var y = 22 + i * 22;
      o += R(132, y - 9, 102, 18, 6, 'p') + Ci(143, y, 4, r[1]) + T(152, y + 2.8, r[0], 'ink tx', 7.2) + R(182, y - 2, 44, 4, 2, 'fz') + R(182, y - 2, r[2], 4, 2, r[1] + ' rt', S(6, i, .6));
    });
    return o;
  });

  /* ── Reference Guide ── */
  P.add('#/reference', 'notes', function () {
    var o = R(22, 6, 170, 80, 10, 'p') + R(27, 15, 160, 14, 5, 'fa', S(8, 0, 0) + ';opacity:.2').replace('class="pv-fa"', 'class="pv-fa pv-hl"');
    [['c', '3 × 10⁸ m/s', 'fa'], ['g', '9.8 m/s²', 'fb'], ['h', '6.63 × 10⁻³⁴ J·s', 'fc'], ['Na⁺', 'Sodium ion', 'fy']].forEach(function (r, i) {
      var y = 22 + i * 14;
      o += R(32, y - 6.5, 24, 13, 5, r[2]) + T(44, y + 2.4, r[0], 'fk sf', 8, '', 'middle') + T(64, y + 2.6, r[1], 'ink tx', 7.6);
    });
    [['Const', 'fa'], ['Ions', 'fb'], ['Units', 'fc']].forEach(function (t, i) { o += (i === 0 ? G('pls', S(2.8, 0, 0), R(194, 20 + i * 21, 34, 16, 6, t[1])) : R(194, 20 + i * 21, 34, 16, 6, t[1], 'opacity:.55')) + T(211, 30.8 + i * 21, t[0], 'fk tx', 6.8, '', 'middle'); });
    return o;
  });

  /* ── Backup & Restore ── */
  P.add('backup', 'data', function () {
    var o = Pa('M34 30v34c0 6 10 9 22 9s22-3 22-9V30', 'p2') + Pa('M34 30a22 8 0 1 0 44 0 22 8 0 1 0-44 0z', 'fb') + Pa('M34 44c0 6 10 9 22 9s22-3 22-9M34 58c0 6 10 9 22 9s22-3 22-9', 'sw w1', 'opacity:.4');
    o += Ci(70, 62, 1.8, 'fg') + Ci(70, 48, 1.8, 'fy');
    o += Ln(84, 46, 168, 46, 'sm w1 ds');
    [0, 1, 2].forEach(function (i) { o += G('pkt', S(3, i, 1) + ';--x:78px', R(84, 42, 8, 8, 2.4, i === 1 ? 'fc' : 'fy')); });
    o += G('fl', S(4, 0, 0), Pa('M172 64a11 11 0 0 1 0-22 15 15 0 0 1 28-5 12 12 0 0 1 3 27z', 'fa') + G('pls', S(2.4, 0, 0), Pa('M187 58V45m-5 5 5-5 5 5', 'sw w2')));
    o += G('pop', S(6, 0, 0), Ci(226, 28, 10, 'fg') + Pa('M221 28.4l3.6 3.6 6-6.6', 'sw w2'));
    o += R(34, 80, 170, 4, 2, 'fz') + R(34, 80, 170, 4, 2, 'fc rt', S(6, 0, 0));
    return o;
  });
})();
