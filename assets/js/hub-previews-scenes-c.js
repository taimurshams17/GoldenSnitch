/* Student Hub previews · scenes C — Academic Calculators & Labs (19 tools). Needs hub-previews-v185.js. */
(function () {
  'use strict';
  var P = window.CL_HUBPREV; if (!P) return;
  var K = P.k, R = K.R, Ci = K.Ci, Ln = K.Ln, Pa = K.Pa, T = K.T, G = K.G, S = K.S, ph = K.phase;
  function RG(cx, cy, r, c, s) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" pathLength="100"' + K.cl(c) + K.st(s) + '/>'; }
  var VB = 'transform-box:view-box;';
  function rotAbout(x, y) { return VB + 'transform-origin:' + x + 'px ' + y + 'px'; }

  /* ── Academic Labs: projectile + atom ── */
  P.add('academic', ['#f59e0b', '#38bdf8', '#a78bfa'], function () {
    var o = Ln(18, 74, 124, 74, 'sm w1') + Pa('M26 74Q72 6 118 74', 'sw w1 ds', 'opacity:.45');
    o += G('px', S(4, 0, 0) + ';--x:92px', G('py', S(4, 0, 0) + ';--y:-34px', Ci(26, 74, 4.6, 'fy') + Ci(26, 74, 8, 'fy', 'opacity:.2')));
    o += Ci(118, 74, 2.6, 'fm') + T(72, 88, 'projectile', 'dim tx', 6.2, '', 'middle');
    function orb(rot, c) { return G('', 'transform:rotate(' + rot + 'deg)', Pa('M164 44a26 9 0 1 0 52 0 26 9 0 1 0-52 0z', 'sb w1', 'opacity:.7') + Ci(164, 44, 2.7, c)); }
    o += G('rot', '--d:14s', orb(0, 'fy') + orb(60, 'fc') + orb(120, 'fw')) + G('pls', S(2.6, 0, 0), Ci(190, 44, 5.4, 'fa')) + Ci(190, 44, 10, 'fa', 'opacity:.18');
    o += T(190, 88, 'atom', 'dim tx', 6.2, '', 'middle');
    return o;
  });

  /* ── Unit Converter ── */
  P.add('tools', ['#2dd4bf', '#38bdf8', '#fbbf24'], function () {
    var o = R(36, 8, 188, 26, 9, 'p') + R(36, 58, 188, 26, 9, 'p2');
    var d = [['5', 'km', '5000', 'm'], ['2', 'kg', '2000', 'g'], ['1.5', 'h', '90', 'min']];
    o += ph(3, 6, d.map(function (x) {
      return T(50, 27, x[0], 'ink mono', 14) + R(176, 15, 36, 13, 6.5, 'fb') + T(194, 24.6, x[1], 'fk tx', 7.6, '', 'middle') +
        T(50, 77, x[2], 'fy mono', 14) + R(176, 65, 36, 13, 6.5, 'fa') + T(194, 74.6, x[3], 'fk tx', 7.6, '', 'middle');
    }));
    o += Ci(130, 46, 10, 'fa') + G('trn', S(6, 0, 0) + ';--r:180deg', Pa('M126 42v8m-3-3 3 3 3-3M134 50v-8m-3 3 3-3 3 3', 'sw w2'));
    [0, 1, 2, 3, 4, 5, 6].forEach(function (i) { o += Ln(44 + i * 8, 40 + (i % 2 ? 0 : 2), 44 + i * 8, 44, 'sm w1'); });
    return o;
  });

  /* ── Scientific Calculator ── */
  P.add('calculator', ['#fb923c', '#818cf8', '#38bdf8'], function () {
    var o = R(86, 4, 88, 84, 11, 'p2') + R(92, 9, 76, 19, 5, 'fk');
    o += ph(3, 6, ['√144 = 12', 'sin 30° = .5', 'ln e² = 2'].map(function (t) { return T(163, 22.4, t, 'fg mono', 7.6, '', 'end'); }));
    var L = [['7', '8', '9', '÷'], ['4', '5', '6', '×'], ['1', '2', '3', '−'], ['0', '.', 'π', '=']], r, c;
    for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) {
      var x = 93 + c * 19, y = 33 + r * 13.6, cls = (r === 3 && c === 3) ? 'fa' : (c === 3 ? 'fb' : 'fz');
      o += R(x, y, 16, 10.5, 3.2, cls) + T(x + 8, y + 7.6, L[r][c], (cls === 'fz' ? 'ink' : 'fk') + ' tx', 6.8, '', 'middle');
    }
    [[0, 1], [1, 2], [2, 0], [3, 3], [0, 3]].forEach(function (k, i) { o += G('pls', S(2.4, i, .5), R(93 + k[1] * 19, 33 + k[0] * 13.6, 16, 10.5, 3.2, 'fw', 'opacity:.55')); });
    return o;
  });

  /* ── Geometry Board ── */
  P.add('geometry', ['#38bdf8', '#fbbf24', '#34d399'], function () {
    var o = Pa('M30 74V22L108 74z', 'sa w2 dr', S(7, 0, 0)) + Pa('M30 64h10v10', 'sw w1') + Pa('M90 74A18 18 0 0 1 93.6 63.2', 'sy w2 dr', S(7, 1, .4)) + T(79, 70, '36°', 'fy tx', 7.4);
    o += Ln(30, 80, 108, 80, 'sm w1') + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return Ln(30 + i * 11.1, 78, 30 + i * 11.1, 82, 'sm w1'); }).join('') + T(69, 90, '8.6 cm', 'dim tx', 6.2, '', 'middle');
    o += Ci(180, 44, 28, 'sb w2', 'opacity:.8') + Ci(180, 44, 28, 'fb', 'opacity:.08') + G('rot', '--d:7s;' + rotAbout(180, 44), Ln(180, 44, 208, 44, 'sy w2') + Ci(208, 44, 3.4, 'fy')) + Ci(180, 44, 2.6, 'fw');
    o += T(180, 62, 'r = 4 cm', 'mut tx', 6.6, '', 'middle');
    return o;
  });

  /* ── Molar Mass Calculator ── */
  P.add('molar', ['#34d399', '#38bdf8', '#f472b6'], function () {
    var tiles = [['H₂', '2.016', 'fa'], ['S', '32.06', 'fb'], ['O₄', '64.00', 'fc']], o = '';
    tiles.forEach(function (t, i) {
      var x = 28 + i * 56;
      o += G('pop', S(6, i, 2), R(x, 12, 48, 36, 9, t[2]) + T(x + 24, 33, t[0], 'fk tx', 15, '', 'middle') + T(x + 24, 43, t[1], 'fk tx', 6.2, 'opacity:.75', 'middle'));
      if (i < 2) o += T(x + 52, 33, '+', 'mut tx', 10, '', 'middle');
    });
    o += R(28, 56, 160, 28, 9, 'p2') + T(40, 74, 'H₂SO₄', 'ink sf', 12) + ph(3, 6, ['2.02', '34.07', '98.08'].map(function (v) { return T(160, 75, v, 'fy mono', 12, '', 'end'); })) + T(164, 74, 'g/mol', 'dim tx', 6.4);
    o += Pa('M217 14h14M219 14v13l-9 17a3 3 0 0 0 2.6 4.4h22.8a3 3 0 0 0 2.6-4.4l-9-17V14', 'sw w2') + Pa('M212.4 42h27.4l3 5.4a2 2 0 0 1-1.8 3H211a2 2 0 0 1-1.8-3z', 'fc', 'opacity:.75');
    o += G('pls', S(2.2, 0, 0), Ci(220, 46, 1.8, 'fw')) + G('pls', S(2.2, 1, .7), Ci(228, 44, 1.4, 'fw')) + G('pls', S(2.2, 2, .4), Ci(224, 40, 1.2, 'fw'));
    return o;
  });

  /* ── Vector Calculator ── */
  P.add('vector', ['#38bdf8', '#fb923c', '#4ade80'], function () {
    var o = Ln(36, 74, 142, 74, 'sm w1') + Ln(50, 86, 50, 10, 'sm w1');
    o += Ln(102, 60, 128, 26, 'sw w1 ds', 'opacity:.5') + Ln(76, 40, 128, 26, 'sw w1 ds', 'opacity:.5');
    o += Ln(50, 74, 102, 60, 'sa w3 dr', S(7, 0, 0)) + G('pop', S(7, 0, 0), Pa('M102 60L96.1 65.2 94.3 58.4z', 'fa'));
    o += Ln(50, 74, 76, 40, 'sb w3 dr', S(7, 1, .5)) + G('pop', S(7, 1, .5), Pa('M76 40L74.5 47.7 69 43.4z', 'fb'));
    o += Ln(50, 74, 128, 26, 'sc w3 dr', S(7, 2, .6)) + G('pop', S(7, 2, .6), Pa('M128 26L123.8 32.7 120.2 26.7z', 'fc') + Ci(128, 26, 7, 'fc', 'opacity:.2'));
    o += T(78, 72, 'a', 'fa sf', 9) + T(58, 48, 'b', 'fb sf', 9) + T(96, 38, 'R', 'fc sf', 9);
    o += R(156, 12, 82, 66, 10, 'p') + T(197, 30, 'R = a + b', 'ink sf', 10, '', 'middle') + T(197, 47, '|R| = 9.2', 'fc mono', 8.4, '', 'middle') + T(197, 61, 'θ = 31°', 'mut tx', 7.6, '', 'middle') + G('pls', S(2.6, 0, 0), R(166, 68, 62, 3, 1.5, 'fc'));
    return o;
  });

  /* ── Matrix Calculator ── */
  P.add('matrix', ['#818cf8', '#38bdf8', '#f472b6'], function () {
    var o = Pa('M64 12H54V80H64', 'sw w2') + Pa('M134 12H144V80H134', 'sw w2'), v = [[2, 1, 0], [3, 4, 1], [0, 5, 6]], r, c;
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
      var x = 68 + c * 22, y = 14 + r * 22;
      o += R(x, y, 20, 18, 5, r === c ? 'fa' : 'fz', r === c ? 'opacity:.3' : '') + T(x + 10, y + 12.4, v[r][c], 'ink mono', 10, '', 'middle');
    }
    [0, 1, 2].forEach(function (i) { o += G('pls', S(3.6, i, .6), R(68 + i * 22, 14 + i * 22, 20, 18, 5, 'sw w1.5'.replace('w1.5', 'w2'))); });
    o += ph(2, 6, [T(196, 38, 'det A', 'mut sf', 11, '', 'middle') + T(196, 64, '= 48', 'fy mono', 17, '', 'middle'), T(196, 38, 'A × B', 'mut sf', 11, '', 'middle') + T(196, 64, '→ C', 'fb mono', 17, '', 'middle')]);
    return o;
  });

  /* ── Statistics Calculator ── */
  P.add('stats', ['#38bdf8', '#f472b6', '#fbbf24'], function () {
    var h = [8, 16, 28, 40, 46, 34, 22, 10], o = Ln(28, 76, 190, 76, 'sm w1');
    h.forEach(function (v, i) { o += R(32 + i * 19, 76 - v, 15, v, 3, 'fa up', S(7, i, .25) + ';opacity:.85'); });
    o += Pa('M32 75C62 75 76 28 111 28S160 75 190 75', 'sb w2 dr', S(7, 2, .3)) + Ln(111, 20, 111, 78, 'sy w1 ds') + T(111, 14, 'x̄', 'fy sf', 9, '', 'middle') + Ln(84, 84, 138, 84, 'sw w1.5'.replace('w1.5', 'w1')) + T(111, 91, 'σ', 'mut sf', 7, '', 'middle');
    [['Mean', '12.4'], ['Median', '11'], ['SD', '3.2']].forEach(function (c, i) {
      var y = 10 + i * 25;
      o += G('pop', S(7, i, .6), R(202, y, 40, 21, 7, 'p') + T(222, y + 8.6, c[0], 'dim tx', 5.8, '', 'middle') + T(222, y + 17.4, c[1], 'ink mono', 8.4, '', 'middle'));
    });
    return o;
  });

  /* ── Quadratic Solver ── */
  P.add('quad', ['#a78bfa', '#38bdf8', '#34d399'], function () {
    var o = Ln(28, 62, 176, 62, 'sm w1') + Ln(130, 8, 130, 88, 'sm w1');
    o += Pa('M84 8Q130 152 176 8', 'sa w2 dr', S(7, 0, 0));
    o += G('pop', S(7, 1, .8), Ci(107, 62, 3.8, 'fy') + Ci(107, 62, 8, 'fy', 'opacity:.2') + T(107, 54, 'x₁', 'fy sf', 8, '', 'middle'));
    o += G('pop', S(7, 1, 1.1), Ci(153, 62, 3.8, 'fy') + Ci(153, 62, 8, 'fy', 'opacity:.2') + T(153, 54, 'x₂', 'fy sf', 8, '', 'middle'));
    o += G('pop', S(7, 1, 1.5), Ci(130, 80, 3.2, 'fc') + T(144, 85, 'vertex', 'dim tx', 6));
    o += T(212, 44, 'ax² + bx + c = 0', 'ink sf', 7.2, '', 'middle') + R(192, 52, 40, 13, 6.5, 'p') + T(212, 61.2, 'D > 0', 'fc mono', 7.2, '', 'middle') + T(212, 76, 'x = (−b ± √D)/2a', 'mut sf', 6, '', 'middle');
    return o;
  });

  /* ── Number Base Converter ── */
  P.add('base', ['#22d3ee', '#818cf8', '#fbbf24'], function () {
    var sets = [['1011', '11', 'B'], ['1100', '12', 'C'], ['0111', '7', '7']], o = '';
    o += T(28, 24, 'BIN', 'mut tx', 7) + T(28, 49, 'DEC', 'mut tx', 7) + T(28, 74, 'HEX', 'mut tx', 7);
    o += ph(3, 6, sets.map(function (s) {
      var b = '';
      for (var i = 0; i < 4; i++) b += R(58 + i * 20, 12, 16, 18, 5, s[0].charAt(i) === '1' ? 'fa' : 'fz') + T(66 + i * 20, 24.6, s[0].charAt(i), (s[0].charAt(i) === '1' ? 'fk' : 'mut') + ' mono', 10, '', 'middle');
      return b + R(58, 38, 76, 20, 6, 'p') + T(96, 52.6, s[1], 'ink mono', 12, '', 'middle') + R(58, 63, 76, 20, 6, 'p') + T(96, 77.6, s[2], 'fy mono', 12, '', 'middle');
    }));
    o += R(170, 24, 66, 44, 11, 'p2') + T(203, 41, 'Base', 'mut tx', 7, '', 'middle') + G('pls', S(2.6, 0, 0), T(203, 59, '2 ⇄ 16', 'fy mono', 11.5, '', 'middle'));
    return o;
  });

  /* ── Percentage & Ratio ── */
  P.add('percent', ['#f472b6', '#fb923c', '#38bdf8'], function () {
    var o = T(62, 50, '%', 'fa sf', 60, 'opacity:.08', 'middle') + RG(62, 46, 26, 'sm w4') + RG(62, 46, 26, 'sa w4 ring', '--d:6s;--o:35') + T(62, 51, '65%', 'ink tx', 15, '', 'middle');
    o += T(116, 16, 'Ratio', 'dim tx', 6.6) + T(236, 16, '3 : 2', 'ink mono', 7.8, '', 'end') + R(116, 22, 120, 12, 6, 'fc') + R(116, 22, 72, 12, 6, 'fb rt', S(6, 0, 0)) + R(184, 22, 4, 12, 0, 'fk', 'opacity:.35');
    o += R(116, 44, 56, 24, 9, 'p') + Pa('M126 61V51m-4 4 4-4 4 4', 'sg w2') + T(150, 59, '+12%', 'fg tx', 8.4) + R(178, 44, 58, 24, 9, 'p') + T(207, 53, '30% of 80', 'mut tx', 6.2, '', 'middle') + G('pls', S(2.6, 0, 0), T(207, 63.4, '= 24', 'fy mono', 9, '', 'middle'));
    o += Ln(116, 78, 236, 78, 'sm w1 ds');
    return o;
  });

  /* ── Equation Balancer ── */
  P.add('balancer', ['#34d399', '#f472b6', '#fbbf24'], function () {
    var o = ph(2, 6, [
      T(130, 28, 'H₂ + O₂ → H₂O', 'ink sf', 15, '', 'middle') + R(98, 36, 64, 13, 6.5, 'fr', 'opacity:.25') + T(130, 45, 'O: 2 ≠ 1', 'fr tx', 7.6, '', 'middle'),
      T(130, 28, '2H₂ + O₂ → 2H₂O', 'ink sf', 15, '', 'middle') + R(98, 36, 64, 13, 6.5, 'fg', 'opacity:.25') + T(130, 45, 'balanced ✓', 'fg tx', 7.6, '', 'middle')
    ]);
    o += Pa('M123 88L130 70L137 88z', 'fm') + G('bal', S(6, 0, 0) + ';' + rotAbout(130, 70), R(68, 68, 124, 4, 2, 'fw') + Pa('M68 72l-9 13h26z', 'fa', 'opacity:.85') + Pa('M192 72l-9 13h26z', 'fb', 'opacity:.85'));
    return o;
  });

  /* ── Periodic Table Explorer ── */
  P.add('elements', ['#38bdf8', '#a78bfa', '#fb923c'], function () {
    var o = '', pw = 12.6, ph_ = 10.4, x0 = 16, y0 = 6, cw = 11.4, ch = 9.2;
    function cls(p, c) { return p === 1 && c === 1 ? 'fg' : c === 1 ? 'fo' : c === 2 ? 'fy' : c <= 12 ? 'fb' : c <= 16 ? 'fg' : c === 17 ? 'fc' : 'fr'; }
    function cx(c) { return x0 + (c - 1) * pw; } function cy(p) { return y0 + (p - 1) * ph_; }
    for (var p = 1; p <= 7; p++) for (var c = 1; c <= 18; c++) {
      if (p === 1 && c > 1 && c < 18) continue;
      if ((p === 2 || p === 3) && c > 2 && c < 13) continue;
      o += R(cx(c), cy(p), cw, ch, 1.8, cls(p, c), 'opacity:.72');
    }
    var sel = [[4, 8, 'Fe', 'Iron', '26 · 55.85'], [3, 1, 'Na', 'Sodium', '11 · 22.99'], [6, 11, 'Au', 'Gold', '79 · 196.97']];
    o += ph(3, 7.5, sel.map(function (s) {
      return R(cx(s[1]) - 1.5, cy(s[0]) - 1.5, cw + 3, ch + 3, 2.6, 'sw w2') + R(60, 9, 88, 24, 8, 'pd') + T(70, 27, s[2], 'ink tx', 14) + T(96, 19.6, s[3], 'mut tx', 7) + T(96, 29, s[4], 'fy tx', 6.4);
    }));
    return o;
  });

  /* ── Solution Calculator ── */
  P.add('solution', ['#f472b6', '#4ade80', '#38bdf8'], function () {
    var cols = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#a3e635', '#4ade80', '#34d399', '#2dd4bf', '#22d3ee', '#38bdf8', '#60a5fa', '#818cf8', '#a78bfa', '#c084fc'];
    var o = ph(3, 6, ['fr', 'fg', 'fb'].map(function (c) { return Pa('M37 44H83V69a7 7 0 0 1-7 7H44a7 7 0 0 1-7-7z', c, 'opacity:.72'); }));
    o += Pa('M34 12v58a9 9 0 0 0 9 9h34a9 9 0 0 0 9-9V12', 'sw w2') + Ln(30, 12, 90, 12, 'sw w2');
    o += G('drp', S(2.4, 0, 0), Pa('M60 28c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10z', 'fw')) + G('pls', S(2.4, 0, 0), R(48, 43, 24, 2.4, 1.2, 'fw', 'opacity:.5'));
    cols.forEach(function (c, i) { o += R(112 + i * 9, 36, 8.4, 12, 2, '', 'fill:' + c); });
    o += G('ph', S(6, 0, 0) + ';--x:56px', Pa('M116 51l-4.5 7h9z', 'fw'));
    o += ph(3, 6, ['pH 2', 'pH 7', 'pH 12'].map(function (t) { return T(174, 27, t, 'ink mono', 11.5, '', 'middle'); })) + T(174, 74, '0.1 M', 'dim tx', 7, '', 'middle');
    return o;
  });

  /* ── Circuit Lab ── */
  P.add('circuit', ['#fbbf24', '#38bdf8', '#f87171'], function () {
    var wire = 'M50 52V70H210V56M210 36V22H126M84 22H50V38';
    var o = Pa(wire, 'sm w2', 'stroke:rgba(255,255,255,.28)') + Pa('M84 22h6l3-7 6 14 6-14 6 14 6-14 3 7h6', 'sy w2') + Pa(wire, 'sy w3 mch');
    o += Ln(42, 38, 58, 38, 'sw w2') + Ln(46, 45, 54, 45, 'sw w4') + Ln(42, 52, 58, 52, 'sw w2', 'opacity:0');
    o += Ci(210, 46, 17, 'fy', 'opacity:.12') + G('glow', S(2.4, 0, 0), Ci(210, 46, 13, 'fy')) + Ci(210, 46, 9, 'pd') + Pa('M205 50l3-6 2 4 2-4 3 6', 'sy w1');
    o += T(105, 11, '12 Ω', 'mut tx', 6.6, '', 'middle') + T(30, 44, '9 V', 'mut tx', 7, '', 'middle') + T(130, 86, 'I = 0.75 A', 'fy mono', 7.4, '', 'middle');
    return o;
  });

  /* ── Complex Number Calculator ── */
  P.add('complex', ['#a78bfa', '#fbbf24', '#38bdf8'], function () {
    var o = Ln(40, 50, 190, 50, 'sm w1') + Ln(110, 86, 110, 8, 'sm w1') + T(194, 53, 'Re', 'dim tx', 6.6) + T(114, 12, 'Im', 'dim tx', 6.6);
    o += Pa('M138 50A28 28 0 0 0 110 22', 'sy w1 ds', 'opacity:.7');
    o += G('trn', S(8, 0, 0) + ';--r:-90deg;' + rotAbout(110, 50), Ln(146, 26, 146, 50, 'sw w1 ds', 'opacity:.4') + Ln(110, 26, 146, 26, 'sw w1 ds', 'opacity:.4') + Ln(110, 50, 146, 26, 'sa w3') + Pa('M146 26L137.6 28.4 141.6 34z', 'fa') + Ci(146, 26, 3.6, 'fa') + Ci(146, 26, 8, 'fa', 'opacity:.2'));
    o += R(176, 14, 64, 20, 8, 'p') + T(208, 27.6, 'z = 3 + 2i', 'ink sf', 8.4, '', 'middle') + R(176, 40, 64, 20, 8, 'p') + G('pls', S(2.6, 0, 0), T(208, 53.6, '× i → 90°', 'fy tx', 7.6, '', 'middle')) + T(208, 76, '|z| = √13', 'mut sf', 7.6, '', 'middle');
    return o;
  });

  /* ── Counting Calculator: permutations + Pascal ── */
  P.add('counting', ['#f59e0b', '#38bdf8', '#a78bfa'], function () {
    var t = [['A', 'fa', 'cya'], ['B', 'fb', 'cyb'], ['C', 'fc', 'cyc']], o = '';
    t.forEach(function (x, i) { o += G(x[2], S(8, 0, 0), R(30 + i * 36, 18, 30, 30, 8, x[1]) + T(45 + i * 36, 39, x[0], 'fk tx', 16, '', 'middle')); });
    o += Pa('M32 56h102', 'sm w1 ds') + T(82, 69, 'ABC → BCA → CAB', 'mut tx', 7, '', 'middle') + T(82, 83, 'ⁿPᵣ = 6 ways', 'fy mono', 8, '', 'middle');
    [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]].forEach(function (row, r) {
      var s = '', n = row.length;
      row.forEach(function (v, i) { s += T(196 + (i - (n - 1) / 2) * 13.5, 20 + r * 13, v, 'ink mono', 7.6, '', 'middle'); });
      o += G('pop', S(8, r, .7), s);
    });
    o += T(196, 88, 'ⁿCᵣ', 'fy sf', 9, '', 'middle');
    return o;
  });

  /* ── Sequences & Series ── */
  P.add('series', ['#34d399', '#38bdf8', '#a78bfa'], function () {
    var tv = ['2', '4', '8', '16'], cum = [2, 6, 14, 30], col = ['fa', 'fb', 'fc', 'fy'], o = '';
    tv.forEach(function (v, i) {
      var x = 26 + i * 42, h = cum[i] / 30 * 34;
      o += G('pop', S(7, i, 1.75), R(x, 9, 34, 19, 7, 'p') + T(x + 17, 22.4, v, col[i] + ' mono', 10.5, '', 'middle'));
      if (i < 3) o += T(x + 38, 22, '+', 'dim tx', 9, '', 'middle');
      o += R(x + 3, 82 - h, 28, h, 4, col[i] + ' up', S(7, i, 1.75) + ';opacity:.85');
    });
    o += T(196, 22, '…', 'dim tx', 11, '', 'middle');
    o += R(198, 34, 40, 46, 11, 'p2') + T(218, 52, 'Σ', 'fy sf', 17, '', 'middle') + ph(4, 7, cum.map(function (v) { return T(218, 70, '= ' + v, 'ink mono', 9, '', 'middle'); }));
    return o;
  });

  /* ── Formula Solver ── */
  P.add('#/solver', ['#fb923c', '#38bdf8', '#a78bfa'], function () {
    var o = '', inp = [['u = 5', 'fa'], ['a = 2', 'fb'], ['t = 3', 'fc']];
    inp.forEach(function (c, i) { var y = 11 + i * 25; o += G('pop', S(7, i, .5), R(22, y, 60, 19, 7, 'p') + R(22, y, 3.4, 19, 1.7, c[1]) + T(34, y + 12.8, c[0], 'ink mono', 8.6)); });
    o += G('pls', S(2.4, 0, 0), Pa('M90 46h16m-5-5 5 5-5 5', 'sa w2'));
    o += R(114, 7, 126, 78, 11, 'p2') + G('pop', S(7, 1, 1.6), T(126, 27, 'v = u + at', 'mut sf', 10.5)) + G('pop', S(7, 1, 2.8), T(126, 44, '= 5 + 2 × 3', 'mut sf', 10.5));
    o += G('pop', S(7, 1, 4), R(122, 54, 110, 24, 8, 'fa', 'opacity:.22') + R(122, 54, 110, 24, 8, 'sa w1') + T(132, 70, '= 11 m/s', 'fy mono', 11.5));
    return o;
  });
})();
