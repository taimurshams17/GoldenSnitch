/* Golden Snitch v123 — one premium layout for every simulation.
   Order inside the main box: simulation → control panel → compact data → notes.
   The sims are built by many different scripts, so this file does not rewrite them;
   it only tags their blocks into zones and lets CSS (sim-shell-v123.css) order them. */
(function () {
  'use strict';
  var Z_LABEL = { 1: 'সিমুলেশন', 2: 'কন্ট্রোল প্যানেল', 3: 'তথ্য ও উপাত্ত' };

  /* intro blocks repeat the title/description that now sit above the box */
  var INTRO = '.sim-intro,.fl-intro,.metrology-intro,.addsim-head,.pmx-intro,.mi-head,.physics-lab-guide-head,.sim-explorer-intro';
  /* wrappers that only group things: let their children join the parent flow */
  var FLATTEN = '.sim-explorer-layout,.sim-explorer-main,.pl74-side,.pl74-form,.pl74-main,.pl74,.mi-main-grid,.wet-test-ui,.formula-lab,.metrology-lab,.pmx';
  var VISUAL = '.motion-stage,.fl-visual,.metrology-stage,.sim-explorer-visual,.pl74-viz,canvas,figure,.mi-stage,.mi-visual,.mi-canvas-panel';
  var CTRL = '.ctl,.chips,.fl-controls,.metrology-controls,.metrology-toolbar,.metrology-samples,.sim-explorer-controls,.pl74-presets,.pl74-grp,.sim-actions,.mi-mode-row,.mi-adjust-panel,.wet-workbench,.lens-controls-host,.mirror-controls-host,.sim-explorer-presets,.physics-lab-guide';
  var DATA = 'dl.ro,.ro,.physics-model-stats,.fl-results,.metrology-readings,.sim-explorer-metrics,.pl74-res,.pl74-status,.sim-explorer-formula,.mi-learning-panel,.mi-compare-panel,.wet-inference,.sim-observation-panel';

  function isIconSvg(el) {
    var r = el.getBoundingClientRect();
    return r.width && r.width < 40 && r.height < 40;
  }
  function hasVisual(el) {
    var list = el.querySelectorAll('canvas,svg'), i;
    for (i = 0; i < list.length; i++) if (!isIconSvg(list[i])) return true;
    return false;
  }
  function hasControl(el) { return !!el.querySelector('input,select,textarea,button'); }

  function looksLikeStats(el) {
    var k = el.children, i, t;
    if (k.length < 2 || k.length > 18) return false;
    for (i = 0; i < k.length; i++) {
      t = (k[i].textContent || '').trim();
      if (!t || t.length > 52 || k[i].querySelector('input,select,button,canvas,svg,p,ul,ol')) return false;
    }
    return true;
  }

  function zoneOf(el) {
    if (el.classList.contains('pmh-modes')) return -1; /* v125 mode chooser sits on top by itself */
    if (el.matches(INTRO)) return 0;
    if (el.id === 'mobileSimControlJump') return 0;
    if (el.classList.contains('gsc-toolbar')) return -1; /* v124 toolbar positions itself */
    if (el.matches('p.sim-explorer-footnote,.wet-safety,.fl-note,.fl-caveat,.lens-note,p.hint,p.mutt,.metrology-formula,.metrology-challenge,.pl74-steps,.mechanism-card,.iso-card')) return 4;
    if (el.matches(DATA)) return 3;
    if (el.matches(CTRL) && !el.matches('canvas,figure')) return 2;
    var v = el.matches(VISUAL) || hasVisual(el), c = hasControl(el);
    if (v && !c) return 1;
    if (v && c) return el.getBoundingClientRect().height > 150 ? 1 : 2;
    if (!v && !c && looksLikeStats(el)) { el.classList.add('gs-statgrid'); return 3; }
    if (c) return 2;
    return /stat|result|readout|metric|reading|output/i.test(el.className || '') ? 3 : 4;
  }

  function findContainer(root) {
    var cur = root, guard = 0;
    while (guard++ < 8) {
      var kids = Array.prototype.filter.call(cur.children, function (k) {
        return k.id !== 'mobileSimControlJump' && !k.classList.contains('gs-zl');
      });
      if (kids.length !== 1) break;
      var only = kids[0];
      if (only.tagName === 'DIV' || only.tagName === 'SECTION') cur = only; else break;
    }
    return cur;
  }

  function flatten(container, struct) {
    var queue = [container], node;
    struct.push(container);
    while (queue.length) {
      node = queue.shift();
      Array.prototype.forEach.call(node.children, function (k) {
        if (k.matches(FLATTEN)) { k.classList.add('gs-flat'); struct.push(k); queue.push(k); }
      });
    }
  }

  function items(container) {
    var out = [];
    (function walk(node) {
      Array.prototype.forEach.call(node.children, function (k) {
        if (k.classList.contains('gs-zl')) return;
        if (k.classList.contains('gs-flat')) walk(k); else out.push(k);
      });
    })(container);
    return out;
  }


  /* Task / goal text that sims print inside the box moves to the guide below the box. */
  var TASK_SRC = '.sim-intro,.fl-intro,.pmx-intro,.metrology-intro,.addsim-head p,.sim-explorer-mission,.mi-head p';
  function moveTask(root) {
    var page = root.closest('.gs-sim-page'); if (!page) return;
    var guide = page.querySelector('.gs-sim-guide'); if (!guide) return;
    var texts = [], seenT = {};
    Array.prototype.forEach.call(root.querySelectorAll(TASK_SRC), function (n) {
      var cl = n.cloneNode(true);
      Array.prototype.forEach.call(cl.querySelectorAll('h1,h2,h3,h4,.sim-explorer-label,.pmx-kicker,svg'), function (x) { x.remove(); });
      var t = (cl.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length > 12 && !seenT[t]) { seenT[t] = 1; texts.push(t); }
    });
    var card = guide.querySelector('.gs-sim-task');
    if (!texts.length) { if (card) card.remove(); return; }
    if (!card) {
      card = document.createElement('article');
      card.className = 'sim-copy-guide gs-sim-task';
      card.innerHTML = '<span class="sim-copy-kicker">পরীক্ষার কাজ</span><p></p>';
      guide.insertBefore(card, guide.firstChild);
    }
    var txt = texts.join(' ');
    var pEl = card.querySelector('p');
    if (pEl.textContent !== txt) pEl.textContent = txt;
  }

  function organize(root) {
    var container = findContainer(root);
    var struct = [root];
    if (container !== root) { var q = container; while (q && q !== root) { struct.push(q); q = q.parentElement; } }
    /* remove old labels before re-tagging */
    Array.prototype.forEach.call(root.querySelectorAll('.gs-zl'), function (n) { n.remove(); });
    flatten(container, struct);
    container.classList.add('gs-zone-flow');
    root.classList.add('gs-sim-root');
    var seen = {};
    items(container).forEach(function (el) {
      var z = zoneOf(el);
      if (z < 0) return;
      el.classList.remove('gs-z0', 'gs-z1', 'gs-z2', 'gs-z3', 'gs-z4');
      el.classList.add('gs-z' + z);
      if (z >= 1 && z <= 3 && !seen[z]) {
        seen[z] = el;
      }
    });
    container.classList.toggle('gs-noviz', !seen[1]);
    [1, 2, 3].forEach(function (z) {
      var first = seen[z];
      if (!first || z === 1 || !seen[1]) return; /* the simulation itself needs no caption */
      var lab = document.createElement('div');
      lab.className = 'gs-zl gs-zl' + z;
      lab.setAttribute('aria-hidden', 'true');
      lab.textContent = Z_LABEL[z];
      first.parentNode.insertBefore(lab, first);
    });
    moveTask(root);
    root.__gsStruct = struct;
    root.__gsContainer = container;
    if (window.GSControls) { try { window.GSControls.enhance(root); } catch (e) { if (window.console) console.error(e); } }
  }

  var observer = null, timer = 0, current = null;
  function attach(root) {
    if (observer) { observer.disconnect(); observer = null; }
    current = root;
    organize(root);
    observer = new MutationObserver(function (list) {
      var st = root.__gsStruct || [], hit = false, i;
      for (i = 0; i < list.length && !hit; i++) {
        if (st.indexOf(list[i].target) > -1) {
          var added = list[i].addedNodes, j;
          for (j = 0; j < added.length; j++) if (!(added[j].classList && (added[j].classList.contains('gs-zl') || added[j].classList.contains('gsc-toolbar') || added[j].classList.contains('gsc-ui')))) { hit = true; break; }
          if (!hit && list[i].removedNodes.length && !added.length) {
            var rem = list[i].removedNodes, k; for (k = 0; k < rem.length; k++) if (!(rem[k].classList && (rem[k].classList.contains('gs-zl') || rem[k].classList.contains('gsc-toolbar')))) { hit = true; break; }
          }
        }
      }
      if (!hit) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!root.isConnected) return;
        observer.disconnect();
        organize(root);
        observer.observe(root, { childList: true, subtree: true });
      }, 60);
    });
    observer.observe(root, { childList: true, subtree: true });
  }

  function scan() {
    var page = document.querySelector('.gs-sim-page');
    if (!page) { if (observer) { observer.disconnect(); observer = null; current = null; } return; }
    var root = page.querySelector('#sim, #gm');
    if (!root || !root.children.length) return;
    if (current === root && root.classList.contains('gs-sim-root')) return;
    attach(root);
    /* layout settles one frame later (canvases size themselves) — tag again once */
    setTimeout(function () { if (root.isConnected) organize(root); }, 350);
  }

  function boot() {
    var app = document.getElementById('app') || document.body;
    new MutationObserver(function () { scan(); }).observe(app, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () { setTimeout(scan, 60); });
    scan();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
