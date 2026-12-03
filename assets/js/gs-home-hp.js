/* Golden Snitch — compact classroom section. Placed after onboarding and before the interactive tour. */
(function () {
  'use strict';
  var IMG = 'assets/images/hp/';

  function build() {
    var section = document.createElement('section');
    section.className = 'hp-classes';
    section.setAttribute('aria-labelledby', 'hpClassesTitle');
    section.innerHTML =
      '<div class="hp-sec-head"><span class="hp-eye">Magic of Science</span>' +
      '<h2 class="hp-h2" id="hpClassesTitle">তিনটি ক্লাসরুম, এক জাদুর জগৎ</h2></div>' +
      '<div class="hp-class-grid">' +
      card('hp-c-phy', 'telescope.svg', 'Astronomy Tower', 'পদার্থবিজ্ঞান', 'গতি, বল, তরঙ্গ আর আলো — নিজে চালিয়ে দেখুন কীভাবে কাজ করে।') +
      card('hp-c-chem', 'cauldron.svg', 'Potions Classroom', 'রসায়ন', 'বিক্রিয়া, মৌল আর দ্রবণ — পরীক্ষা করে ধারণা পরিষ্কার করুন।') +
      card('hp-c-math', 'crystal.svg', 'Arithmancy Chamber', 'উচ্চতর গণিত', 'ফাংশন, ক্যালকুলাস আর গ্রাফ — চলক বদলে ফলাফল দেখুন।') +
      '</div>';
    return section;
  }

  function card(className, image, subtitle, title, description) {
    return '<article class="hp-class ' + className + '">' +
      '<img src="' + IMG + image + '" alt="" loading="lazy" decoding="async">' +
      '<small>' + subtitle + '</small><h3>' + title + '</h3><p>' + description + '</p></article>';
  }

  function recolor(home) {
    var map = {'#4FD1B5':'#4FB88B','#6FB1F7':'#7F9FE0','#F58F6F':'#D9705F','#B197FA':'#A98BE6','#F6C453':'#E9C77B','#8BD17C':'#8DBB7A'};
    home.querySelectorAll('[style*="--pc"]').forEach(function (node) {
      var style = node.getAttribute('style') || '';
      node.setAttribute('style', style.replace(/#[0-9a-fA-F]{6}/g, function (color) { return map[color.toUpperCase()] || color; }));
    });
  }

  var activePanels = null;
  function stabilizeTour() {
    var box = activePanels;
    if (!box || !box.isConnected) return;
    var panels = box.querySelectorAll('.hx-panel'), maxHeight = 0;
    panels.forEach(function (panel) {
      var wasHidden = panel.hidden;
      var old = {position:panel.style.position, visibility:panel.style.visibility, inset:panel.style.inset, width:panel.style.width, pointerEvents:panel.style.pointerEvents};
      panel.hidden = false;
      panel.style.position = 'absolute'; panel.style.visibility = 'hidden'; panel.style.inset = '0 auto auto 0'; panel.style.width = '100%'; panel.style.pointerEvents = 'none';
      maxHeight = Math.max(maxHeight, panel.scrollHeight);
      panel.style.position = old.position; panel.style.visibility = old.visibility; panel.style.inset = old.inset; panel.style.width = old.width; panel.style.pointerEvents = old.pointerEvents;
      panel.hidden = wasHidden;
    });
    if (maxHeight) box.style.minHeight = Math.ceil(maxHeight) + 'px';
  }

  var resizeTimer = 0;
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(stabilizeTour, 160); }, {passive:true});

  function decorate() {
    var app = document.getElementById('app');
    if (!app || app.querySelector('.hp-classes')) return;
    var home = app.querySelector(':scope > .hx-home');
    if (!home || !home.querySelector('.hx-onb')) return;
    var onboarding = home.querySelector('.hx-onb');
    onboarding.after(build());
    recolor(home);
    activePanels = home.querySelector('.hx-panels');
    requestAnimationFrame(stabilizeTour);
  }

  function start() {
    var app = document.getElementById('app');
    if (!app) return;
    var observer = new MutationObserver(function () {
      if (!app.querySelector(':scope > .hx-home')) activePanels = null;
      decorate();
    });
    observer.observe(app, { childList: true });
    decorate();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
