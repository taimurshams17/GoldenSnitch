/* Golden Snitch v124 — advanced, mobile-first control panel for every simulation.

   What it does (without rewriting any simulation):
   • every <input type=range> becomes a control card: label, slider, big editable value,
     − / + steppers (hold to repeat), reset-to-default and an "advanced" drawer where the learner can
     change min / max / step freely;
   • typing a value outside the slider's range is allowed (the slider range grows to fit it) — the
     "free range" switch in the toolbar turns this off when someone prefers clamped values;
   • a toolbar above the panel: reset everything, randomise, free-range switch, saved presets;
   • selects / buttons / number boxes get the same premium styling (see sim-controls-v124.css).

   IMPORTANT: many simulations read their inputs with selectors such as `.ctl input` or `root.querySelectorAll('button')`.
   All inputs and buttons that this file adds therefore live inside a *shadow root*, so they are invisible to those
   selectors and cannot break any simulation. The original range inputs are never moved or replaced. */
(function () {
  'use strict';
  if (window.GSControls) return;

  /* ------------------------------------------------------------------ helpers */
  var BN = '০১২৩৪৫৬৭৮৯';
  function toLatin(s) {
    return String(s == null ? '' : s).replace(/[০-৯]/g, function (d) { return String(BN.indexOf(d)); })
      .replace(/[−–—]/g, '-').replace(/٫/g, '.').replace(/,/g, '.').replace(/\s+/g, '');
  }
  function parseNum(s) {
    s = toLatin(s);
    if (s === '' || s === '-' || s === '.') return NaN;
    /* "1.234.5" style input → treat only the first dot as decimal separator */
    var i = s.indexOf('.');
    if (i > -1) s = s.slice(0, i + 1) + s.slice(i + 1).replace(/\./g, '');
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }
  function decimals(n) {
    if (!isFinite(n)) return 0;
    var s = String(n), e = s.match(/e-(\d+)$/);
    if (e) return Math.min(10, +e[1] + ((s.split('e')[0].split('.')[1] || '').length));
    var p = s.split('.')[1];
    return p ? Math.min(10, p.length) : 0;
  }
  function clean(n) { return isFinite(n) ? parseFloat(Number(n).toPrecision(12)) : n; }
  function fmt(n) {
    if (!isFinite(n)) return '';
    var a = Math.abs(n);
    if (a !== 0 && (a >= 1e9 || a < 1e-6)) return Number(n).toExponential(3).replace(/\.?0+e/, 'e');
    return String(clean(n));
  }
  function numAttr(el, k, d) { var v = parseFloat(el.getAttribute(k)); return isFinite(v) ? v : d; }
  function stepOf(r) {
    var s = r.getAttribute('step');
    if (s === 'any') return 'any';
    var v = parseFloat(s);
    return isFinite(v) && v > 0 ? v : 1;
  }
  function stepAmount(r) {
    var s = stepOf(r), mn = numAttr(r, 'min', 0), mx = numAttr(r, 'max', 100);
    if (s !== 'any') return s;
    var span = Math.abs(mx - mn) || 100, raw = span / 100, p = Math.pow(10, Math.floor(Math.log10(raw)));
    var m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }
  function fire(el, type) { el.dispatchEvent(new Event(type, { bubbles: true })); }
  function store(op, key, val) {
    try {
      if (op === 'get') return window.localStorage.getItem(key);
      if (op === 'set') window.localStorage.setItem(key, val);
    } catch (e) { /* storage may be blocked — features still work for this visit */ }
    return null;
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* free range (typed values may extend the slider) — remembered between visits */
  var free = store('get', 'gsc.free.v1') !== '0';

  /* ------------------------------------------------------------------ icons */
  var I = {
    reset: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    dice: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 7.6-1.7"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>'
  };

  /* ------------------------------------------------------------------ shared shadow CSS */
  var BASE_CSS =
    ':host{display:block;font-family:inherit;color:#f3ead6;-webkit-tap-highlight-color:transparent}' +
    '*{box-sizing:border-box;font-family:inherit}' +
    'button,input{font:inherit;color:inherit;margin:0}' +
    'button{cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}' +
    'button:focus-visible,input:focus-visible{outline:2px solid #F5DB9C;outline-offset:2px}' +
    '[hidden]{display:none!important}';

  var CTRL_CSS = BASE_CSS +
    '.ends{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:-2px 2px 3px;font-size:10.5px;line-height:1.3;color:rgba(243,234,214,.5);font-variant-numeric:tabular-nums}' +
    '.ends b{font-weight:600;white-space:nowrap}' +
    '.badge{flex:0 1 auto;padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:700;color:#2a1f08;background:linear-gradient(180deg,#F5DB9C,#C5A15C);letter-spacing:.01em;text-align:center}' +
    '.row{display:flex;align-items:center;gap:6px}' +
    '.st{flex:0 0 auto;width:34px;height:34px;border-radius:11px;border:1px solid rgba(245,219,156,.3);background:linear-gradient(180deg,rgba(245,219,156,.12),rgba(245,219,156,.05));color:#F5DB9C;font-size:19px;line-height:1;font-weight:500;display:grid;place-items:center;padding:0;transition:background .15s,transform .08s,border-color .15s}' +
    '.st:active:not(:disabled){transform:scale(.94);background:rgba(245,219,156,.24)}' +
    '.st:disabled,.ic:disabled,.val input:disabled{opacity:.4;cursor:not-allowed}' +
    '.val{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:5px;height:34px;padding:0 10px;border-radius:11px;border:1px solid rgba(245,219,156,.34);background:rgba(0,0,0,.38);transition:border-color .15s,box-shadow .15s}' +
    '.val:focus-within{border-color:#F5DB9C;box-shadow:0 0 0 3px rgba(245,219,156,.16)}' +
    '.val.bad{border-color:#f87171;animation:shake .32s}' +
    '@keyframes shake{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}' +
    '.val input{flex:1 1 auto;min-width:0;width:100%;height:100%;padding:0;border:0;background:transparent;text-align:right;font-size:15px;font-weight:800;letter-spacing:.01em;color:#F5DB9C;font-variant-numeric:tabular-nums;outline:none!important;-moz-appearance:textfield}' +
    '.u{flex:0 0 auto;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;font-weight:600;color:rgba(243,234,214,.62)}' +
    '.ic{flex:0 0 auto;width:32px;height:34px;border-radius:10px;border:1px solid transparent;background:transparent;color:rgba(243,234,214,.66);display:grid;place-items:center;padding:0;transition:color .15s,background .15s,border-color .15s}' +
    '.ic:hover:not(:disabled){color:#F5DB9C}' +
    '.ic:active:not(:disabled){background:rgba(245,219,156,.14)}' +
    '.ic.on{color:#F5DB9C;background:rgba(245,219,156,.12);border-color:rgba(245,219,156,.3)}' +
    '.ic.dirty{color:#F5DB9C}' +
    '.adv{margin-top:10px;padding:12px;border-radius:14px;border:1px dashed rgba(245,219,156,.32);background:rgba(245,219,156,.05)}' +
    '.adv h6{margin:0 0 9px;font-size:12px;font-weight:800;color:#F5DB9C;letter-spacing:.03em}' +
    '.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
    '.fld{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:11px;font-weight:600;color:rgba(243,234,214,.66)}' +
    '.fld input{width:100%;min-width:0;height:40px;padding:0 9px;border-radius:11px;border:1px solid rgba(245,219,156,.28);background:rgba(0,0,0,.4);color:#f3ead6;font-size:14.5px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums;outline:none}' +
    '.fld input:focus{border-color:#F5DB9C;box-shadow:0 0 0 3px rgba(245,219,156,.14)}' +
    '.acts{display:flex;gap:8px;margin-top:10px}' +
    '.btn{flex:1 1 0;min-height:40px;padding:0 10px;border-radius:12px;border:1px solid rgba(245,219,156,.3);background:rgba(245,219,156,.07);color:#F5DB9C;font-size:13px;font-weight:700}' +
    '.btn.pri{color:#2a1f08;border-color:rgba(255,236,185,.5);background:linear-gradient(180deg,#F5DB9C,#C5A15C)}' +
    '.btn:active{transform:translateY(1px)}' +
    '.hint{margin:8px 1px 0;font-size:11px;line-height:1.55;color:rgba(243,234,214,.58)}' +
    '.hint.err{color:#fca5a5}' +
    '.ends{grid-area:e;margin:-3px 0 0;font-size:10px;line-height:1;padding:0 2px}' +
    '.row{display:contents}' +
    '.dn{grid-area:dn;width:34px;height:30px;font-size:18px}.up{grid-area:up;width:34px;height:30px;font-size:18px}' +
    '.val{grid-area:v;width:100%;box-sizing:border-box;height:30px;padding:0 9px;border-radius:10px}' +
    '.rst{grid-area:rst;width:30px;height:30px}.adv-t{grid-area:adv;width:30px;height:30px}' +
    '.adv{grid-column:1/-1;margin-top:6px}' +
    '@media (max-width:340px){.grid3{grid-template-columns:1fr 1fr 1fr;gap:6px}}';

  var BAR_CSS = BASE_CSS +
    ':host{margin:0}' +
    '.tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}' +
    '.tool{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:60px;padding:8px 4px 7px;border-radius:14px;border:1px solid rgba(245,219,156,.24);background:linear-gradient(180deg,rgba(245,219,156,.09),rgba(245,219,156,.03));color:#F5DB9C;transition:background .15s,transform .08s,border-color .15s}' +
    '.ico{display:grid;place-items:center;height:20px;line-height:0}.ico svg,.tool>svg{display:block}' +
    '.tool span{display:block;max-width:100%;font-size:11.5px;line-height:1.25;font-weight:700;color:rgba(243,234,214,.9);text-align:center;overflow-wrap:anywhere}' +
    '.tool:active{transform:scale(.97);background:rgba(245,219,156,.2)}' +
    '.tool[aria-pressed=true],.tool[aria-expanded=true]{border-color:rgba(245,219,156,.62);background:linear-gradient(180deg,rgba(245,219,156,.24),rgba(245,219,156,.1))}' +
    '.panel{margin-top:9px;padding:12px;border-radius:14px;border:1px solid rgba(245,219,156,.22);background:rgba(0,0,0,.28)}' +
    '.panel h6{margin:0 0 8px;font-size:12px;font-weight:800;color:#F5DB9C;letter-spacing:.03em}' +
    '.save{display:flex;gap:8px}' +
    '.save input{flex:1 1 auto;min-width:0;height:42px;padding:0 12px;border-radius:12px;border:1px solid rgba(245,219,156,.3);background:rgba(0,0,0,.4);color:#f3ead6;font-size:14px;outline:none}' +
    '.save input:focus{border-color:#F5DB9C;box-shadow:0 0 0 3px rgba(245,219,156,.14)}' +
    '.btn{flex:0 0 auto;min-height:42px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,236,185,.5);background:linear-gradient(180deg,#F5DB9C,#C5A15C);color:#2a1f08;font-size:13px;font-weight:800}' +
    '.list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:7px}' +
    '.list li{display:flex;align-items:center;gap:6px}' +
    '.list .load{flex:1 1 auto;min-width:0;min-height:42px;padding:0 12px;border-radius:12px;border:1px solid rgba(245,219,156,.22);background:rgba(245,219,156,.06);color:#f3ead6;font-size:13.5px;font-weight:600;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.list .load:active{background:rgba(245,219,156,.18)}' +
    '.list .del{flex:0 0 auto;width:42px;height:42px;border-radius:12px;border:1px solid rgba(248,113,113,.3);background:rgba(248,113,113,.07);color:#fca5a5;display:grid;place-items:center;padding:0}' +
    '.empty{margin:10px 1px 0;font-size:12px;line-height:1.6;color:rgba(243,234,214,.58)}' +
    '.msg{margin:9px 2px 0;font-size:12px;line-height:1.55;color:#F5DB9C;text-align:center}' +
    '@media (max-width:340px){.tool span{font-size:10.5px}}';

  /* ------------------------------------------------------------------ per-slider control */
  function findField(range, root) {
    /* the smallest ancestor that holds this slider and no other slider */
    var f = range.parentElement, guard = 0;
    while (f && f !== root && guard++ < 4) {
      if (f.querySelectorAll('input[type=range]').length > 1) { f = null; break; }
      var role = f.className && /(^|\s)(ctl|chips|fl-controls|pl74-fields|mi-fields|metrology-controls|gsc-grid)(\s|$)/.test(f.className);
      if (role) { f = null; break; }
      return f;
    }
    return null;
  }

  function labelText(range, field) {
    var t = '';
    var id = range.id, lab = null;
    if (id) { try { lab = field.querySelector('label[for="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); } catch (e) { lab = null; } }
    var src = lab || (range.closest && range.closest('label')) || field.querySelector('label') || field;
    var clone = src.cloneNode(true);
    Array.prototype.forEach.call(clone.querySelectorAll('input,select,textarea,button,output,small,svg,.sim-value-editor,.gsc-ui,[data-out],[data-pmo],[data-output],[data-mi-output],strong'), function (n) { n.remove(); });
    t = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t) t = range.getAttribute('aria-label') || '';
    return t.replace(/\s*—\s*নিজে মান লিখুন$/, '');
  }

  function findReadout(field, range) {
    var c = field.querySelectorAll('output'), i;
    if (!c.length) c = field.querySelectorAll('[data-out],[data-output],[data-mi-output]');
    for (i = 0; i < c.length; i++) if (!c[i].closest('.gsc-ui') && !c[i].closest('.sim-value-editor')) return c[i];
    return null;
  }

  function Control(range, root) {
    var self = this;
    self.range = range; self.root = root;
    var field = findField(range, root) || range.parentElement;
    self.field = field;
    var wrapped = false;
    /* a <label> field cannot also hold our (inert) host cleanly in every browser → keep it, but the host is shadow-isolated */
    field.classList.add('gsc-card');
    range.classList.add('gsc-range');
    range.setAttribute('data-gsc', '1');
    self.orig = { min: numAttr(range, 'min', 0), max: numAttr(range, 'max', 100), step: range.getAttribute('step'), value: range.value };
    self.last = {};
    self.ro = findReadout(field, range);
    self.unitFixed = null;

    /* a label that mixes loose text with inline spans (e.g. "Angle θ (<span>above</span> horizontal)") must stay ONE title line-box */
    if (field.tagName === 'LABEL' && !field.querySelector(':scope > .gsc-title')) {
      var lead = [], kids = Array.prototype.slice.call(field.childNodes), q;
      for (q = 0; q < kids.length; q++) {
        var kn = kids[q];
        if (kn === range || (kn.nodeType === 1 && (kn.matches('input,output,small,label,button,.gsc-ui,strong,[data-out],[data-pmo="u"]') || kn.querySelector && kn.querySelector('input,output')))) break;
        lead.push(kn);
      }
      var hasText = lead.some(function (n) { return n.nodeType === 3 && n.textContent.trim(); });
      if (hasText && lead.length > 1) {
        var tw = el('span', 'gsc-title'); field.insertBefore(tw, lead[0]);
        lead.forEach(function (n) { tw.appendChild(n); });
      }
    }
    var lbl = labelText(range, field);
    self.title = lbl;

    var host = el('div', 'gsc-ui');
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', (lbl || 'কন্ট্রোল') + ' — মান নিয়ন্ত্রণ');
    var sh = host.attachShadow({ mode: 'open' });
    sh.innerHTML =
      '<style>' + CTRL_CSS + '</style>' +
      '<div class="ends"><b class="mn"></b><span class="badge" hidden>কাস্টম সীমা</span><b class="mx"></b></div>' +
      '<div class="row">' +
      '<button type="button" class="st dn" aria-label="মান কমান" title="কমান (চেপে ধরে রাখলে দ্রুত)">−</button>' +
      '<label class="val"><input type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="' + (lbl || 'মান').replace(/"/g, '&quot;') + ' — মান লিখুন"><span class="u"></span></label>' +
      '<button type="button" class="st up" aria-label="মান বাড়ান" title="বাড়ান (চেপে ধরে রাখলে দ্রুত)">+</button>' +
      '<button type="button" class="ic rst" aria-label="মূল মানে ফিরুন" title="মূল মানে ফিরুন">' + I.reset + '</button>' +
      '<button type="button" class="ic adv-t" aria-label="সীমা ও ধাপ নিজে ঠিক করুন" aria-expanded="false" title="সর্বনিম্ন, সর্বোচ্চ ও ধাপ বদলান">' + I.gear + '</button>' +
      '</div>' +
      '<div class="adv" hidden>' +
      '<h6>সীমা ও ধাপ নিজে ঠিক করুন</h6>' +
      '<div class="grid3">' +
      '<label class="fld">সর্বনিম্ন<input type="text" inputmode="decimal" data-f="min" autocomplete="off" spellcheck="false"></label>' +
      '<label class="fld">সর্বোচ্চ<input type="text" inputmode="decimal" data-f="max" autocomplete="off" spellcheck="false"></label>' +
      '<label class="fld">ধাপ<input type="text" inputmode="decimal" data-f="step" autocomplete="off" spellcheck="false" placeholder="যেকোনো"></label>' +
      '</div>' +
      '<div class="acts"><button type="button" class="btn pri ap">প্রয়োগ করুন</button><button type="button" class="btn og">মূল সীমা</button></div>' +
      '<p class="hint">নিজের পছন্দমতো ছোট বা বড় সীমা দিন। ধাপ ফাঁকা রাখলে বা “যেকোনো” লিখলে স্লাইডার মসৃণভাবে চলবে।</p>' +
      '</div>';
    field.appendChild(host);
    self.host = host; self.sh = sh;
    self.$ = {
      mn: sh.querySelector('.mn'), mx: sh.querySelector('.mx'), badge: sh.querySelector('.badge'),
      dn: sh.querySelector('.dn'), up: sh.querySelector('.up'), val: sh.querySelector('.val'),
      inp: sh.querySelector('.val input'), u: sh.querySelector('.u'), rst: sh.querySelector('.rst'),
      advT: sh.querySelector('.adv-t'), adv: sh.querySelector('.adv'),
      fMin: sh.querySelector('[data-f=min]'), fMax: sh.querySelector('[data-f=max]'), fStep: sh.querySelector('[data-f=step]'),
      ap: sh.querySelector('.ap'), og: sh.querySelector('.og'), hint: sh.querySelector('.hint')
    };
    self.bind();
    self.sync(true);
  }

  Control.prototype.value = function () { return parseFloat(this.range.value); };

  Control.prototype.unit = function () {
    var ro = this.ro; if (!ro) return '';
    var m = String(ro.textContent || '').match(/^\s*[+\-−]?[\d.,]*\d\s*(.*)$/);
    return m ? m[1].trim() : '';
  };

  Control.prototype.isCustom = function () {
    var r = this.range, o = this.orig, st = r.getAttribute('step');
    return numAttr(r, 'min', 0) !== o.min || numAttr(r, 'max', 100) !== o.max || (st || '') !== (o.step || '');
  };

  /* is the original readout just "<value> <unit>"?  then our big value box replaces it */
  Control.prototype.readoutIsDuplicate = function () {
    var ro = this.ro; if (!ro) return false;
    var m = String(ro.textContent || '').match(/^\s*([+\-−]?[\d.,]*\d)\s*(.*)$/);
    if (!m) return false;
    var n = parseNum(m[1]), v = this.value(), span = Math.abs(numAttr(this.range, 'max', 100) - numAttr(this.range, 'min', 0)) || 1;
    return isFinite(n) && Math.abs(n - v) <= Math.max(span * 0.006, 1e-9, Math.abs(v) * 0.006);
  };

  Control.prototype.sync = function (force) {
    var r = this.range, L = this.last, $ = this.$, v = r.value, mn = r.getAttribute('min'), mx = r.getAttribute('max'), st = r.getAttribute('step'), dis = r.disabled;
    var ro = this.ro, roTxt = ro ? ro.textContent : '';
    if (!force && L.v === v && L.mn === mn && L.mx === mx && L.st === st && L.dis === dis && L.ro === roTxt) return;
    /* the simulation itself changed the limits → those are the new "original" ones */
    if (L.mn !== undefined && !this.mine) {
      if (L.mn !== mn) this.orig.min = numAttr(r, 'min', 0);
      if (L.mx !== mx) this.orig.max = numAttr(r, 'max', 100);
      if (L.st !== st) this.orig.step = st;
    }
    this.mine = false;
    L.v = v; L.mn = mn; L.mx = mx; L.st = st; L.dis = dis; L.ro = roTxt;
    var n = this.value(), lo = numAttr(r, 'min', 0), hi = numAttr(r, 'max', 100);
    var pct = hi > lo ? Math.max(0, Math.min(100, (n - lo) / (hi - lo) * 100)) : 0;
    r.style.setProperty('--gsc-pct', pct.toFixed(2) + '%');
    var active = this.sh.activeElement;
    if (active !== $.inp) $.inp.value = fmt(n);
    var dup = this.readoutIsDuplicate(), unit = dup ? this.unit() : '';
    if (this.unitFixed != null && !dup) unit = this.unitFixed;
    if (dup) this.unitFixed = unit;
    $.u.textContent = unit; $.u.hidden = !unit;
    $.mn.textContent = fmt(lo) + (unit ? ' ' + unit : '');
    $.mx.textContent = fmt(hi) + (unit ? ' ' + unit : '');
    if (ro) {
      ro.classList.add('gsc-ro');
      ro.classList.toggle('gsc-dup', dup);
      var wrap = ro, f = this.field;
      while (wrap.parentElement && wrap.parentElement !== f && wrap.parentElement.children.length === 1) wrap = wrap.parentElement;
      if (wrap !== ro) { wrap.classList.add('gsc-ro-wrap'); wrap.classList.toggle('gsc-dup', dup); }
    }
    var custom = this.isCustom(), outside = n < this.orig.min - 1e-9 || n > this.orig.max + 1e-9;
    $.badge.hidden = !(custom || outside);
    $.badge.textContent = outside ? 'মূল সীমার বাইরে' : 'কাস্টম সীমা';
    var dirty = custom || String(clean(n)) !== String(clean(parseFloat(this.orig.value)));
    $.rst.classList.toggle('dirty', dirty);
    $.rst.disabled = dis || !dirty;
    $.dn.disabled = dis || n <= lo - 1e-12 && !free; $.up.disabled = dis;
    $.inp.disabled = dis; $.advT.disabled = false;
    this.field.classList.toggle('gsc-disabled', !!dis);
    if (!$.adv.hidden && this.sh.activeElement !== $.fMin && this.sh.activeElement !== $.fMax && this.sh.activeElement !== $.fStep) this.fillAdvanced();
  };

  Control.prototype.fillAdvanced = function () {
    var r = this.range, $ = this.$, st = r.getAttribute('step');
    $.fMin.value = fmt(numAttr(r, 'min', 0)); $.fMax.value = fmt(numAttr(r, 'max', 100));
    $.fStep.value = st === 'any' || st == null || st === '' ? '' : fmt(parseFloat(st));
  };

  /* write a value to the slider and tell the simulation (input, then change) */
  Control.prototype.write = function (n) {
    var r = this.range, before = r.value;
    this.mine = true;
    r.value = String(clean(n));
    this.sync(true);
    if (r.value !== before) { fire(r, 'input'); fire(r, 'change'); }
    r.dispatchEvent(new Event('cl-number-sync'));
    this.sync(true);
  };

  Control.prototype.flash = function () {
    var v = this.$.val; v.classList.remove('bad'); void v.offsetWidth; v.classList.add('bad');
    setTimeout(function () { v.classList.remove('bad'); }, 420);
  };

  /* set an exact value typed/entered by the learner; may grow the slider limits (free range) */
  Control.prototype.setExact = function (n, opts) {
    var r = this.range; opts = opts || {};
    if (!isFinite(n)) { this.sync(true); this.flash(); return false; }
    var lo = numAttr(r, 'min', 0), hi = numAttr(r, 'max', 100), st = stepOf(r), changedLimits = false;
    if (n < lo || n > hi) {
      if (!(free || opts.force)) {
        n = Math.max(lo, Math.min(hi, n)); this.flash();
      } else {
        var pad = Math.abs(hi - lo) * 0.2 || 1;
        if (n < lo) { r.setAttribute('min', String(clean(n - pad < 0 && lo >= 0 && n >= 0 ? Math.max(0, n - pad) : n - pad))); changedLimits = true; }
        if (n > hi) { r.setAttribute('max', String(clean(n + pad))); changedLimits = true; }
      }
    }
    /* keep the exact number: shrink the step if the typed value is not on the slider grid */
    var curStep = stepOf(r);
    if (curStep !== 'any') {
      var mn = numAttr(r, 'min', 0), k = (n - mn) / curStep;
      if (Math.abs(k - Math.round(k)) > 1e-6) {
        var d = Math.max(decimals(n), decimals(curStep), decimals(mn));
        r.setAttribute('step', d > 6 ? 'any' : String(clean(Math.pow(10, -d))));
      }
    }
    this.write(n);
    if (isFinite(n) && Math.abs(parseFloat(r.value) - n) > Math.max(1e-9, Math.abs(n) * 1e-9)) {
      r.setAttribute('step', 'any'); this.write(n);
    }
    this.sync(true);
    return true;
  };

  Control.prototype.nudge = function (dir) {
    var r = this.range; if (r.disabled) return;
    var s = stepAmount(r), n = this.value() + dir * s;
    var d = Math.max(decimals(s), decimals(this.value()));
    n = parseFloat(n.toFixed(Math.min(10, d)));
    var lo = numAttr(r, 'min', 0), hi = numAttr(r, 'max', 100);
    if ((n < lo || n > hi) && !free) { this.flash(); n = Math.max(lo, Math.min(hi, n)); }
    this.setExact(n, { force: false });
  };

  Control.prototype.reset = function () {
    var r = this.range, o = this.orig;
    this.mine = true;
    r.setAttribute('min', String(o.min)); r.setAttribute('max', String(o.max));
    if (o.step == null) r.removeAttribute('step'); else r.setAttribute('step', o.step);
    this.write(parseFloat(o.value));
    this.sync(true);
  };

  Control.prototype.applyAdvanced = function () {
    var r = this.range, $ = this.$, mn = parseNum($.fMin.value), mx = parseNum($.fMax.value), stTxt = toLatin($.fStep.value), st = stTxt === '' || /^(any|যেকোনো)$/i.test(stTxt) ? 'any' : parseNum(stTxt);
    var bad = '';
    if (!isFinite(mn) || !isFinite(mx)) bad = 'সর্বনিম্ন ও সর্বোচ্চ — দুটোতেই সংখ্যা লিখুন।';
    else if (mn >= mx) bad = 'সর্বনিম্ন মান অবশ্যই সর্বোচ্চের চেয়ে ছোট হতে হবে।';
    else if (st !== 'any' && !(st > 0)) bad = 'ধাপ অবশ্যই শূন্যের চেয়ে বড় সংখ্যা হতে হবে।';
    $.hint.classList.toggle('err', !!bad);
    if (bad) { $.hint.textContent = bad; return; }
    var cur = this.value();
    this.mine = true;
    r.setAttribute('min', String(clean(mn))); r.setAttribute('max', String(clean(mx)));
    r.setAttribute('step', st === 'any' ? 'any' : String(clean(st)));
    var target = Math.max(mn, Math.min(mx, cur));
    /* keep the exact current number when it still fits — otherwise move to the nearest allowed value */
    this.write(target);
    $.hint.textContent = 'সীমা প্রয়োগ হয়েছে: ' + fmt(mn) + ' থেকে ' + fmt(mx) + (st === 'any' ? ' (মসৃণ ধাপ)' : ', ধাপ ' + fmt(st)) + '।';
    this.sync(true);
  };

  Control.prototype.bind = function () {
    var self = this, $ = this.$, r = this.range;
    function commitInput() {
      var n = parseNum($.inp.value);
      if (!isFinite(n)) { self.flash(); self.sync(true); return; }
      self.setExact(n);
    }
    $.inp.addEventListener('focus', function () { try { $.inp.select(); } catch (e) { } });
    $.inp.addEventListener('change', commitInput);
    $.inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); commitInput(); $.inp.blur(); }
      else if (e.key === 'Escape') { self.sync(true); $.inp.value = fmt(self.value()); $.inp.blur(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); commitInput(); self.nudge(1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); commitInput(); self.nudge(-1); }
    });
    $.inp.addEventListener('blur', function () { self.sync(true); });

    /* hold-to-repeat steppers (pointer events cover mouse, touch and pen) */
    function hold(btn, dir) {
      var t1 = 0, t2 = 0, n = 0, fired = false;
      function stop() { clearTimeout(t1); clearInterval(t2); t1 = t2 = 0; }
      function tick() { n++; self.nudge(dir * (n > 18 ? 5 : n > 8 ? 2 : 1)); }
      btn.addEventListener('pointerdown', function (e) {
        if (btn.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        fired = true; n = 0; self.nudge(dir);
        t1 = setTimeout(function () { t2 = setInterval(tick, 75); }, 380);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { btn.addEventListener(ev, stop); });
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      btn.addEventListener('click', function (e) { if (e.detail === 0 && !btn.disabled) self.nudge(dir); /* keyboard activation */ else fired = false; });
    }
    hold($.dn, -1); hold($.up, 1);

    $.rst.addEventListener('click', function () { self.reset(); });
    $.advT.addEventListener('click', function () {
      var open = $.adv.hidden; $.adv.hidden = !open;
      $.advT.classList.toggle('on', open); $.advT.setAttribute('aria-expanded', String(open));
      if (open) { self.fillAdvanced(); $.hint.classList.remove('err'); }
    });
    $.ap.addEventListener('click', function () { self.applyAdvanced(); });
    $.og.addEventListener('click', function () {
      var o = self.orig, cur = self.value();
      self.mine = true;
      r.setAttribute('min', String(o.min)); r.setAttribute('max', String(o.max));
      if (o.step == null) r.removeAttribute('step'); else r.setAttribute('step', o.step);
      self.write(Math.max(o.min, Math.min(o.max, cur)));
      self.fillAdvanced(); $.hint.classList.remove('err'); $.hint.textContent = 'মূল সীমা ফিরিয়ে আনা হয়েছে।';
    });
    [$.fMin, $.fMax, $.fStep].forEach(function (f) {
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); self.applyAdvanced(); f.blur(); } });
      f.addEventListener('focus', function () { try { f.select(); } catch (e) { } });
    });
    r.addEventListener('input', function () { self.sync(); });
    r.addEventListener('change', function () { self.sync(); });
    r.addEventListener('cl-number-sync', function () { self.sync(); });
  };

  /* ------------------------------------------------------------------ toolbar (reset all / random / free range / presets) */
  function simId(root) {
    var p = root.closest && root.closest('[data-sim-page]');
    return (p && p.getAttribute('data-sim-page')) || 'sim';
  }
  function presetKey(root) { return 'gsc.presets.v1.' + simId(root); }
  function loadPresets(root) {
    try { var a = JSON.parse(store('get', presetKey(root)) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function savePresets(root, list) { store('set', presetKey(root), JSON.stringify(list.slice(0, 8))); }

  function ranges(root) { return Array.prototype.filter.call(root.querySelectorAll('input[type=range].gsc-range'), function (r) { return r.__gsc; }); }
  function others(root) {
    return Array.prototype.filter.call(root.querySelectorAll('select,input[type=number]:not(.sim-value-input),input[type=checkbox],input[type=radio]'), function (n) {
      return !n.closest('.gsc-ui') && !n.closest('.sim-value-editor');
    });
  }
  function rememberDefaults(root) {
    others(root).forEach(function (n) {
      if (n.__gscDef !== undefined) return;
      n.__gscDef = n.type === 'checkbox' || n.type === 'radio' ? n.checked : n.value;
    });
  }
  function setOther(n, v) {
    if (n.type === 'checkbox' || n.type === 'radio') { if (n.checked === v) return; n.checked = v; fire(n, 'input'); fire(n, 'change'); return; }
    if (n.value === v) return;
    n.value = v; fire(n, 'input'); fire(n, 'change');
  }

  function snapshot(root) {
    return {
      r: ranges(root).map(function (r) { return { min: r.getAttribute('min'), max: r.getAttribute('max'), step: r.getAttribute('step'), v: r.value }; }),
      o: others(root).map(function (n) { return n.type === 'checkbox' || n.type === 'radio' ? n.checked : n.value; })
    };
  }
  function applySnapshot(root, snap) {
    var rs = ranges(root), os = others(root);
    (snap.r || []).forEach(function (d, i) {
      var r = rs[i]; if (!r) return; var c = r.__gsc;
      c.mine = true;
      if (d.min != null) r.setAttribute('min', d.min); if (d.max != null) r.setAttribute('max', d.max);
      if (d.step == null) r.removeAttribute('step'); else r.setAttribute('step', d.step);
      c.write(parseFloat(d.v));
    });
    (snap.o || []).forEach(function (v, i) { if (os[i]) setOther(os[i], v); });
  }

  function Toolbar(root) {
    var self = this;
    self.root = root;
    var host = el('div', 'gsc-toolbar');
    host.setAttribute('role', 'toolbar');
    host.setAttribute('aria-label', 'কন্ট্রোল প্যানেলের টুলস');
    var sh = host.attachShadow({ mode: 'open' });
    sh.innerHTML =
      '<style>' + BAR_CSS + '</style>' +
      '<div class="tools">' +
      '<button type="button" class="tool t-reset" title="সব মান মূল অবস্থায় ফেরান">' + I.reset.replace(/width="18" height="18"/, 'width="20" height="20"') + '<span>সব রিসেট</span></button>' +
      '<button type="button" class="tool t-rand" title="সব স্লাইডারে এলোমেলো মান বসান">' + I.dice + '<span>এলোমেলো</span></button>' +
      '<button type="button" class="tool t-free" aria-pressed="true" title="চালু থাকলে স্লাইডারের সীমার বাইরেও মান লেখা যায়"><i class="ico"></i><span>মুক্ত সীমা</span></button>' +
      '<button type="button" class="tool t-pre" aria-expanded="false" title="নিজের মানগুলো সেভ করুন ও ফিরিয়ে আনুন">' + I.star + '<span>প্রিসেট</span></button>' +
      '</div>' +
      '<div class="panel" hidden>' +
      '<h6>আমার প্রিসেট</h6>' +
      '<div class="save"><input type="text" maxlength="30" placeholder="নাম দিন, যেমন: আমার পরীক্ষা ১" aria-label="প্রিসেটের নাম" autocomplete="off"><button type="button" class="btn">সেভ</button></div>' +
      '<ul class="list"></ul><p class="empty" hidden>এখনো কোনো প্রিসেট নেই। বর্তমান সব মান সেভ করে রাখুন — পরে এক ট্যাপে ফিরে আসবে।</p>' +
      '</div>' +
      '<p class="msg" hidden></p>';
    self.host = host; self.sh = sh;
    var q = function (s) { return sh.querySelector(s); };
    self.freeBtn = q('.t-free'); self.panel = q('.panel'); self.list = q('.list'); self.empty = q('.empty'); self.msg = q('.msg');
    self.nameInp = q('.save input');
    self.paintFree();

    q('.t-reset').addEventListener('click', function () {
      ranges(root).forEach(function (r) { r.__gsc.reset(); });
      others(root).forEach(function (n) { if (n.__gscDef !== undefined) setOther(n, n.__gscDef); });
      self.say('সব কন্ট্রোল মূল মানে ফিরেছে।');
    });
    q('.t-rand').addEventListener('click', function () {
      var list = ranges(root).filter(function (r) { return !r.disabled; });
      list.forEach(function (r) {
        var lo = numAttr(r, 'min', 0), hi = numAttr(r, 'max', 100), st = stepAmount(r), k = Math.max(1, Math.floor((hi - lo) / st));
        var v = lo + Math.floor(Math.random() * (k + 1)) * st;
        v = parseFloat(v.toFixed(Math.min(10, Math.max(decimals(st), decimals(lo)))));
        r.__gsc.write(Math.max(lo, Math.min(hi, v)));
      });
      self.say(list.length ? 'সব স্লাইডারে নতুন এলোমেলো মান বসেছে — ফলাফল দেখুন!' : 'এই সিমুলেশনে এলোমেলো করার মতো স্লাইডার নেই।');
    });
    self.freeBtn.addEventListener('click', function () {
      free = !free; store('set', 'gsc.free.v1', free ? '1' : '0');
      GSControls.refreshAll();
      self.say(free ? 'মুক্ত সীমা চালু — সীমার বাইরের মান লিখলে স্লাইডার নিজে বড় হবে।' : 'মুক্ত সীমা বন্ধ — মান স্লাইডারের সীমার ভেতরে আটকে থাকবে।');
    });
    q('.t-pre').addEventListener('click', function () {
      var open = self.panel.hidden; self.panel.hidden = !open;
      q('.t-pre').setAttribute('aria-expanded', String(open));
      if (open) self.paintList();
    });
    function save() {
      var name = (self.nameInp.value || '').trim() || ('প্রিসেট ' + (loadPresets(root).length + 1));
      var list = loadPresets(root).filter(function (p) { return p.n !== name; });
      list.unshift({ n: name, d: snapshot(root) });
      savePresets(root, list); self.nameInp.value = ''; self.paintList(); self.say('“' + name + '” সেভ হয়েছে।');
    }
    q('.save .btn').addEventListener('click', save);
    self.nameInp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); save(); } });
    self.list.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var i = +b.getAttribute('data-i'), list = loadPresets(root);
      if (b.classList.contains('load') && list[i]) { applySnapshot(root, list[i].d); self.say('“' + list[i].n + '” ফিরিয়ে আনা হয়েছে।'); }
      if (b.classList.contains('del') && list[i]) { var nm = list[i].n; list.splice(i, 1); savePresets(root, list); self.paintList(); self.say('“' + nm + '” মুছে ফেলা হয়েছে।'); }
    });
  }
  Toolbar.prototype.paintFree = function () {
    var b = this.freeBtn;
    b.setAttribute('aria-pressed', String(free));
    b.querySelector('.ico').innerHTML = free ? I.unlock : I.lock;
  };
  Toolbar.prototype.paintList = function () {
    var list = loadPresets(this.root), esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    this.list.innerHTML = list.map(function (p, i) {
      return '<li><button type="button" class="load" data-i="' + i + '" title="প্রিসেটটি প্রয়োগ করুন">' + esc(p.n) + '</button><button type="button" class="del" data-i="' + i + '" aria-label="' + esc(p.n) + ' মুছুন">' + I.trash + '</button></li>';
    }).join('');
    this.empty.hidden = list.length > 0;
  };
  Toolbar.prototype.say = function (t) {
    var m = this.msg; m.textContent = t; m.hidden = false;
    clearTimeout(this.mt); this.mt = setTimeout(function () { m.hidden = true; }, 3200);
  };

  /* ------------------------------------------------------------------ orchestration */
  function decorateOthers(root) {
    /* selects: wrap-less styling hooks so CSS can give each one a card */
    Array.prototype.forEach.call(root.querySelectorAll('select'), function (s) {
      if (s.closest('.gsc-ui') || s.getAttribute('data-gsc-sel')) return;
      s.setAttribute('data-gsc-sel', '1');
      var w = s.closest('label') || s.parentElement;
      if (!w || w === root) return;
      if (w.querySelectorAll('select').length === 1 && !w.querySelector('input[type=range]') && w.querySelectorAll('button').length === 0) w.classList.add('gsc-sel');
    });
    Array.prototype.forEach.call(root.querySelectorAll('input[type=number]:not(.sim-value-input),input[type=text]'), function (n) {
      if (n.closest('.gsc-ui') || n.getAttribute('data-gsc-num')) return;
      n.setAttribute('data-gsc-num', '1');
      var w = n.closest('label') || n.parentElement;
      if (w && w !== root && w.querySelectorAll('input,select').length === 1 && !w.querySelector('button')) w.classList.add('gsc-sel');
    });
    Array.prototype.forEach.call(root.querySelectorAll('.chips'), function (c) { c.classList.add('gsc-chips'); });
    /* containers that hold slider cards get the premium grid */
    Array.prototype.forEach.call(root.querySelectorAll('.gsc-card'), function (c) {
      var p = c.parentElement; if (p && p !== root) p.classList.add('gsc-grid');
    });
  }

  function placeToolbar(root) {
    var has = root.querySelector('input[type=range].gsc-range') || root.querySelector('select,input[type=number]:not(.sim-value-input),input[type=checkbox]');
    var old = root.__gscBar;
    if (!has) { if (old && old.host.parentNode) old.host.remove(); return; }
    var container = root.__gsContainer || root;
    var first = container.querySelector('.gs-z2') || root.querySelector('.gs-z2');
    if (!first) return;
    if (!old) old = root.__gscBar = new Toolbar(root);
    /* insert right before the first control block — but only if the toolbar is not already in front of it */
    var ok = old.host.parentNode === first.parentNode && (old.host.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (!ok) first.parentNode.insertBefore(old.host, first);
  }

  function enhance(root) {
    if (!root || !root.isConnected) return;
    Array.prototype.forEach.call(root.querySelectorAll('input[type=range]'), function (r) {
      if (r.getAttribute('data-gsc') || r.closest('.gsc-ui')) return;
      try { r.__gsc = new Control(r, root); } catch (e) { if (window.console) console.error('GSControls', e); }
    });
    rememberDefaults(root);
    decorateOthers(root);
    placeToolbar(root);
  }

  var obs = null, pollT = 0, currentRoot = null, debounce = 0;

  function pollAll() {
    var root = currentRoot;
    if (!root || !root.isConnected) { stopWatch(); return; }
    if (document.hidden) return;
    Array.prototype.forEach.call(root.querySelectorAll('input[type=range].gsc-range'), function (r) { if (r.__gsc) r.__gsc.sync(); });
  }
  function stopWatch() {
    if (obs) { obs.disconnect(); obs = null; }
    clearInterval(pollT); pollT = 0; currentRoot = null;
  }
  function watch(root) {
    if (currentRoot === root && obs) return;
    stopWatch();
    currentRoot = root;
    obs = new MutationObserver(function (list) {
      /* ignore the nodes we add ourselves */
      var real = list.some(function (m) {
        if (m.type !== 'childList') return false;
        var all = Array.prototype.slice.call(m.addedNodes).concat(Array.prototype.slice.call(m.removedNodes));
        return all.some(function (n) { return !(n.nodeType === 1 && (n.classList.contains('gsc-ui') || n.classList.contains('gsc-toolbar') || n.classList.contains('gs-zl'))) && n.nodeType === 1; });
      });
      if (!real) return;
      clearTimeout(debounce);
      debounce = setTimeout(function () { enhance(root); }, 70);
    });
    obs.observe(root, { childList: true, subtree: true });
    pollT = setInterval(pollAll, 250);
  }

  function scan() {
    var page = document.querySelector('.gs-sim-page');
    if (!page) { stopWatch(); return; }
    var root = page.querySelector('#sim, #gm');
    if (!root || !root.children.length) return;
    enhance(root);
    watch(root);
  }

  function boot() {
    var app = document.getElementById('app') || document.body;
    new MutationObserver(function () { clearTimeout(boot._t); boot._t = setTimeout(scan, 40); }).observe(app, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () { setTimeout(scan, 80); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pollAll(); });
    scan();
  }

  window.GSControls = {
    enhance: function (root) {
      /* called by sim-shell-v123.js after it has tagged the zones, and by app.js after a sim starts */
      if (!root) root = document.querySelector('.gs-sim-page #sim, .gs-sim-page #gm');
      if (!root) return;
      enhance(root); watch(root);
    },
    refreshAll: function () {
      var root = currentRoot; if (!root) return;
      Array.prototype.forEach.call(root.querySelectorAll('input[type=range].gsc-range'), function (r) { if (r.__gsc) r.__gsc.sync(true); });
      if (root.__gscBar) root.__gscBar.paintFree();
    },
    freeRange: function (v) { if (v === undefined) return free; free = !!v; store('set', 'gsc.free.v1', free ? '1' : '0'); this.refreshAll(); return free; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
