/* Golden Snitch v122 — Simulation finder: premium search bar + chapter dropdown for the Simulation tab.
   Works on top of the rendered catalog (.lab-subject-group per chapter). No data is changed; cards are only shown/hidden. */
(function () {
  'use strict';
  var SUBJ = { phy: 'পদার্থবিজ্ঞান', chem: 'রসায়ন', math: 'উচ্চতর গণিত' };
  var BN = '০১২৩৪৫৬৭৮৯';
  function bn(n) { return String(n).replace(/\d/g, function (d) { return BN[d]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var ICON_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
  var ICON_BOOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5z"/><path d="M20 5.5C20 4.7 19.3 4 18.5 4H13v15h5.5c.8 0 1.5-.7 1.5-1.5z"/></svg>';
  var ICON_CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  function mount(root) {
    var page = (root || document).querySelector('.lab-page');
    if (!page || page.querySelector('.sim-finder')) return;
    var chooser = page.querySelector('#labSubjectChooser');
    if (!chooser) return;

    /* ---- read the catalog from the DOM ---- */
    var groups = Array.prototype.map.call(page.querySelectorAll('.lab-subject-group[data-lab-group]'), function (g) {
      var panel = g.closest('[data-lab-panel]'), h = g.querySelector('.subh');
      var name = h ? (h.firstChild ? h.firstChild.textContent : h.textContent).trim() : '';
      var small = h && h.querySelector('small');
      var cards = Array.prototype.slice.call(g.querySelectorAll('.sx-card, .lab-sim-card'));
      var sub = panel ? panel.getAttribute('data-lab-panel') : '';
      cards.forEach(function (c) { c._t = norm(c.textContent + ' ' + name + ' ' + (SUBJ[sub] || '')); });
      return { el: g, key: g.getAttribute('data-lab-group'), sub: sub, name: name, cards: cards, small: small, smallOrig: small ? small.textContent : '' };
    });
    if (!groups.length) return;
    var total = groups.reduce(function (n, g) { return n + g.cards.length; }, 0);

    /* ---- build the bar ---- */
    var opts = '<option value="">সব অধ্যায় (' + bn(total) + 'টি)</option>';
    ['phy', 'chem', 'math'].forEach(function (k) {
      var gs = groups.filter(function (g) { return g.sub === k; });
      if (!gs.length) return;
      opts += '<optgroup label="' + esc(SUBJ[k]) + '">' + gs.map(function (g) {
        return '<option value="' + esc(g.key) + '">' + esc(g.name) + ' (' + bn(g.cards.length) + ')</option>';
      }).join('') + '</optgroup>';
    });

    var bar = document.createElement('section');
    bar.className = 'sim-finder';
    bar.setAttribute('aria-label', 'সিমুলেশন খুঁজুন');
    bar.innerHTML =
      '<div class="sim-finder-row">' +
        '<label class="sim-search"><span class="sim-ico">' + ICON_SEARCH + '</span>' +
          '<input type="search" id="simSearch" autocomplete="off" enterkeyhint="search" spellcheck="false" placeholder="সিমুলেশন খুঁজুন… যেমন: ভেক্টর, ক্যালিপার্স" aria-label="সিমুলেশন সার্চ">' +
          '<button type="button" class="sim-clear" aria-label="সার্চ মুছুন" hidden>✕</button></label>' +
        '<label class="sim-chapter"><span class="sim-ico">' + ICON_BOOK + '</span>' +
          '<select id="simChapter" aria-label="অধ্যায় বেছে নিন">' + opts + '</select>' +
          '<span class="sim-chev">' + ICON_CHEV + '</span></label>' +
      '</div>' +
      '<div class="sim-meta"><span class="sim-count" role="status" aria-live="polite"></span>' +
        '<button type="button" class="sim-reset" hidden>ফিল্টার মুছুন</button></div>';
    chooser.parentNode.insertBefore(bar, chooser.nextSibling);

    var empty = document.createElement('div');
    empty.className = 'sim-empty'; empty.hidden = true;
    empty.innerHTML = '<span aria-hidden="true">🔭</span><b>কোনো সিমুলেশন পাওয়া যায়নি</b><small>অন্য শব্দ লিখে বা অন্য অধ্যায় বেছে দেখুন।</small>';
    var host = page.querySelector('#lbg');
    if (host) host.parentNode.insertBefore(empty, host.nextSibling);

    var input = bar.querySelector('#simSearch'), sel = bar.querySelector('#simChapter'),
        clear = bar.querySelector('.sim-clear'), reset = bar.querySelector('.sim-reset'),
        count = bar.querySelector('.sim-count');
    var syncing = false;

    function apply() {
      var q = norm(input.value), g = sel.value, active = !!(q || g), shown = 0;
      page.classList.toggle('sim-filtering', !!q);
      groups.forEach(function (gr) {
        var inChapter = !g || gr.key === g, n = 0;
        gr.cards.forEach(function (c) {
          var ok = inChapter && (!q || c._t.indexOf(q) >= 0);
          c.classList.toggle('sim-hide', !ok);
          if (ok) n++;
        });
        gr.el.classList.toggle('sim-hide', active && !n);
        if (gr.small) gr.small.textContent = active ? bn(n) + 'টি' : gr.smallOrig;
        shown += n;
      });
      clear.hidden = !q; reset.hidden = !active;
      count.innerHTML = active ? '<b>' + bn(shown) + '</b>টি সিমুলেশন পাওয়া গেছে' : '<b>' + bn(total) + '</b>টি সিমুলেশন · সার্চ করুন বা অধ্যায় বেছে নিন';
      empty.hidden = !(active && !shown);
      bar.classList.toggle('on', active);
    }

    input.addEventListener('input', apply);
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { input.value = ''; apply(); } if (e.key === 'Enter') input.blur(); });
    clear.addEventListener('click', function () { input.value = ''; apply(); input.focus(); });
    reset.addEventListener('click', function () { input.value = ''; sel.value = ''; apply(); });
    sel.addEventListener('change', function () {
      var gr = groups.filter(function (x) { return x.key === sel.value; })[0];
      if (gr) {
        var tab = page.querySelector('[data-lab-subject="' + gr.sub + '"]');
        if (tab && !tab.classList.contains('on')) { syncing = true; tab.click(); syncing = false; }
      }
      apply();
      if (gr && !input.value) { var t = page.querySelector('#lbg'); if (t && t.scrollIntoView) { try { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { t.scrollIntoView(); } } }
    });
    /* switching subject tab / show-all by hand clears a chapter pick (it may belong to another subject) */
    Array.prototype.forEach.call(page.querySelectorAll('[data-lab-subject], #labShowAll'), function (b) {
      b.addEventListener('click', function () { if (syncing) return; if (sel.value) { sel.value = ''; apply(); } });
    });
    apply();
  }

  window.CL_SIM_FINDER = { mount: mount };
})();
