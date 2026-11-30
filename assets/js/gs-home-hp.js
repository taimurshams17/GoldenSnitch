/* Golden Snitch — home magic layer: injects the castle gate, classrooms and owl-post CTA into the home page. */
(function(){'use strict';
var IMG='assets/images/hp/';
var MAP={'#4FD1B5':'#4FB88B','#6FB1F7':'#7F9FE0','#F58F6F':'#D9705F','#B197FA':'#A98BE6','#F6C453':'#E9C77B','#8BD17C':'#8DBB7A'};
function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild}
function build(){
 var gate=el('<section class="hp-gate" aria-label="Welcome"><div class="hp-sky"></div><div class="hp-fly" aria-hidden="true"><img class="hp-snitch" src="'+IMG+'snitch.svg" alt="" decoding="async"></div><img class="hp-castle" src="'+IMG+'castle.svg" alt="" loading="lazy" decoding="async"><div class="hp-gate-copy hp-rise"><span class="hp-eye">The Great Hall of Science</span><h2 class="hp-h2">যেখানে বিজ্ঞান হয়ে ওঠে জাদু</h2><p class="hp-lead">পদার্থবিজ্ঞান, রসায়ন আর উচ্চতর গণিত — তিনটি ক্লাসরুমের দরজা খোলা। যেটা খুশি বেছে নিন, বাকিটা সিমুলেশন আর গেম সামলে নেবে।</p></div></section>');
 var cls=el('<section class="hp-classes" aria-label="Classrooms"><div class="hp-sec-head hp-rise"><span class="hp-eye">Magic of Science</span><h2 class="hp-h2">তিনটি ক্লাসরুম, এক জাদুর জগৎ</h2></div><div class="hp-class-grid">'
 +card('hp-c-phy','telescope.svg','Astronomy Tower','পদার্থবিজ্ঞান','গতি, বল, তরঙ্গ আর আলো — নিজে চালিয়ে দেখুন কীভাবে কাজ করে।')
 +card('hp-c-chem','cauldron.svg','Potions Classroom','রসায়ন','বিক্রিয়া, মৌল আর দ্রবণ — ফুটন্ত কড়াইয়ের মতোই জীবন্ত।')
 +card('hp-c-math','crystal.svg','Arithmancy Chamber','উচ্চতর গণিত','ফাংশন, ক্যালকুলাস আর গ্রাফ — চলক বদলান, রেখা নাচবে।')
 +'</div></section>');
 var owl=el('<section class="hp-owl hp-rise" aria-label="Get started"><div class="hp-owl-card"><div class="hp-owl-copy"><span class="hp-eye">Owl post</span><h2>আপনার চিঠি এসে গেছে!</h2><p>আজই শুরু করুন — প্রথম সিমুলেশন চালান, একটা কুইজ দিন, আর দেখুন অগ্রগতি কীভাবে জমে ওঠে।</p><div class="hp-btns"><a class="hp-btn pri" href="#/lab">যাত্রা শুরু করুন →</a><a class="hp-btn" href="#/account/signup">অ্যাকাউন্ট খুলুন</a></div></div><div class="hp-owl-art"><img src="'+IMG+'owl.svg" alt="" loading="lazy" decoding="async"></div></div></section>');
 return [gate,cls,owl]}
function card(c,img,sm,t,p){return '<div class="hp-class hp-rise '+c+'"><img src="'+IMG+img+'" alt="" loading="lazy" decoding="async"><small>'+sm+'</small><h3>'+t+'</h3><p>'+p+'</p></div>'}
function recolor(){document.querySelectorAll('.hx-home [style*="--pc"]').forEach(function(n){var s=n.getAttribute('style');var r=s.replace(/#[0-9a-fA-F]{6}/g,function(m){return MAP[m.toUpperCase()]||m});if(r!==s)n.setAttribute('style',r)})}
var io;function reveal(root){
 var items=root.querySelectorAll('.hp-rise:not(.in)');
 if(!('IntersectionObserver' in window)){items.forEach(function(n){n.classList.add('in')});return}
 io=io||new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 items.forEach(function(n,i){n.style.transitionDelay=(n.classList.contains('hp-class')?(i%3)*90:0)+'ms';io.observe(n)})}
function fixTour(){/* keep the tour box one height for every tab so the page below never jumps */
 var box=document.querySelector('.hx-panels');if(!box)return;box.style.minHeight='';
 var tabs=[].slice.call(document.querySelectorAll('.hx-tab')),on=document.querySelector('.hx-tab.is-on'),max=0;
 tabs.forEach(function(tb){tb.click();max=Math.max(max,Math.ceil(box.getBoundingClientRect().height))});
 if(on)on.click();
 if(max)box.style.minHeight=max+'px';
 if(window.ResizeObserver&&!box.__hpRo){box.__hpRo=1;new ResizeObserver(function(){var h=Math.ceil(box.getBoundingClientRect().height),m=parseFloat(box.style.minHeight)||0;if(h>m+1)box.style.minHeight=h+'px'}).observe(box)}}
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(fixTour,200)});
function decorate(){
 var app=document.getElementById('app');if(!app)return;
 var hero=app.querySelector(':scope > .sci'),hx=app.querySelectorAll(':scope > .hx-home');
 if(!hero||!hx.length||app.querySelector('.hp-gate'))return;
 var p=build();hero.after(p[0]);p[0].after(p[1]);
 var tail=hx[hx.length-1];if(hx.length>1)app.insertBefore(p[2],tail);else tail.after(p[2]);
 recolor();reveal(app);setTimeout(fixTour,120);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fixTour)}
var t;function sched(){clearTimeout(t);t=setTimeout(decorate,60)}
function start(){var app=document.getElementById('app');if(!app)return;new MutationObserver(sched).observe(app,{childList:true});decorate()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
