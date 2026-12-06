/* GOLDEN SNITCH magic layer — original SVG artwork: castle hero, themed page banners, floating candles,
   flying Golden Snitch, gold dust, wand-sparkle cursor, themed nav icons. Visual only. */
(function(){'use strict';
var D=document,R=D.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,SM=innerWidth<900;
function rnd(s){var x=Math.sin(s*9301+49297)*233280;return x-Math.floor(x)}
var G='#C5A15C',C='#F5DB9C';
/* ---------- Castle scene ---------- */
function castle(){
 var t=[[40,46,120,34],[96,34,170,30],[140,60,100,0],[200,40,200,38],[250,52,140,30],[310,30,230,44],[350,64,120,0],[420,38,190,34],[470,50,150,28],[530,34,110,0],[570,44,175,36],[630,36,130,28]],o='',w='';
 t.forEach(function(a,i){var x=a[0],ww=a[1],h=a[2],rh=a[3],y=330-h;
  o+='<rect x="'+x+'" y="'+y+'" width="'+ww+'" height="'+h+'"/>';
  if(rh)o+='<polygon points="'+(x-4)+','+y+' '+(x+ww/2)+','+(y-rh*1.7)+' '+(x+ww+4)+','+y+'"/>';
  else for(var k=0;k<ww;k+=12)o+='<rect x="'+(x+k)+'" y="'+(y-7)+'" width="7" height="7"/>';
  for(var j=0;j<Math.floor(h/26);j++){if(rnd(i*7+j)>.38){var wx=x+8+rnd(i+j*3)*(ww-20),wy=y+12+j*24;
   w+='<rect class="gs-win" style="animation-delay:'+(rnd(i*j+2)*4).toFixed(2)+'s" x="'+wx.toFixed(1)+'" y="'+wy+'" width="6" height="10" rx="3"/>'}}});
 var st='';for(var s=0;s<46;s++)st+='<circle cx="'+(rnd(s)*700).toFixed(0)+'" cy="'+(rnd(s+90)*200).toFixed(0)+'" r="'+(rnd(s+5)*1.4+.4).toFixed(1)+'" class="gs-tw" style="animation-delay:'+(rnd(s)*5).toFixed(1)+'s"/>';
 return '<svg viewBox="0 0 700 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050912"/><stop offset=".55" stop-color="#16294a"/><stop offset="1" stop-color="#5a3a52"/></linearGradient><radialGradient id="gsMoon"><stop offset="0" stop-color="#fffbe8"/><stop offset=".6" stop-color="#F5DB9C"/><stop offset="1" stop-color="#F5DB9C" stop-opacity="0"/></radialGradient><linearGradient id="gsLake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2b48"/><stop offset="1" stop-color="#070b14"/></linearGradient></defs>'
 +'<rect width="700" height="420" fill="url(#gsSky)"/><g fill="#F5DB9C">'+st+'</g>'
 +'<circle cx="540" cy="90" r="90" fill="url(#gsMoon)" opacity=".55"/><circle cx="540" cy="90" r="34" fill="#fff6d6"/><circle cx="528" cy="82" r="6" fill="#E9DABC" opacity=".6"/><circle cx="552" cy="100" r="8" fill="#E9DABC" opacity=".5"/>'
 +'<path d="M0 300 Q120 250 240 290 T480 280 T700 300 V340 H0Z" fill="#0b1322"/>'
 +'<g fill="#0a0f1c" stroke="#0a0f1c">'+o+'</g><g fill="#F5DB9C">'+w+'</g>'
 +'<g fill="#0a0f1c"><path d="M0 330H700V420H0Z" fill="url(#gsLake)"/></g>'
 +'<g opacity=".28" transform="translate(0,660) scale(1,-1)" fill="#F5DB9C"><rect x="330" y="300" width="50" height="3"/><rect x="100" y="304" width="90" height="2"/><rect x="480" y="302" width="60" height="2"/></g>'
 +'<path d="M0 335 Q175 322 350 336 T700 332" stroke="#F5DB9C" stroke-opacity=".15" fill="none"/>'
 +'<g class="gs-owl" fill="#050912"><path d="M0 0 q14-12 28 0 q-14-4-28 0z" transform="translate(0,0)"/></g>'
 +'<g class="gs-bat" fill="#050912"><path d="M0 0 q8-9 16 0 q-8-3-16 0z"/></g><g class="gs-bat b2" fill="#050912"><path d="M0 0 q8-9 16 0 q-8-3-16 0z"/></g>'
 +'<rect class="gs-mist" x="-50" y="300" width="800" height="60" fill="#8fa3c8" opacity=".12"/></svg>'}
/* ---------- Banner scenes (per environment) ---------- */
var BN={
 tower:['Astronomy Tower','Physics \u00b7 stars, orbits & motion',function(){var s='';for(var i=0;i<30;i++)s+='<circle class="gs-tw" cx="'+(rnd(i)*600)+'" cy="'+(rnd(i+3)*110)+'" r="'+(rnd(i+9)*1.3+.4)+'" fill="#F5DB9C" style="animation-delay:'+(rnd(i)*4)+'s"/>';
  return '<rect width="600" height="150" fill="#0a1430"/>'+s+'<circle cx="470" cy="55" r="26" fill="#fff6d6"/><path d="M60 150V90l40-30 40 30v60z" fill="#08101f"/><g stroke="'+C+'" stroke-width="3" fill="none"><path d="M200 140l70-55M262 82l16-10"/><circle cx="196" cy="143" r="5"/></g><g stroke="'+G+'" fill="none" opacity=".6"><ellipse cx="330" cy="80" rx="80" ry="22" transform="rotate(-18 330 80)"/><circle cx="395" cy="66" r="5" fill="'+C+'"/></g>'}],
 potions:['Potions Classroom','Chemistry \u00b7 reactions & compounds',function(){var b='';for(var i=0;i<14;i++)b+='<circle class="gs-bub" cx="'+(250+rnd(i)*70)+'" cy="'+(95-rnd(i+4)*40)+'" r="'+(rnd(i+2)*5+2)+'" fill="none" stroke="#7ff0b8" style="animation-delay:'+(rnd(i)*3)+'s"/>';
  return '<rect width="600" height="150" fill="#0c1f18"/><rect y="104" width="600" height="46" fill="#241c17"/><path d="M230 112c-14-30 4-40 50-40h60c46 0 64 10 50 40z" fill="#1b1410" stroke="#b87333" stroke-width="3"/><path d="M236 96q94 18 188 0" stroke="#4be39a" stroke-width="6" fill="none"/>'+b+'<g stroke="#b87333" fill="rgba(95,214,160,.35)"><rect x="60" y="70" width="22" height="34" rx="6"/><rect x="92" y="58" width="18" height="46" rx="6" fill="rgba(197,161,92,.35)"/><rect x="480" y="66" width="26" height="38" rx="8" fill="rgba(160,90,200,.35)"/><rect x="520" y="76" width="18" height="28" rx="5"/></g>'}],
 arith:['Arithmancy Classroom','Higher Mathematics \u00b7 numbers & proof',function(){return '<rect width="600" height="150" fill="#2b2216"/><g stroke="'+G+'" fill="none" opacity=".85"><circle cx="300" cy="75" r="62"/><circle cx="300" cy="75" r="40" stroke-dasharray="4 5"/><path d="M300 13l54 94H246z"/><path d="M60 128h120M60 128v-90M60 128Q100 40 180 128" /><path d="M430 40h110M430 70h110M430 100h110M450 25v95M500 25v95"/></g><g fill="'+C+'" font-size="14" font-family="serif"><text x="296" y="30">\u03c0</text><text x="352" y="82">\u03a3</text><text x="238" y="112">\u222b</text><text x="466" y="58">7</text><text x="516" y="88">3</text></g>'}],
 library:['The Library','Student Hub \u00b7 tools, notes & plans',function(){var b='',cs=['#702B35','#162C4C','#315C48','#C5A15C','#4a3a2a'];for(var r=0;r<2;r++)for(var i=0;i<30;i++){b+='<rect x="'+(8+i*20)+'" y="'+(18+r*62)+'" width="'+(10+rnd(i+r*40)*9)+'" height="'+(40+rnd(i*2+r)*14)+'" fill="'+cs[Math.floor(rnd(i+r*7)*5)]+'" stroke="#00000055"/>'}return '<rect width="600" height="150" fill="#1c1510"/>'+b+'<rect y="76" width="600" height="5" fill="#3a2a1c"/><rect y="138" width="600" height="12" fill="#3a2a1c"/><g><rect x="540" y="96" width="10" height="34" fill="#F5DB9C"/><ellipse class="gs-flame" cx="545" cy="90" rx="5" ry="9" fill="#ffb84a"/></g>'}],
 common:['The Common Room','Study Space \u00b7 focus by the fireplace',function(){return '<rect width="600" height="150" fill="#1f140f"/><rect x="220" y="30" width="160" height="120" fill="#3a2a1c" stroke="#5b4430" stroke-width="4"/><rect x="246" y="62" width="108" height="88" fill="#0b0705"/><path class="gs-flame" d="M300 148c-30-20-8-40 0-62 8 22 30 42 0 62z" fill="#ff8a2a"/><path class="gs-flame" d="M300 148c-14-10-4-22 0-34 4 12 14 24 0 34z" fill="#ffd36a"/><rect x="70" y="92" width="80" height="58" rx="10" fill="#702B35"/><rect x="460" y="100" width="80" height="50" rx="8" fill="#315C48"/>'}],
 games:['The Game Room','Arcade \u00b7 puzzles, chess & the Snitch',function(){var k='';for(var i=0;i<12;i++)for(var j=0;j<3;j++)k+='<rect x="'+(i*50)+'" y="'+(90+j*20)+'" width="50" height="20" fill="'+((i+j)%2?'#C5A15C':'#141923')+'" opacity=".5"/>';
  return '<rect width="600" height="150" fill="#1b1220"/>'+k+'<g stroke="'+G+'" stroke-width="4" fill="none"><circle cx="90" cy="40" r="22"/><path d="M90 62v50M70 40h40" opacity=".0"/><circle cx="510" cy="55" r="26"/></g><g fill="'+C+'" stroke="#8a6d34"><circle cx="300" cy="60" r="16"/><path d="M286 56q-30-26-52-6q26 2 40 14zM314 56q30-26 52-6q-26 2-40 14z" fill="#E9DABC" opacity=".85"/></g><g fill="#0f0a14" stroke="'+G+'"><path d="M420 112h26l-4 -26 8-8-6-10h-22l-6 10 8 8z"/></g>'}],
 observatory:['The Observatory','Simulations & graphs \u00b7 see how nature moves',function(){return '<rect width="600" height="150" fill="#0a1430"/><g stroke="'+G+'" fill="none" opacity=".7"><ellipse cx="300" cy="80" rx="240" ry="50"/><ellipse cx="300" cy="80" rx="160" ry="30" transform="rotate(12 300 80)"/><path d="M40 140H560M300 10V140" stroke-opacity=".4"/></g><circle cx="300" cy="80" r="14" fill="'+C+'"/><circle cx="120" cy="70" r="7" fill="#7aa2ff"/><circle cx="470" cy="94" r="9" fill="#e07a5f"/>'}],
 exam:['Examination Hall','Quizzes & practice \u00b7 prove your mastery',function(){return '<rect width="600" height="150" fill="#2a1f14"/><rect x="190" y="14" width="220" height="122" rx="6" fill="#E9DABC" stroke="#8a6d34" stroke-width="3"/><g stroke="#8a6d34" opacity=".6"><path d="M210 44h180M210 66h180M210 88h140M210 110h100"/></g><path d="M440 20c40 20 60 60 50 120-22-30-30-60-50-120z" fill="#f2ece0" stroke="#8a6d34"/><path d="M440 20l50 120" stroke="#8a6d34"/>'}],
 cup:['The House Cup','Progress & rankings \u00b7 earn your place',function(){var h=[['#7F0909','#D3A625'],['#1A472A','#AAAAAA'],['#0E1A40','#946B2D'],['#ECB939','#222']],s='';h.forEach(function(c,i){var x=90+i*110;s+='<path d="M'+x+' 24h70v50q0 34-35 48-35-14-35-48z" fill="'+c[0]+'" stroke="'+c[1]+'" stroke-width="4"/><circle cx="'+(x+35)+'" cy="58" r="12" fill="'+c[1]+'"/>'});return '<rect width="600" height="150" fill="#1a1318"/>'+s+'<g fill="'+C+'" stroke="#8a6d34"><path d="M520 30h40v24q0 22-20 26-20-4-20-26z"/><rect x="532" y="82" width="16" height="22"/><rect x="520" y="104" width="40" height="8"/></g>'}],
 hall:['The Great Hall','Welcome back \u00b7 your journey continues',function(){var c='';for(var i=0;i<9;i++){var x=40+i*66;c+='<g><rect x="'+x+'" y="'+(30+rnd(i)*40)+'" width="8" height="28" fill="#F5DB9C"/><ellipse class="gs-flame" cx="'+(x+4)+'" cy="'+(24+rnd(i)*40)+'" rx="4" ry="8" fill="#ffb84a"/></g>'}return '<rect width="600" height="150" fill="#0f1524"/><g fill="#702B35"><path d="M30 0h60v90l-30-14-30 14z"/><path d="M510 0h60v90l-30-14-30 14z"/></g>'+c+'<path d="M0 150V120Q300 90 600 120V150z" fill="#241C17"/>'}]
};
function isRoomDetail(){
 var hash=(location.hash||'#/').replace(/^#\/?/,'').split('?')[0],parts=hash.split('/').filter(Boolean),root=parts[0]||'';
 /* Room banners belong to the catalog pages only, not to an opened simulation, game, quiz or graph. */
 return ((root==='lab'||root==='play'||root==='graphs')&&parts.length>1)||root==='quiz';
}
/* v183: same hash->environment mapping as gs-world.js, so the banner is correct the instant the page renders (hashchange order no longer matters) */
function envNow(){var h=(location.hash||'#/').toLowerCase(),e='hall';
 if(/chapter-list\/phy|physics/.test(h))e='tower';else if(/chapter-list\/chem|chemistry/.test(h))e='potions';
 else if(/chapter-list\/math|higher/.test(h))e='arith';
 else if(/#\/(hub|reference|solver|shortcuts|mistakes)/.test(h))e='library';
 else if(/#\/study-space/.test(h))e='common';
 else if(/#\/play/.test(h))e='games';
 else if(/#\/lab|#\/graphs/.test(h))e='observatory';
 else if(/#\/quiz/.test(h))e='exam';
 else if(/#\/(progress|analytics|leaderboard)/.test(h))e='cup';
 if(R.getAttribute('data-gs-env')!==e)R.setAttribute('data-gs-env',e)}
function banner(){var a=D.getElementById('app');if(!a)return;envNow();
 var old=a.querySelector(':scope > .gs-banner');
 if(a.getAttribute('data-page')==='home'||isRoomDetail()){if(old)old.remove();return;}
 var e=R.getAttribute('data-gs-env')||'hall',b=BN[e]||BN.hall;
 if(old&&old.getAttribute('data-e')===e)return;if(old)old.remove();
 var d=D.createElement('div');d.className='gs-banner';d.setAttribute('data-e',e);
 d.innerHTML='<svg viewBox="0 0 600 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+b[2]()+'</svg><div class="gs-bt"><span class="gs-bk">GOLDEN SNITCH</span><b>'+b[0]+'</b><small>'+b[1]+'</small></div>';
 a.insertBefore(d,a.firstChild)}
function hero(){var art=D.querySelector('#app .sci-art');if(!art||art.querySelector('.gs-castle'))return;
 var c=D.createElement('div');c.className='gs-castle';c.innerHTML=castle();art.insertBefore(c,art.firstChild);art.classList.add('gs-hasc')}
/* ---------- Ambient: candles, dust, snitch, cursor ---------- */
function ambient(){var host=D.querySelector('body > header'),existing=D.getElementById('gsAmb');if(existing){if(host&&existing.parentNode!==host)host.insertBefore(existing,host.firstChild);return;}var a=D.createElement('div');a.id='gsAmb';a.setAttribute('aria-hidden','true');var h='',n=SM?4:9;
 for(var i=0;i<n;i++){var x=(i+.5)*100/n+(rnd(i)*4-2),len=20+rnd(i+5)*70;h+='<div class="gs-cd" style="left:'+x+'%;--l:'+len+'px;animation-delay:'+(rnd(i)*3)+'s"><i class="gs-ch"></i><i class="gs-cb"></i><i class="gs-cf"></i></div>'}
 for(var j=0;j<(SM?10:22);j++)h+='<i class="gs-dust" style="left:'+(rnd(j+30)*100)+'%;animation-duration:'+(10+rnd(j)*14)+'s;animation-delay:-'+(rnd(j+2)*20)+'s"></i>';
 a.innerHTML=h;(host||D.body).insertBefore(a,(host||D.body).firstChild);
 if(!SM&&!RM){var s=D.createElement('div');s.id='gsSnitch';s.setAttribute('aria-hidden','true');
 s.innerHTML='<svg viewBox="0 0 80 40"><g class="gs-w"><path d="M30 20C22 4 6 4 0 12c10 0 20 4 28 12z" fill="#E9DABC"/></g><g class="gs-w2"><path d="M50 20c8-16 24-16 30-8-10 0-20 4-28 12z" fill="#E9DABC"/></g><circle cx="40" cy="22" r="9" fill="#F5DB9C" stroke="#8a6d34"/></svg>';D.body.appendChild(s);
  (function fly(){var y=15+Math.random()*50,dur=7+Math.random()*4,l=Math.random()<.5;s.style.cssText='top:'+y+'vh;animation:gsFly'+(l?'L':'R')+' '+dur+'s linear forwards';s.style.display='block';
   setTimeout(function(){s.style.display='none';s.style.animation='none';setTimeout(fly,16000+Math.random()*14000)},dur*1000)})();
 }
 if(!SM&&!RM&&matchMedia('(pointer:fine)').matches){var last=0;addEventListener('pointermove',function(e){var t=Date.now();if(t-last<55)return;last=t;var p=D.createElement('i');p.className='gs-sp';p.style.left=e.clientX+'px';p.style.top=e.clientY+'px';D.body.appendChild(p);setTimeout(function(){p.remove()},900)},{passive:true})}}
/* ---------- Themed nav icons ---------- */
var IC={'#/':'<path d="M4 20V10l8-6 8 6v10zM9 20v-6h6v6"/><path d="M12 4v-2"/>','#/play':'<circle cx="12" cy="13" r="4"/><path d="M8 11C5 6 2 6 2 8c2 1 4 2 6 3zM16 11c3-5 6-5 6-3-2 1-4 2-6 3z"/>','#/lab':'<path d="M5 10h14l-2 9a2 2 0 0 1-2 1H9a2 2 0 0 1-2-1zM4 10h16M9 6c0-2 2-2 2-4M14 6c0-2 2-2 2-4"/>','#/graphs':'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-25 12 12)"/>','#/hub':'<path d="M3 5h8a2 2 0 0 1 1 2v13a2 2 0 0 0-1-1H3zM21 5h-8a2 2 0 0 0-1 2v13a2 2 0 0 1 1-1h8z"/>','#/about':'<path d="M6 9c0-4 3-6 6-6s6 2 6 6v6c0 3-3 6-6 6s-6-3-6-6zM9 11h.01M15 11h.01M11 14l1 2 1-2z"/>','#/study-space':'<path d="M10 22v-9h4v9M12 10c-3-3 0-5 0-8 2 2 3 5 0 8z"/>','#/progress':'<path d="M6 3h12M6 21h12M7 3c0 6 5 6 5 9s-5 3-5 9M17 3c0 6-5 6-5 9s5 3 5 9"/>','#/leaderboard':'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8"/>','#/analytics':'<circle cx="12" cy="10" r="7"/><path d="M6 21h12M9 17h6"/>'};
function icons(){D.querySelectorAll('#nav a[href],.bottom-nav a[href]').forEach(function(a){/* v146: menu tiles and the search row already have their own icon - never add a second one */if(a.classList.contains('menu-tile')||a.id==='clNavSearch'){var x=a.querySelector('.gs-ico');if(x&&x.parentNode)x.parentNode.removeChild(x);a.setAttribute('data-gi','1');return}if(a.getAttribute('data-gi'))return;var h=a.getAttribute('href'),p=IC[h];if(!p)return;
 var holder=a.querySelector('.bottom-nav-icon');var svg='<svg class="gs-ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 if(holder){holder.innerHTML=svg;a.setAttribute('data-gi','1')}else if(a.closest('#nav')){var ex=a.querySelector('svg,i,.cl-mono-icon');if(ex)ex.outerHTML=svg;else a.insertAdjacentHTML('afterbegin',svg);a.setAttribute('data-gi','1')}})}
var q=0;function run(){if(q)return;q=setTimeout(function(){q=0;try{hero();banner();icons()}catch(e){}},80)}
function route(){var h=(location.hash||'#/').replace(/^#\/?/,'').split('?')[0].split('/')[0];R.setAttribute('data-gs-route',h===''?'home':h)}route();addEventListener('hashchange',route);
function go(){route();ambient();hero();banner();icons();var ap=D.getElementById('app'),nav=D.getElementById('nav');if(ap)new MutationObserver(function(){/* v183: build banner + hero art in the same frame as the page, not 80ms later */try{route();banner();hero()}catch(e){}run()}).observe(ap,{childList:true});if(nav)new MutationObserver(run).observe(nav,{childList:true,subtree:true});addEventListener('hashchange',run)}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',go);else go()})();
