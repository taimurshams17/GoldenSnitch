/* Golden Snitch v125 — one "প্রক্ষেপণ গতি" simulation with four explorable modes.
   1 প্রক্ষেপণ গতি (মূল ধারণা)   2 পড়ন্ত ও নিক্ষিপ্ত বস্তুর তুলনা
   3 পাল্লা ও সর্বোচ্চ উচ্চতা     4 নিক্ষেপ কোণ ও গতিপথ
   Replaces CL_SIMS.projectile (the old one is kept as CL_SIMS.projectileLegacy). */
(function () {
  'use strict';
  var S = window.CL_SIMS || (window.CL_SIMS = {});
  if (S.projectile && !S.projectileLegacy) S.projectileLegacy = S.projectile;

  var RAD = Math.PI / 180, CW = 680, CH = 340, TAU = Math.PI * 2;
  var BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  var COL = { gold: '#F5DB9C', amber: '#fbbf24', violet: '#c084fc', cyan: '#67e8f9', rose: '#fb7185', green: '#86efac' };
  var ANG_COL = ['#fbbf24', '#67e8f9', '#c084fc'];

  var MODES = [
    { k: 'main', n: 'প্রক্ষেপণ গতি', h: 'মূল ধারণা · vₓ ধ্রুব',
      svg: '<svg viewBox="0 0 32 32"><path d="M3 27Q16-9 29 27" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><circle cx="16" cy="9" r="3.2" fill="currentColor"/><path d="M19 9h8M16 12.5v8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' },
    { k: 'compare', n: 'পড়ন্ত ও নিক্ষিপ্ত বস্তুর তুলনা', h: 'একই সময়ে ভূমিতে',
      svg: '<svg viewBox="0 0 32 32"><circle cx="9" cy="9" r="3.2" fill="currentColor"/><circle cx="20" cy="9" r="3.2" fill="currentColor" opacity=".6"/><path d="M9 14v12" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3"/><path d="M20 12Q25 14 28 26" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3"/></svg>' },
    { k: 'range', n: 'প্রক্ষেপণের পাল্লা ও সর্বোচ্চ উচ্চতা', h: 'R ও H নির্ণয়',
      svg: '<svg viewBox="0 0 32 32"><path d="M3 25Q16-5 29 25" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 10v15" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M3 28.5h26M3 26.5v4M29 26.5v4" stroke="currentColor" stroke-width="1.8"/></svg>' },
    { k: 'angle', n: 'নিক্ষেপ কোণ ও গতিপথ', h: '৪৫° → সর্বোচ্চ পাল্লা',
      svg: '<svg viewBox="0 0 32 32"><path d="M3 26Q10 3 29 26" fill="none" stroke="currentColor" stroke-width="2" opacity=".55"/><path d="M3 26Q14-4 29 26" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 26Q20 15 29 26" fill="none" stroke="currentColor" stroke-width="2" opacity=".55"/></svg>' }
  ];

  /* ---------- small helpers ---------- */
  function f1(n, d) { return isFinite(n) ? (+n).toFixed(d == null ? 2 : d) : '–'; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function nice(v) {
    if (!(v > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), n = v / p;
    return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- physics ---------- */
  function launch(scen, u, angDeg, h, g) {
    var a = angDeg * RAD, ux, uy, y0;
    if (scen === 'horizontal') { ux = u; uy = 0; y0 = h; }
    else if (scen === 'upward') { ux = u * Math.cos(a); uy = u * Math.sin(a); y0 = h; }
    else if (scen === 'downward') { ux = u * Math.cos(a); uy = -u * Math.sin(a); y0 = h; }
    else { ux = u * Math.cos(a); uy = u * Math.sin(a); y0 = 0; }
    var T = (uy + Math.sqrt(uy * uy + 2 * g * y0)) / g;
    var rise = uy > 0 ? uy * uy / (2 * g) : 0;
    var vyEnd = uy - g * T;
    return { ux: ux, uy: uy, y0: y0, g: g, T: T, R: ux * T, rise: rise, Hm: y0 + rise, tp: uy > 0 ? uy / g : 0,
      vyEnd: vyEnd, vEnd: Math.sqrt(ux * ux + vyEnd * vyEnd), u: u };
  }
  function posAt(c, t) {
    t = clamp(t, 0, c.T);
    return { x: c.ux * t, y: Math.max(0, c.y0 + c.uy * t - 0.5 * c.g * t * t) };
  }

  /* ---------- canvas drawing helpers ---------- */
  function view(xmax, ymax) {
    var l = 46, r = 20, t = 30, b = 44, pw = CW - l - r, ph = CH - t - b;
    var s = Math.min(pw / xmax, ph / ymax);
    return { l: l, gy: CH - b, s: s, xmax: xmax, ymax: ymax,
      X: function (x) { return l + x * s; }, Y: function (y) { return CH - b - y * s; } };
  }
  function paintBase(x, vw, noX) {
    var g = x.createLinearGradient(0, 0, 0, CH);
    g.addColorStop(0, '#0b1230'); g.addColorStop(1, '#151a3b');
    x.clearRect(0, 0, CW, CH); x.fillStyle = g; x.fillRect(0, 0, CW, CH);
    var sx = nice(vw.xmax / 6), sy = nice(vw.ymax / 4), i, v;
    x.lineWidth = 1; x.font = '10.5px Manrope,Inter,sans-serif';
    x.strokeStyle = 'rgba(160,180,255,.08)'; x.fillStyle = 'rgba(225,230,255,.55)';
    if (!noX) {
      x.textAlign = 'center';
      for (i = 0; (v = i * sx) <= vw.xmax * 1.02 && vw.X(v) < CW - 8; i++) {
        x.beginPath(); x.moveTo(vw.X(v), 14); x.lineTo(vw.X(v), vw.gy); x.stroke();
        x.fillText(String(+v.toFixed(2)), vw.X(v), vw.gy + 13);
      }
    }
    x.textAlign = 'right';
    for (i = 0; (v = i * sy) <= vw.ymax * 1.05 && vw.Y(v) > 14; i++) {
      x.beginPath(); x.moveTo(vw.l, vw.Y(v)); x.lineTo(CW - 8, vw.Y(v)); x.stroke();
      x.fillText(String(+v.toFixed(2)), vw.l - 6, vw.Y(v) + 3.5);
    }
    x.textAlign = 'left';
    x.fillStyle = 'rgba(245,219,156,.07)'; x.fillRect(0, vw.gy, CW, CH - vw.gy);
    x.strokeStyle = 'rgba(245,219,156,.18)'; x.lineWidth = 1;
    for (i = -CH; i < CW; i += 11) { x.beginPath(); x.moveTo(i, CH); x.lineTo(i + (CH - vw.gy), vw.gy); x.stroke(); }
    x.strokeStyle = 'rgba(245,219,156,.7)'; x.lineWidth = 1.7;
    x.beginPath(); x.moveTo(0, vw.gy); x.lineTo(CW, vw.gy); x.stroke();
    x.fillStyle = 'rgba(245,219,156,.75)'; x.font = '600 10.5px Manrope,Inter,sans-serif';
    x.fillText('y (m)', 6, 14);
    if (!noX) { x.textAlign = 'right'; x.fillText('x (m)', CW - 8, vw.gy + 13); x.textAlign = 'left'; }
  }
  function ball(x, px, py, r, c) {
    var gr = x.createRadialGradient(px, py, 0, px, py, r * 2.8);
    gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalAlpha = .4; x.fillStyle = gr; x.beginPath(); x.arc(px, py, r * 2.8, 0, TAU); x.fill(); x.globalAlpha = 1;
    x.fillStyle = c; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.2; x.stroke();
  }
  function arrow(x, x1, y1, x2, y2, c, w, label, lx, ly) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
    if (L < 4) return;
    x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w || 2;
    x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
    var a = Math.atan2(dy, dx), s = 7;
    x.beginPath(); x.moveTo(x2, y2);
    x.lineTo(x2 - s * Math.cos(a - .42), y2 - s * Math.sin(a - .42));
    x.lineTo(x2 - s * Math.cos(a + .42), y2 - s * Math.sin(a + .42));
    x.closePath(); x.fill();
    if (label) { x.font = '700 11.5px Manrope,Inter,sans-serif'; x.textAlign = 'left'; x.fillText(label, x2 + (lx == null ? 5 : lx), y2 + (ly == null ? -5 : ly)); }
  }
  function trace(x, vw, c, t0, t1, n) {
    var i, t, p;
    x.beginPath();
    for (i = 0; i <= n; i++) {
      t = t0 + (t1 - t0) * i / n; p = posAt(c, t);
      if (i) x.lineTo(vw.X(p.x), vw.Y(p.y)); else x.moveTo(vw.X(p.x), vw.Y(p.y));
    }
    x.stroke();
  }
  function tower(x, vw, h) {
    var ox = vw.X(0), oy = vw.Y(h);
    x.fillStyle = 'rgba(245,219,156,.10)'; x.strokeStyle = 'rgba(245,219,156,.45)'; x.lineWidth = 1.2;
    x.fillRect(ox - 16, oy, 16, vw.gy - oy); x.strokeRect(ox - 16, oy, 16, vw.gy - oy);
  }
  function cannon(x, vw, angDeg) {
    x.save(); x.translate(vw.X(0), vw.gy); x.rotate(-angDeg * RAD);
    x.fillStyle = '#F5DB9C'; x.fillRect(-2, -4.5, 26, 9); x.restore();
    x.fillStyle = '#b8924a'; x.beginPath(); x.arc(vw.X(0), vw.gy, 7, Math.PI, TAU); x.fill();
  }

  /* ---------- the simulation ---------- */
  S.projectile = function (root, done) {
    var DEF = { mode: 'main', scen: 'ground', u: 20, ang: 45, h: 20, g: 9.8, p: 0,
      btype: 'h', bh: 45, bu: 12, ru: 25, rang: 45, au: 20, a1: 30, a2: 45, a3: 60 };
    var st = {}, k0; for (k0 in DEF) st[k0] = DEF[k0];
    st.speed = 1; st.comp = false;

    var LBL = { u: 'প্রাথমিক বেগ u', ang: 'নিক্ষেপ কোণ θ', h: 'নিক্ষেপের উচ্চতা h', g: 'অভিকর্ষজ ত্বরণ g',
      p: 'সময় (উড্ডয়নকালের শতাংশ)', bh: 'শুরুর উচ্চতা h', ru: 'প্রাথমিক বেগ u', rang: 'নিক্ষেপ কোণ θ',
      au: 'প্রাথমিক বেগ u', a1: 'প্রথম কোণ θ₁', a2: 'দ্বিতীয় কোণ θ₂', a3: 'তৃতীয় কোণ θ₃' };
    var RNG = { u: [1, 60, 1], ang: [1, 85, 1], h: [1, 100, 1], g: [1.6, 24, 0.1], p: [0, 100, 0.5],
      bh: [5, 120, 1], bu: [1, 40, 0.5], ru: [5, 60, 1], rang: [1, 89, 1], au: [5, 60, 1],
      a1: [5, 85, 1], a2: [5, 85, 1], a3: [5, 85, 1] };
    var UNIT = { u: ' m/s', ang: '°', h: ' m', g: ' m/s²', p: ' %', bh: ' m', bu: ' m/s', ru: ' m/s', rang: '°',
      au: ' m/s', a1: '°', a2: '°', a3: '°' };
    function fmtV(k, v) { return (k === 'g' ? (+v).toFixed(1) : k === 'p' ? (+v).toFixed(0) : String(+(+v).toFixed(2))) + (UNIT[k] || ''); }

    root.innerHTML = '';
    var wrap = document.createElement('div'); wrap.className = 'pmh'; root.appendChild(wrap);

    /* mode chooser */
    var bar = document.createElement('div'); bar.className = 'pmh-modes';
    bar.innerHTML = '<div class="pmh-modes-head"><span>অন্বেষণের মোড বেছে নিন</span><b>' + BN[MODES.length] + 'টি মোড</b></div>' +
      '<div class="pmh-modes-grid" role="tablist" aria-label="প্রক্ষেপণ গতির মোড">' + MODES.map(function (m, i) {
        return '<button type="button" role="tab" class="pmh-mode" data-pmh-mode="' + m.k + '" aria-selected="false">' +
          '<span class="pmh-ico" aria-hidden="true">' + m.svg + '</span>' +
          '<span class="pmh-mt"><b>' + m.n + '</b><small>' + m.h + '</small></span>' +
          '<i class="pmh-no" aria-hidden="true">' + BN[i + 1] + '</i></button>';
      }).join('') + '</div>';
    wrap.appendChild(bar);

    /* canvas */
    var dpr = Math.max(1.5, Math.min(2, window.devicePixelRatio || 1));
    var cvs = document.createElement('canvas'); cvs.className = 'cv2 pmh-canvas';
    cvs.width = CW * dpr; cvs.height = CH * dpr; cvs.style.aspectRatio = CW + '/' + CH;
    cvs.setAttribute('role', 'img'); cvs.setAttribute('aria-label', 'প্রক্ষেপণ গতির গতিপথের চিত্র');
    var cx = cvs.getContext('2d'); cx.scale(dpr, dpr);
    wrap.appendChild(cvs);

    var M = null, dyn = [], ctlEl = null, roEl = null, roSet = null, conceptEl = null, playBtn = null, speedBtn = null, compBtn = null, taskEl = null;
    var playing = false, last = 0, firstDone = false;

    function touched() { if (!firstDone) { firstDone = true; if (done) done(); } }

    /* ---------- model per mode ---------- */
    function Tend() { return M ? M.Tend : 1; }
    function tcur() { return st.p / 100 * Tend(); }

    function model() {
      var g = st.g, m = st.mode;
      if (m === 'main') {
        var c = launch(st.scen, st.u, st.ang, st.h, g);
        var vw = view(Math.max(10, c.R * 1.1), Math.max(6, c.Hm * 1.25));
        M = { c: c, vw: vw, Tend: Math.max(c.T, 0.01) };
      } else if (m === 'compare') {
        if (st.btype === 'h') {
          var T = Math.sqrt(2 * st.bh / g), R = st.bu * T;
          M = { T: T, R: R, vw: view(Math.max(R * 1.12, st.bh * 0.4, 10), st.bh * 1.15), Tend: Math.max(T, 0.01),
            c: { ux: st.bu, uy: 0, y0: st.bh, g: g, T: T } };
        } else {
          var Td = Math.sqrt(2 * st.bh / g), Tu = 2 * st.bu / g, Hu = st.bu * st.bu / (2 * g);
          var ym = Math.max(st.bh, Hu, 1) * 1.08;
          M = { Td: Td, Tu: Tu, Hu: Hu, ym: ym, Tend: Math.max(Td, Tu, 0.01),
            vw: { l: 46, gy: CH - 44, s: (CH - 44 - 38) / ym, X: function (x) { return x; }, Y: function (y) { return CH - 44 - y * ((CH - 44 - 38) / ym); }, xmax: CW, ymax: ym } };
        }
      } else if (m === 'range') {
        var c1 = launch('ground', st.ru, st.rang, 0, g), c2 = launch('ground', st.ru, 90 - st.rang, 0, g);
        var Hmax = Math.max(c1.Hm, st.comp ? c2.Hm : 0), Rmax = Math.max(c1.R, st.comp ? c2.R : 0);
        M = { c: c1, c2: c2, Rm: st.ru * st.ru / g, vw: view(Math.max(10, Rmax * 1.12), Math.max(5, Hmax * 1.3)),
          Tend: Math.max(c1.T, st.comp ? c2.T : 0, 0.01) };
      } else {
        var cs = [st.a1, st.a2, st.a3].map(function (a) { return launch('ground', st.au, a, 0, g); });
        var mr = 0, mh = 0, mt = 0, best = 0;
        cs.forEach(function (c, i) { if (c.R > mr) { mr = c.R; best = i; } mh = Math.max(mh, c.Hm); mt = Math.max(mt, c.T); });
        M = { cs: cs, best: best, vw: view(Math.max(10, mr * 1.14), Math.max(5, mh * 1.35)), Tend: Math.max(mt, 0.01) };
      }
    }

    /* ---------- drawing ---------- */
    function drawMain(t) {
      var c = M.c, vw = M.vw, x = cx, p = posAt(c, t);
      paintBase(x, vw);
      if (c.y0 > 0) tower(x, vw, c.y0); else cannon(x, vw, st.ang);
      x.lineWidth = 1.6; x.setLineDash([5, 5]); x.strokeStyle = 'rgba(245,219,156,.35)'; trace(x, vw, c, 0, c.T, 90); x.setLineDash([]);
      var dtk = nice(c.T / 8), tk;
      x.fillStyle = 'rgba(255,255,255,.55)';
      for (tk = dtk; tk < c.T - 1e-6; tk += dtk) { var q = posAt(c, tk); x.beginPath(); x.arc(vw.X(q.x), vw.Y(q.y), 2.4, 0, TAU); x.fill(); }
      x.lineWidth = 2.8; x.strokeStyle = COL.gold; if (t > 0) trace(x, vw, c, 0, t, 70);
      var bx = vw.X(p.x), by = vw.Y(p.y);
      x.setLineDash([3, 4]); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.25)';
      x.beginPath(); x.moveTo(bx, by); x.lineTo(bx, vw.gy); x.moveTo(bx, by); x.lineTo(vw.X(0), by); x.stroke(); x.setLineDash([]);
      x.fillStyle = COL.violet; x.beginPath(); x.arc(bx, vw.gy, 4.2, 0, TAU); x.fill();
      x.fillStyle = COL.amber; x.beginPath(); x.arc(vw.X(0), by, 4.2, 0, TAU); x.fill();
      var vy = c.uy - c.g * Math.min(t, c.T), vmax = Math.max(c.u, c.vEnd, 1), kv = 58 / vmax;
      var ex = bx + c.ux * kv, ey = by - vy * kv;
      arrow(x, bx, by, ex, ey, COL.cyan, 1.8, 'v', 5, -5);
      arrow(x, bx, by, bx + c.ux * kv, by, COL.violet, 2.4, 'vₓ', 5, 14);
      arrow(x, bx, by, bx, by - vy * kv, COL.amber, 2.4, 'vᵧ', 6, vy >= 0 ? -2 : 12);
      ball(x, bx, by, 6.5, '#fff7dd');
      hud(x, vw, 't = ' + f1(Math.min(t, c.T)) + ' s   ·   x = ' + f1(p.x, 1) + ' m   ·   y = ' + f1(p.y, 1) + ' m');
    }
    function hud(x, vw, text) {
      x.font = '700 12px Manrope,Inter,sans-serif'; x.fillStyle = 'rgba(255,255,255,.9)'; x.textAlign = 'left';
      x.fillText(text, vw.l + 4, 18);
    }

    function drawCompare(t) {
      var x = cx, vw = M.vw, g = st.g;
      if (st.btype === 'h') {
        var h = st.bh, u = st.bu, T = M.T, tc = Math.min(t, T), i, tk;
        paintBase(x, vw); tower(x, vw, h);
        x.setLineDash([5, 5]); x.lineWidth = 1.5; x.strokeStyle = 'rgba(245,219,156,.35)';
        trace(x, vw, M.c, 0, T, 80);
        x.beginPath(); x.moveTo(vw.X(0), vw.Y(h)); x.lineTo(vw.X(0), vw.gy); x.stroke(); x.setLineDash([]);
        for (i = 1; i <= 8; i++) {
          tk = T * i / 8; var yy = Math.max(0, h - 0.5 * g * tk * tk), xp = u * tk;
          x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; x.setLineDash([2, 3]);
          x.beginPath(); x.moveTo(vw.X(0), vw.Y(yy)); x.lineTo(vw.X(xp), vw.Y(yy)); x.stroke(); x.setLineDash([]);
          x.fillStyle = 'rgba(251,191,36,.45)'; x.beginPath(); x.arc(vw.X(0), vw.Y(yy), 3.2, 0, TAU); x.fill();
          x.fillStyle = 'rgba(103,232,249,.5)'; x.beginPath(); x.arc(vw.X(xp), vw.Y(yy), 3.2, 0, TAU); x.fill();
        }
        var yc = Math.max(0, h - 0.5 * g * tc * tc), xc = u * tc, py = vw.Y(yc);
        x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(vw.X(0), py); x.lineTo(vw.X(xc), py); x.stroke();
        var vy = -g * tc, kv = 50 / Math.max(u, g * T, 1);
        arrow(x, vw.X(0), py, vw.X(0), py - vy * kv, COL.amber, 2.4, 'vᵧ', 6, 12);
        arrow(x, vw.X(xc), py, vw.X(xc), py - vy * kv, COL.amber, 2.4, 'vᵧ', 6, 12);
        arrow(x, vw.X(xc), py, vw.X(xc) + u * kv, py, COL.violet, 2.4, 'vₓ', 4, -6);
        ball(x, vw.X(0), py, 6.5, COL.amber); ball(x, vw.X(xc), py, 6.5, COL.cyan);
        x.font = '700 11px Manrope,Inter,sans-serif'; x.fillStyle = 'rgba(255,255,255,.85)';
        if (xc > 40) x.fillText('একই উচ্চতা', vw.X(xc / 2) - 28, py - 6);
        x.fillStyle = COL.amber; x.fillText('● পড়ন্ত বস্তু', vw.l + 4, 34); x.fillStyle = COL.cyan; x.fillText('● অনুভূমিকভাবে নিক্ষিপ্ত', vw.l + 94, 34);
        hud(x, vw, 't = ' + f1(tc) + ' s');
      } else {
        var cl = CW * 0.3, cr = CW * 0.7, h2 = st.bh, u2 = st.bu, Td = M.Td, Tu = M.Tu, tt = t;
        paintBase(x, vw, true);
        x.fillStyle = 'rgba(245,219,156,.10)'; x.strokeStyle = 'rgba(245,219,156,.45)'; x.lineWidth = 1.2;
        x.fillRect(cl - 30, vw.Y(h2), 20, vw.gy - vw.Y(h2)); x.strokeRect(cl - 30, vw.Y(h2), 20, vw.gy - vw.Y(h2));
        x.setLineDash([5, 5]); x.strokeStyle = 'rgba(245,219,156,.35)'; x.lineWidth = 1.5;
        x.beginPath(); x.moveTo(cl, vw.Y(h2)); x.lineTo(cl, vw.gy); x.moveTo(cr, vw.gy); x.lineTo(cr, vw.Y(M.Hu)); x.stroke(); x.setLineDash([]);
        var yd = tt >= Td ? 0 : h2 - 0.5 * g * tt * tt, yu = tt >= Tu ? 0 : u2 * tt - 0.5 * g * tt * tt;
        var vd = tt >= Td ? 0 : -g * tt, vu = tt >= Tu ? 0 : u2 - g * tt, kv2 = 46 / Math.max(g * Td, u2, g * Tu / 2, 1);
        x.setLineDash([2, 3]); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1;
        x.beginPath(); x.moveTo(cl, vw.Y(yd)); x.lineTo(cr, vw.Y(yu)); x.stroke(); x.setLineDash([]);
        arrow(x, cl, vw.Y(yd), cl, vw.Y(yd) - vd * kv2, COL.amber, 2.4, 'v', 6, 12);
        arrow(x, cr, vw.Y(yu), cr, vw.Y(yu) - vu * kv2, COL.cyan, 2.4, 'v', 6, vu >= 0 ? -2 : 12);
        ball(x, cl, vw.Y(yd), 7, COL.amber); ball(x, cr, vw.Y(yu), 7, COL.cyan);
        x.font = '700 11.5px Manrope,Inter,sans-serif'; x.textAlign = 'center';
        x.fillStyle = COL.amber; x.fillText('উচ্চতা থেকে পতন', cl, 20); x.fillStyle = COL.cyan; x.fillText('ভূমি থেকে উল্লম্ব নিক্ষেপ', cr, 20); x.textAlign = 'left';
        hud(x, vw, '');
        x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '700 12px Manrope,Inter,sans-serif'; x.fillText('t = ' + f1(Math.min(tt, M.Tend)) + ' s', CW - 84, 18);
      }
    }

    function drawRange(t) {
      var x = cx, vw = M.vw, c = M.c, p = posAt(c, t);
      paintBase(x, vw); cannon(x, vw, st.rang);
      if (st.comp && Math.abs(st.rang - 45) > .01) {
        var c2 = M.c2;
        x.setLineDash([4, 5]); x.lineWidth = 1.6; x.strokeStyle = 'rgba(103,232,249,.55)'; trace(x, vw, c2, 0, c2.T, 80); x.setLineDash([]);
        var q = posAt(c2, Math.min(t, c2.T)); ball(x, vw.X(q.x), vw.Y(q.y), 5, COL.cyan);
        x.fillStyle = COL.cyan; x.font = '700 11px Manrope,Inter,sans-serif'; x.fillText('(৯০° − θ) = ' + f1(90 - st.rang, 0) + '° → একই পাল্লা', vw.l + 4, 34);
      }
      x.setLineDash([5, 5]); x.lineWidth = 1.6; x.strokeStyle = 'rgba(245,219,156,.4)'; trace(x, vw, c, 0, c.T, 90); x.setLineDash([]);
      x.lineWidth = 2.8; x.strokeStyle = COL.gold; if (t > 0) trace(x, vw, c, 0, t, 70);
      var ax = vw.X(c.ux * c.tp), ay = vw.Y(c.Hm);
      x.setLineDash([3, 3]); x.strokeStyle = COL.rose; x.lineWidth = 1.4; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax, vw.gy); x.stroke(); x.setLineDash([]);
      x.fillStyle = COL.rose; x.beginPath(); x.arc(ax, ay, 3.6, 0, TAU); x.fill();
      x.font = '700 11.5px Manrope,Inter,sans-serif'; x.textAlign = 'left';
      x.fillText('H = ' + f1(c.Hm, 1) + ' m', ax + 7, (ay + vw.gy) / 2);
      x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '600 10.5px Manrope,Inter,sans-serif'; x.fillText('শীর্ষে vᵧ = 0', ax + 7, ay - 6);
      var ry = vw.gy + 31; arrow(x, vw.X(0), ry, vw.X(c.R), ry, COL.green, 1.8); arrow(x, vw.X(c.R), ry, vw.X(0), ry, COL.green, 1.8);
      x.fillStyle = COL.green; x.font = '700 11.5px Manrope,Inter,sans-serif'; x.textAlign = 'center';
      x.fillText('R = ' + f1(c.R, 1) + ' m', (vw.X(0) + vw.X(c.R)) / 2, ry - 4); x.textAlign = 'left';
      var bx = vw.X(p.x), by = vw.Y(p.y), vy = c.uy - c.g * Math.min(t, c.T), kv = 54 / Math.max(c.u, 1);
      arrow(x, bx, by, bx + c.ux * kv, by - vy * kv, COL.cyan, 1.8, '', 0, 0);
      ball(x, bx, by, 6.5, '#fff7dd');
      hud(x, vw, 't = ' + f1(Math.min(t, c.T)) + ' s   ·   θ = ' + f1(st.rang, 0) + '°');
    }

    function drawAngle(t) {
      var x = cx, vw = M.vw, i, c, p, ang = [st.a1, st.a2, st.a3];
      paintBase(x, vw);
      x.fillStyle = '#b8924a'; x.beginPath(); x.arc(vw.X(0), vw.gy, 6.5, Math.PI, TAU); x.fill();
      for (i = 0; i < 3; i++) {
        c = M.cs[i];
        x.setLineDash([5, 5]); x.lineWidth = 1.5; x.strokeStyle = ANG_COL[i]; x.globalAlpha = .45; trace(x, vw, c, 0, c.T, 90); x.globalAlpha = 1; x.setLineDash([]);
        if (t > 0) { x.lineWidth = 2.8; x.strokeStyle = ANG_COL[i]; trace(x, vw, c, 0, Math.min(t, c.T), 70); }
        var lx = vw.X(c.R), ly = vw.gy;
        x.fillStyle = ANG_COL[i]; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx - 5, ly + 9); x.lineTo(lx + 5, ly + 9); x.closePath(); x.fill();
        x.font = '700 10.5px Manrope,Inter,sans-serif'; x.textAlign = 'center';
        x.fillText((i === M.best ? '★ ' : '') + f1(c.R, 1), lx, ly + 21 + (i % 2) * 11); x.textAlign = 'left';
      }
      for (i = 0; i < 3; i++) { c = M.cs[i]; p = posAt(c, Math.min(t, c.T)); ball(x, vw.X(p.x), vw.Y(p.y), 5.8, ANG_COL[i]); }
      x.font = '700 11.5px Manrope,Inter,sans-serif';
      for (i = 0; i < 3; i++) { x.fillStyle = ANG_COL[i]; x.fillText('● θ' + '₁₂₃'.charAt(i) + ' = ' + ang[i] + '°', vw.l + 4 + i * 96, 18); }
      x.fillStyle = 'rgba(255,255,255,.9)'; x.textAlign = 'right'; x.fillText('t = ' + f1(Math.min(t, M.Tend)) + ' s', CW - 10, 18); x.textAlign = 'left';
    }

    function render() {
      if (!M) return;
      var t = tcur();
      ({ main: drawMain, compare: drawCompare, range: drawRange, angle: drawAngle })[st.mode](t);
      live(t);
    }

    /* ---------- readouts ---------- */
    function ROITEMS() {
      var m = st.mode;
      if (m === 'main') return [['T', 'উড্ডয়নকাল T', 's'], ['R', 'অনুভূমিক পাল্লা R', 'm'], ['H', 'সর্বোচ্চ উচ্চতা', 'm'], ['vx', 'vₓ (ধ্রুব)', 'm/s'], ['vy', 'এখনকার vᵧ', 'm/s'], ['v', 'এখনকার বেগ v', 'm/s']];
      if (m === 'compare') return st.btype === 'h'
        ? [['T', 'দুটির উড্ডয়নকাল', 's'], ['R', 'নিক্ষিপ্ত বস্তুর পাল্লা', 'm'], ['y', 'এখনকার উচ্চতা (দুটির)', 'm'], ['vy', 'এখনকার vᵧ (দুটির)', 'm/s'], ['vd', 'পড়ন্ত বস্তুর শেষ বেগ', 'm/s'], ['vp', 'নিক্ষিপ্ত বস্তুর শেষ বেগ', 'm/s']]
        : [['Td', 'পড়ন্ত বস্তুর সময়', 's'], ['Tu', 'নিক্ষিপ্ত বস্তুর সময় 2u/g', 's'], ['Hu', 'নিক্ষিপ্তের সর্বোচ্চ উচ্চতা', 'm'], ['yd', 'এখন পড়ন্তের উচ্চতা', 'm'], ['yu', 'এখন নিক্ষিপ্তের উচ্চতা', 'm'], ['first', 'আগে ভূমিতে পৌঁছায়', '']];
      if (m === 'range') return [['T', 'উড্ডয়নকাল T', 's'], ['H', 'সর্বোচ্চ উচ্চতা H', 'm'], ['R', 'পাল্লা R', 'm'], ['Rm', 'সর্বোচ্চ সম্ভব পাল্লা u²/g', 'm'], ['pc', 'R ÷ সর্বোচ্চ পাল্লা', '%'], ['Rc', '(৯০° − θ) কোণে পাল্লা', 'm']];
      var out = [], i; for (i = 1; i <= 3; i++) out.push(['T' + i, 'θ' + '₁₂₃'.charAt(i - 1) + ' · উড্ডয়নকাল', 's'], ['R' + i, 'θ' + '₁₂₃'.charAt(i - 1) + ' · পাল্লা', 'm'], ['H' + i, 'θ' + '₁₂₃'.charAt(i - 1) + ' · সর্বোচ্চ উচ্চতা', 'm']);
      return out;
    }
    function buildRO() {
      var items = ROITEMS(), d = document.createElement('dl'); d.className = 'ro pmh-ro'; d.setAttribute('data-pmh-dyn', '1');
      d.innerHTML = items.map(function (it) { return '<div><dt>' + it[1] + '</dt><dd><span>–</span>' + (it[2] ? ' <small>' + it[2] + '</small>' : '') + '</dd></div>'; }).join('');
      var sp = d.querySelectorAll('dd span'), idx = {}; items.forEach(function (it, i) { idx[it[0]] = i; });
      roSet = function (k, v) { var s = sp[idx[k]]; v = String(v); if (s && s.textContent !== v) s.textContent = v; };
      return d;
    }
    function live(t) {
      if (!M || !roSet) return;
      var m = st.mode, g = st.g;
      if (m === 'main') {
        var c = M.c, tt = Math.min(t, c.T), vy = c.uy - g * tt;
        roSet('T', f1(c.T)); roSet('R', f1(c.R)); roSet('H', f1(c.Hm)); roSet('vx', f1(c.ux)); roSet('vy', f1(vy)); roSet('v', f1(Math.sqrt(c.ux * c.ux + vy * vy)));
      } else if (m === 'compare') {
        if (st.btype === 'h') {
          var T = M.T, tc = Math.min(t, T);
          roSet('T', f1(T)); roSet('R', f1(M.R)); roSet('y', f1(Math.max(0, st.bh - .5 * g * tc * tc))); roSet('vy', f1(-g * tc));
          roSet('vd', f1(g * T)); roSet('vp', f1(Math.sqrt(st.bu * st.bu + g * g * T * T)));
        } else {
          var yd = t >= M.Td ? 0 : st.bh - .5 * g * t * t, yu = t >= M.Tu ? 0 : st.bu * t - .5 * g * t * t;
          roSet('Td', f1(M.Td)); roSet('Tu', f1(M.Tu)); roSet('Hu', f1(M.Hu)); roSet('yd', f1(yd)); roSet('yu', f1(yu));
          roSet('first', Math.abs(M.Td - M.Tu) < 0.005 ? 'একই সময়ে' : M.Td < M.Tu ? 'পড়ন্ত বস্তু' : 'নিক্ষিপ্ত বস্তু');
        }
      } else if (m === 'range') {
        var c1 = M.c;
        roSet('T', f1(c1.T)); roSet('H', f1(c1.Hm)); roSet('R', f1(c1.R)); roSet('Rm', f1(M.Rm)); roSet('pc', f1(c1.R / M.Rm * 100, 1)); roSet('Rc', f1(M.c2.R));
      } else {
        M.cs.forEach(function (c, i) { roSet('T' + (i + 1), f1(c.T)); roSet('R' + (i + 1), f1(c.R)); roSet('H' + (i + 1), f1(c.Hm)); });
      }
    }

    /* ---------- concept + task text ---------- */
    var SCEN = { ground: 'ভূমি থেকে ভূমিতে নিক্ষেপ', horizontal: 'উচ্চতা থেকে অনুভূমিক নিক্ষেপ', upward: 'উচ্চতা থেকে ঊর্ধ্বমুখী নিক্ষেপ', downward: 'উচ্চতা থেকে নিম্নমুখী নিক্ষেপ' };
    function taskText() {
      var m = st.mode;
      if (m === 'main') return 'পরিস্থিতি বেছে নিয়ে বেগ, কোণ ও উচ্চতা বদলান। ▶ চাপলে দেখবেন অনুভূমিক বেগ vₓ সবসময় ধ্রুব থাকে, আর উল্লম্ব বেগ vᵧ প্রতি সেকেন্ডে g পরিমাণ বদলায়।';
      if (m === 'compare') return 'একটি বস্তু ছেড়ে দিন, অন্যটিকে নিক্ষেপ করুন। ▶ চেপে দেখুন একই উচ্চতা থেকে দুটি বস্তু একই সময়ে ভূমিতে পৌঁছায় কি না — অনুভূমিক বেগ কি পতনের সময় বদলায়?';
      if (m === 'range') return 'বেগ ও কোণ বদলে পাল্লা R এবং সর্বোচ্চ উচ্চতা H মাপুন। কোন কোণে R সর্বোচ্চ হয়, আর θ ও (৯০° − θ)-তে পাল্লা কেন সমান হয় — তা খুঁজে বের করুন।';
      return 'তিনটি কোণের গতিপথ একসঙ্গে তুলনা করুন। কোন কোণে পাল্লা সর্বোচ্চ, কোন কোণে উড্ডয়নকাল ও উচ্চতা বেশি — তালিকার মানগুলো মিলিয়ে দেখুন।';
    }
    function P(s) { return '<p>' + s + '</p>'; }
    function conceptHTML() {
      var m = st.mode, g = st.g, a;
      if (m === 'main') {
        var c = M.c, s = st.scen, h = '<h4>' + SCEN[s] + '</h4>';
        h += P('uₓ = ' + f1(c.ux) + ' m/s (ধ্রুব) &nbsp;·&nbsp; uᵧ = ' + f1(c.uy) + ' m/s');
        if (s === 'ground') h += P('T = 2u sinθ / g = <b>' + f1(c.T) + ' s</b>') + P('H = u² sin²θ / 2g = <b>' + f1(c.Hm) + ' m</b>') + P('R = u² sin2θ / g = <b>' + f1(c.R) + ' m</b>') + P('নিক্ষেপ ও পতনের স্তর একই হলে ৪৫° কোণে পাল্লা সর্বোচ্চ।');
        else if (s === 'horizontal') h += P('θ = 0°, uₓ = u, uᵧ = 0') + P('T = √(2h/g) = <b>' + f1(c.T) + ' s</b>') + P('R = uT = <b>' + f1(c.R) + ' m</b>') + P('আঘাতের আগে v = √(u² + 2gh) = <b>' + f1(c.vEnd) + ' m/s</b>');
        else if (s === 'upward') h += P('T = [u sinθ + √(u² sin²θ + 2gh)] / g = <b>' + f1(c.T) + ' s</b>') + P('শীর্ষে উঠতে সময় = u sinθ / g = <b>' + f1(c.tp) + ' s</b>') + P('ভূমি থেকে সর্বোচ্চ উচ্চতা = h + u² sin²θ / 2g = <b>' + f1(c.Hm) + ' m</b>') + P('R = uₓ·T = <b>' + f1(c.R) + ' m</b>');
        else h += P('uᵧ = −u sinθ') + P('T = [√(u² sin²θ + 2gh) − u sinθ] / g = <b>' + f1(c.T) + ' s</b>') + P('R = uₓ·T = <b>' + f1(c.R) + ' m</b>') + P('আঘাতের আগে v = √(u² + 2gh) = <b>' + f1(c.vEnd) + ' m/s</b> — কোণ বদলালেও এই মান বদলায় না।');
        return h;
      }
      if (m === 'compare') {
        if (st.btype === 'h') return '<h4>উল্লম্ব গতি অনুভূমিক গতির ওপর নির্ভর করে না</h4>' + P('দুই বস্তুর উল্লম্ব গতি হুবহু এক: y = h − ½gt²') + P('তাই দুটিরই T = √(2h/g) = <b>' + f1(M.T) + ' s</b>') + P('অনুভূমিক বেগ u শুধু পাল্লা বদলায়: R = uT = <b>' + f1(M.R) + ' m</b>') + P('u বাড়ান — গতিপথ দীর্ঘ হবে, কিন্তু ভূমিতে পৌঁছানোর সময় একই থাকবে।');
        return '<h4>পড়ন্ত বনাম ভূমি থেকে ঊর্ধ্বে নিক্ষিপ্ত</h4>' + P('পড়ন্ত বস্তু: Td = √(2h/g) = <b>' + f1(M.Td) + ' s</b>') + P('নিক্ষিপ্ত বস্তু: Tu = 2u/g = <b>' + f1(M.Tu) + ' s</b>; সর্বোচ্চ উচ্চতা u²/2g = <b>' + f1(M.Hu) + ' m</b>') + P('u বা h বদলে দুটি সময় সমান করতে পারেন কি?');
      }
      if (m === 'range') {
        var c1 = M.c;
        return '<h4>পাল্লা ও সর্বোচ্চ উচ্চতা</h4>' + P('R = u² sin2θ / g = <b>' + f1(c1.R) + ' m</b>') + P('H = u² sin²θ / 2g = <b>' + f1(c1.Hm) + ' m</b>') + P('T = 2u sinθ / g = <b>' + f1(c1.T) + ' s</b>') + P('সর্বোচ্চ পাল্লা Rmax = u²/g = <b>' + f1(M.Rm) + ' m</b> (θ = 45°-এ)') + P('সম্পর্ক: tanθ = 4H / R');
      }
      var bi = M.best;
      return '<h4>কোণ বদলালে গতিপথ কীভাবে বদলায়</h4>' + P('Tᵢ = 2u sinθᵢ / g &nbsp;·&nbsp; Rᵢ = u² sin2θᵢ / g &nbsp;·&nbsp; Hᵢ = u² sin²θᵢ / 2g') + P('এখন সর্বোচ্চ পাল্লা: <b>θ' + '₁₂₃'.charAt(bi) + ' = ' + [st.a1, st.a2, st.a3][bi] + '°</b> (R = ' + f1(M.cs[bi].R) + ' m)') + P('θ বাড়লে H ও T বাড়ে; R বাড়ে ৪৫° পর্যন্ত, তারপর কমে। θ ও (৯০° − θ)-তে R সমান।');
    }
    function assumptions() { return 'মডেলের শর্ত: অভিকর্ষজ ত্বরণ ধ্রুব ধরা হয়েছে এবং বায়ুর বাধা উপেক্ষা করা হয়েছে। প্রশ্নে অন্য কিছু না থাকলে g ≈ 9.8 m/s² ব্যবহার করুন।'; }

    /* ---------- controls ---------- */
    function defsFor() {
      var m = st.mode;
      if (m === 'main') {
        var d = [{ sel: 'scen', l: 'পরিস্থিতি', o: [['ground', '১ · ভূমি থেকে ভূমিতে'], ['horizontal', '২ · উচ্চতা থেকে অনুভূমিক'], ['upward', '৩ · উচ্চতা থেকে ঊর্ধ্বমুখী'], ['downward', '৪ · উচ্চতা থেকে নিম্নমুখী']] }, 'u'];
        if (st.scen !== 'horizontal') d.push('ang');
        if (st.scen !== 'ground') d.push('h');
        d.push('g', 'p'); return d;
      }
      if (m === 'compare') return [{ sel: 'btype', l: 'তুলনার ধরন', o: [['h', 'পড়ন্ত বনাম অনুভূমিকভাবে নিক্ষিপ্ত'], ['v', 'পড়ন্ত বনাম ভূমি থেকে ঊর্ধ্বে নিক্ষিপ্ত']] }, 'bh', 'bu', 'g', 'p'];
      if (m === 'range') return ['ru', 'rang', 'g', 'p'];
      return ['au', 'g', 'a1', 'a2', 'a3', 'p'];
    }
    function buildCtl() {
      var defs = defsFor(), w = document.createElement('div'); w.className = 'ctl pmh-ctl'; w.setAttribute('data-pmh-dyn', '1');
      w.innerHTML = defs.map(function (d) {
        if (d.sel) return '<div><label><span>' + d.l + '</span><select data-pmh-k="' + d.sel + '" aria-label="' + d.l + '">' + d.o.map(function (o) { return '<option value="' + o[0] + '"' + (st[d.sel] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>';
        var r = RNG[d], lab = (d === 'bu' && st.btype === 'v') ? 'ঊর্ধ্বমুখী নিক্ষেপের বেগ u' : (d === 'bu' ? 'অনুভূমিক বেগ u' : LBL[d]);
        return '<div><label><span>' + lab + '</span><output></output></label><input type="range" data-pmh-k="' + d + '" min="' + r[0] + '" max="' + r[1] + '" step="' + r[2] + '" value="' + DEF[d] + '" aria-label="' + lab + '"></div>';
      }).join('');
      Array.prototype.forEach.call(w.querySelectorAll('input[type=range]'), function (inp) {
        var k = inp.getAttribute('data-pmh-k'); inp.value = st[k]; syncOut(inp, k);
      });
      w.addEventListener('input', function (e) {
        var t = e.target; if (!t || t.type !== 'range') return;
        var k = t.getAttribute('data-pmh-k'); st[k] = +t.value; syncOut(t, k); touched();
        if (k === 'p') render(); else changed(false);
      });
      w.addEventListener('change', function (e) {
        var t = e.target; if (!t || t.tagName !== 'SELECT') return;
        st[t.getAttribute('data-pmh-k')] = t.value; touched(); stop(); st.p = 0; changed(true);
      });
      return w;
    }
    function syncOut(inp, k) { var o = inp.parentNode.querySelector('output'); if (o) o.textContent = fmtV(k, inp.value); }
    function setVal(k, v) {
      var inp = ctlEl && ctlEl.querySelector('input[data-pmh-k="' + k + '"]'); st[k] = v;
      if (!inp) return; inp.value = v; syncOut(inp, k); inp.dispatchEvent(new Event('cl-number-sync'));
    }

    /* ---------- action buttons ---------- */
    function chipsFor() {
      var m = st.mode, list = [];
      list.push(['▶ চালান', function (b) { togglePlay(); }, 'pri', 'play']);
      list.push(['↺ রিসেট', function () { stop(); st.p = 0; setVal('p', 0); render(); }, '', '']);
      list.push(['গতি ১×', function (b) { var seq = [1, .5, 2], lab = { 1: 'গতি ১×', .5: 'গতি ০.৫×', 2: 'গতি ২×' }; st.speed = seq[(seq.indexOf(st.speed) + 1) % 3]; b.textContent = lab[st.speed]; }, '', 'speed']);
      if (m === 'main') {
        list.push(['🌍 পৃথিবীর g', function () { setVal('g', 9.8); changed(false); }, '', '']);
        list.push(['🌙 চাঁদের g', function () { setVal('g', 1.6); changed(false); }, '', '']);
      } else if (m === 'range') {
        list.push(['৪৫° (সর্বোচ্চ R)', function () { setVal('rang', 45); changed(false); }, '', '']);
        list.push(['পরিপূরক কোণ দেখান', function (b) { st.comp = !st.comp; b.setAttribute('aria-pressed', String(st.comp)); b.textContent = st.comp ? 'পরিপূরক কোণ লুকান' : 'পরিপূরক কোণ দেখান'; changed(false); }, '', 'comp']);
      } else if (m === 'angle') {
        [[30, 45, 60], [20, 45, 70], [25, 45, 65]].forEach(function (s) {
          list.push([s.join('° · ') + '°', function () { setVal('a1', s[0]); setVal('a2', s[1]); setVal('a3', s[2]); changed(false); }, '', '']);
        });
      }
      var d = document.createElement('div'); d.className = 'chips pmh-chips'; d.setAttribute('data-pmh-dyn', '1');
      list.forEach(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.className = 'btn ' + b[2]; e.textContent = b[0];
        e.onclick = function () { touched(); b[1](e); };
        if (b[3] === 'play') playBtn = e; if (b[3] === 'speed') { speedBtn = e; e.textContent = { 1: 'গতি ১×', .5: 'গতি ০.৫×', 2: 'গতি ২×' }[st.speed]; }
        if (b[3] === 'comp') { compBtn = e; e.setAttribute('aria-pressed', String(st.comp)); e.textContent = st.comp ? 'পরিপূরক কোণ লুকান' : 'পরিপূরক কোণ দেখান'; }
        d.appendChild(e);
      });
      return d;
    }
    function setPlayLabel() { if (playBtn) playBtn.textContent = playing ? 'Ⅱ থামান' : (st.p >= 100 ? '↻ আবার চালান' : '▶ চালান'); }
    function stop() { playing = false; setPlayLabel(); }
    function togglePlay() {
      if (playing) { stop(); return; }
      if (st.p >= 100) { st.p = 0; setVal('p', 0); }
      playing = true; last = 0; setPlayLabel(); requestAnimationFrame(frame);
    }
    function frame(ts) {
      if (!root.isConnected) { playing = false; return; }
      if (!playing) return;
      if (!last) last = ts;
      var dt = Math.min(.05, (ts - last) / 1000); last = ts;
      st.p = Math.min(100, st.p + dt * 25 * st.speed);
      setVal('p', st.p); render();
      if (st.p >= 100) { playing = false; setPlayLabel(); return; }
      requestAnimationFrame(frame);
    }

    /* ---------- mode switching ---------- */
    function changed(rebuildCtl) {
      model();
      if (rebuildCtl) mount(false);
      if (conceptEl) conceptEl.innerHTML = conceptHTML();
      render();
    }
    function mount(full) {
      var oldP = st.p;
      dyn.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); dyn = [];
      taskEl = document.createElement('p'); taskEl.className = 'sim-intro'; taskEl.setAttribute('data-pmh-dyn', '1'); taskEl.textContent = taskText();
      var chips = chipsFor(); ctlEl = buildCtl(); roEl = buildRO();
      conceptEl = document.createElement('div'); conceptEl.className = 'pmh-concept'; conceptEl.setAttribute('data-pmh-dyn', '1');
      var note = document.createElement('p'); note.className = 'mutt'; note.setAttribute('data-pmh-dyn', '1'); note.textContent = assumptions();
      [taskEl, chips, ctlEl, roEl, conceptEl, note].forEach(function (n) { wrap.appendChild(n); dyn.push(n); });
      if (!full) { st.p = oldP; setVal('p', oldP); }
      setPlayLabel();
    }
    function setMode(k) {
      st.mode = k; stop(); st.p = 0;
      Array.prototype.forEach.call(bar.querySelectorAll('[data-pmh-mode]'), function (b) {
        var on = b.getAttribute('data-pmh-mode') === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on));
      });
      model(); mount(true); conceptEl.innerHTML = conceptHTML(); render();
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pmh-mode]'); if (!b) return;
      touched(); setMode(b.getAttribute('data-pmh-mode'));
    });

    setMode('main');
  };
})();

