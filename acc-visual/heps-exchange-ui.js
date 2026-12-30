import {getLanguage} from './i18n.js';

// Display time follows the tour. The horizontal axis is a separate physical
// damping interval, with the betatron phase and number of oscillations reduced.
export function exchangeMarkup(){
 const x=i=>9+182*i/160,amp=i=>33*Math.exp(-16*i/(160*4.7));
 const path=fn=>Array.from({length:161},(_,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+fn(i).toFixed(2)).join(' ');
 return `<section id="heps-exchange" translate="no" hidden>
  <div class="exchange-heading"><b></b><strong></strong></div>
  <svg viewBox="0 0 200 94" aria-hidden="true">
   <g class="exchange-flight">
    <path d="M20 26H180 M20 70H180" stroke="#a4b5c9" stroke-width="2" fill="none"/>
    <path d="M20 26 C84 26 116 70 180 70" stroke="#d97826" stroke-width="2" fill="none"/>
    <path d="M20 26 C84 26 116 70 180 70" stroke="#f79d22" stroke-width="4" fill="none" pathLength="1" data-progress/>
    <circle cx="20" cy="26" r="6" fill="none" stroke="#7a3dc4" stroke-width="2.5" data-hole/>
    <circle cx="180" cy="70" r="5" fill="#1668ce"/>
    <circle r="5" fill="#ed7215" stroke="white" stroke-width="1.3" data-bunch/>
    <text x="10" y="14">SR</text><text x="164" y="89">B</text><text x="99" y="30">RB</text>
   </g>
   <g class="exchange-damping">
    <path d="M9 40H191" stroke="#1964cb" stroke-width="1.8"/>
    <path d="${path(i=>40-amp(i))} ${path(i=>40+amp(i))}" fill="none" stroke="#97aabc" stroke-dasharray="3 2"/>
    <defs><clipPath id="heps-sweep"><rect width="9" height="80"/></clipPath></defs>
    <path clip-path="url(#heps-sweep)" d="${path(i=>40+amp(i)*Math.cos(10*Math.PI*i/160))}" stroke="#d97826" stroke-width="2" fill="none" pathLength="1" data-wave/>
    <circle r="4.5" fill="#ed7215" stroke="white" stroke-width="1" data-current/>
    <text x="4" y="91">0</text><text x="151" y="91">16 ms</text>
   </g>
  </svg>
 </section>`;
}
export function updateExchange(el,frame){
 if(!el)return;
 const merge=frame.shotId==='booster-merge',en=getLanguage()==='en';
 el.hidden=!merge&&frame.shotId!=='booster-return';
 if(el.hidden)return;
 const $=q=>el.querySelector(q),u=frame.progress,ms=u*16;
 $('.exchange-flight').style.display=merge?'none':'';
 $('.exchange-damping').style.display=merge?'':'none';
 const set=(e,s)=>{if(e.textContent!==s)e.textContent=s;};
 set($('b'),merge?(en?'Vertical offset':'竖直偏移'):(en?'Recovery':'束团回收'));
 set($('strong'),merge?ms.toFixed(1)+' ms':'SR → RB → B');
 const p=merge?u:Math.max(0,(14*u-2)/12);
 const line=$(merge?'[data-wave]':'[data-progress]'),dot=$(merge?'[data-current]':'[data-bunch]');
 if(merge)$('#heps-sweep rect').setAttribute('width',9+182*p);
 else line.setAttribute('stroke-dasharray',p+' 1');
 $('[data-hole]').style.visibility=p?'visible':'hidden';
 const xy=merge?[9+182*p,40+33*Math.exp(-ms/4.7)*Math.cos(10*Math.PI*p)]:[20+192*p-96*p*p+64*p*p*p,26+44*p*p*(3-2*p)];
 dot.setAttribute('cx',xy[0]);dot.setAttribute('cy',xy[1]);
}
