/* Golden Snitch intro — silent, ~6.5 s: starry night -> castle -> emblem + title + tagline, then enters the site automatically.
   Skippable at every stage (button or Escape). No sound, no Enter button. */
(function(){'use strict';
var el=document.getElementById('clIntro'),root=document.documentElement;
if(!el||root.classList.contains('intro-seen')){if(el&&el.parentNode)el.parentNode.removeChild(el);return}
var done=false,timers=[],mq=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,small=innerWidth<=640,k=small?.5:.6;
root.classList.add('intro-on');el.style.setProperty('--k',k);
function stage(n){el.setAttribute('data-st',n);for(var i=1;i<=n;i++)el.classList.add('s'+i)}
function prepaint(){/* v150: reveal the page layers UNDER the (still almost opaque) intro so the hero castle image is rasterised before the intro leaves */if(!root.classList.contains('intro-prepaint')){root.classList.add('intro-prepaint');finish._p=Date.now()}}
function finish(){if(done)return;prepaint();/* v150: hold until hero image decoded AND painted at least ~2 frames under the intro (max ~2.5s) */if(Date.now()-finish._p<220||(window.__heroReady===false&&Date.now()-finish._p<2500)){setTimeout(finish,60);return}done=true;timers.forEach(clearTimeout);
root.classList.add('intro-leaving');el.classList.add('cli-out');
setTimeout(function(){root.classList.remove('intro-on','intro-leaving','intro-prepaint');root.classList.add('intro-seen');
if(el.parentNode)el.parentNode.removeChild(el);try{dispatchEvent(new Event('cl-intro-done'))}catch(e){}},mq?50:(small?480:700))}
var sk=document.getElementById('gsSkip');if(sk)sk.addEventListener('click',finish);
document.addEventListener('keydown',function(e){if(!done&&e.key==='Escape')finish()});
if(mq){el.classList.add('rm');stage(6);timers.push(setTimeout(finish,1600))}
else{/* ms: sky, castle, title (stages 2-4 belonged to the removed owl/letter/train scenes) */
[[0,1],[150,5],[small?1300:1500,6],[small?4900:2600,'pp']].forEach(function(p){timers.push(setTimeout(function(){if(p[1]==='pp')prepaint();else stage(p[1])},p[0]))});
timers.push(setTimeout(finish,small?5700:7100))}/* v158: +1s end hold (was 4700/6100); v2: 1.3s shorter hold on the title scene (was 6800/7400) */
timers.push(setTimeout(finish,20000));
})();