/* Catalogue copy for the merged simulation (the copybooks are keyed by lab id). */
(function () {
  var copy = ['প্রক্ষেপণ গতি', 'চারটি মোডে এক সিমুলেশন',
    'এক সিমুলেশনেই প্রক্ষেপণ গতির চারটি দিক অন্বেষণ করুন: মূল ধারণা ও উপাংশ, পড়ন্ত ও নিক্ষিপ্ত বস্তুর তুলনা, পাল্লা ও সর্বোচ্চ উচ্চতা, এবং নিক্ষেপ কোণ ও গতিপথ।',
    'ওপরের চারটি মোডের একটি বেছে নিন। প্রতিটি মোডে বেগ, কোণ, উচ্চতা বা g বদলে ▶ চাপুন এবং গতিপথ, বেগের উপাংশ ও ফলাফল মিলিয়ে দেখুন।',
    'মোড নির্বাচন, পরিস্থিতি/তুলনার ধরন, প্রয়োজনীয় স্লাইডার, সময় স্লাইডার, ▶ চালান, রিসেট ও গতি (১×/০.৫×/২×) বোতাম আছে। কোণের মোডে প্রিসেট এবং পাল্লার মোডে পরিপূরক কোণ দেখানোর বোতাম রয়েছে।'];
  ['CL_SIM_COPYBOOK_V103', 'CL_SIM_COPYBOOK_V102'].forEach(function (n) { if (window[n]) window[n]['hsc-phy-projectile'] = copy; });
  window.CL_SIM_ENGINE_HELP_V102 = window.CL_SIM_ENGINE_HELP_V102 || {};
  window.CL_SIM_ENGINE_HELP_V102.projectile = copy[4];
})();
