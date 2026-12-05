/* Golden Snitch v160 — nav bar: tightens the glass when the page scrolls */
(function(){
  var h=document.querySelector('body>header');if(!h)return;
  h.classList.add('gs-nav');
  var ticking=false;
  function sync(){ticking=false;h.classList.toggle('is-scrolled',(window.scrollY||document.documentElement.scrollTop||0)>12)}
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(sync)}},{passive:true});
  sync();
})();
