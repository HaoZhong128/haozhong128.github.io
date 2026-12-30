import {albaChapters,albaNotes,albaSources} from './alba-content.js';
import {DURATION,frameAt,clamp} from './alba-time.js';
import {albaPlot} from './alba-plots.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
const number=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
export function mountALBA(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=albaChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell alba-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">ALBA / CELLS / BARCELONA</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=alba" data-label="facts"></a></header><div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${albaChapters.map((c,i)=>`<li><button data-step="${i}" ${[8,20,26].includes(i)?'data-divider':''}><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="alba-tag"></span><h2 id="alba-title"></h2><p id="alba-copy"></p></div></aside><section class="super-view"><div class="super-stage" id="alba-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="alba-retry" hidden></button></div><div class="super-tools" translate="no"><button id="alba-reset"></button><button id="alba-top"></button></div><div class="alba-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="alba-meter"><i></i></div></div><div class="super-caption" translate="no"><span id="alba-metric"></span><span id="alba-process"></span></div><div class="alba-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 712 246" role="img"></svg></div><div class="super-legend" translate="no"><span><i class="alba-electron"></i>e⁻</span><span data-legend hidden><i class="alba-secondary"></i><b></b></span><span><i class="alba-gamma"></i>γ</span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="alba-restart" aria-label="Restart">↺</button><label for="alba-time"></label><input id="alba-time" type="range" min="0" max="${DURATION}" step=".01" value="0"><output id="alba-clock"></output></div></div></section></div><details class="super-notes" translate="no"><summary></summary><p></p><div>${albaSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,DURATION);onPause();paint();}
 on($('#alba-time'),'input',e=>seek(+e.target.value,true));on($('#alba-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});
 host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(albaChapters[+el.dataset.step].start)));
 on($('#alba-reset'),'click',()=>scene?.reset());on($('#alba-top'),'click',()=>scene?.top());
 function language(){
  for(const [key,en,zh]of [['back','All facilities','全部装置'],['facts','Parameters & sources','参数与来源'],['manipulate','Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停']])$('[data-label='+key+']').textContent=words(en,zh);
  $('.super-heading h1').textContent=words('ALBA · From electrons to diffraction','ALBA · 从电子到衍射环');$('[data-overview]').textContent=words('Explore the complete machine','探索完整装置');
  host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(albaChapters[+el.dataset.step].title,getLanguage()));
  $('#alba-reset').textContent=words('Reset view','复位视角');$('#alba-top').textContent=words('Top view','俯视');$('#alba-retry').textContent=words('Reload model','重新加载模型');
  $('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(albaNotes,getLanguage());
  $('.alba-records svg').setAttribute('aria-label',words('ALBA beam profiles, X-ray optics and synthetic diffraction data','ALBA 束流、光路和合成衍射记录'));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building ALBA…','正在构建 ALBA…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#alba-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('ALBA unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountAlbaScene}=await import('./alba-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountAlbaScene($('#alba-stage'),{quality,onSelect:id=>{const c=albaChapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#alba-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.alba-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function paint(dt=.016){
  if(disposed)return;const frame=overview?{stage:'overview',local:time}:frameAt(time),chapter=albaChapters.find(c=>c.id===frame.stage),key=frame.stage+':'+getLanguage();
  if(key!==lastContent){lastContent=key;$('#alba-tag').textContent=overview?'ALBA':String(albaChapters.indexOf(chapter)+1).padStart(2,'0')+' / 32 · '+({linac:words('INJECTOR','注入器'),rings:words('TWO RINGS','双环'),optics:'BL04 · MSPD',experiment:words('DIFFRACTION','衍射实验')})[chapter.system];$('#alba-title').textContent=overview?words('Two rings, one X-ray beam','从两座环到一束 X 射线'):local(chapter.title,getLanguage());$('#alba-copy').textContent=overview?words('Start at the electron gun, cross from the inner booster into the storage ring and follow BL04 to a powder sample. Select a label to move directly to that part of the machine.','从电子枪出发，经内侧增强器注入外侧储存环。沿 BL04 跟随 X 射线，观察高压站怎样测出晶格的变化。点击标注可直接定位元件。'):local(chapter.copy,getLanguage());$('#alba-metric').textContent=overview?'LINAC → BO → SR → BL04':local(chapter.metric,getLanguage());host.querySelectorAll('[data-step]').forEach(el=>{const selected=albaChapters[+el.dataset.step].id===frame.stage;el.classList.toggle('active',selected);
   if(selected){const list=el.closest('ol'),a=el.getBoundingClientRect(),b=list.getBoundingClientRect();
    if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom+6;
    if(a.top<b.top)list.scrollTop-=b.top-a.top+6;
   }el.setAttribute('aria-current',selected?'step':'false');});$('[data-overview]').classList.toggle('active',overview);}
  $('#alba-time').value=String(time);$('#alba-clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  let s;try{s=scene?.update(frame,dt,scrub);scrub=false;}catch(e){fail(e);return;}if(!s)return;
  $('.alba-observation').hidden=true;$('.alba-records').hidden=true;const f=s.f,id=frame.stage;
  const aux=$('[data-legend]'),tags={prebunch:words('Late e⁻','晚到电子'),bunch:words('Late e⁻','晚到电子'),dispersion:words('Momentum slice','动量分组'),bump:words('Stored e⁻','储存电子'),damping:words('Stored e⁻','储存电子')};
  aux.hidden=!tags[id];aux.querySelector('b').textContent=tags[id]||'';
  const process=overview?words('Select equipment · drag to orbit','选择元件 · 拖动旋转'):s.system==='experiment'?words('Synthetic diffraction example','合成衍射示例'):s.system==='optics'?words('Angles and gaps enlarged','角度和间隙示意放大'):words('Schematic dimensions and timing','尺寸与时间示意缩放');
  const show=(a,b,value,note)=>observe(words(a,b),value,note,f);
  if(id==='gun')show('Electron energy','电子能量',number(s.energyMeV*1000,1)+' keV',words('Thermionic gun','热阴极电子枪'));
  if(id==='prebunch'||id==='bunch')show('Illustrative RMS duration','示意均方根时长',number(s.rmsPS,1)+' ps',id==='prebunch'?'PB1 · 500 MHz':'BU · '+s.cells+' / 22');
  if(id==='power')show('Energized sections','已馈电单元',s.loads.filter(Boolean).length+' / 4','PB2 · BU · AS1 · AS2');
  if(id==='linac')show('Acceleration','加速进度',s.energyMeV?'80 MeV':number(s.gain*100,1)+' %',s.s<-4.26?'AS1':s.s<-3.4?words('Matching triplet','匹配三联四极'):'AS2');
  if(id==='ltb')show('From linac exit','距直线出口',number(s.s)+' m','B1 → BO');
  if(id==='dispersion')show('Illustrative separation','示意间距',number(s.separation)+' mm','BPM02');
  if(id==='septum')show('Bend angle','偏转角',number(s.angle)+'°',words('Booster septum','增强器注入切割磁铁'));
  if(id==='boInjection')show('Since injection','注入后时间',number(s.timeNs,0)+' ns',s.kick>0?words('Kicker on','脉冲开启'):words('Field off','磁场已关'));
  if(id==='boFocus')show('RMS widths · mm','均方根束宽 · mm',number(s.sigmaX)+' × '+number(s.sigmaY),'σx × σy');
  if(id==='boRamp')show('Electron energy','电子能量',number(s.energyMeV,0)+' MeV',number(s.rampMs,1)+' ms · '+number(s.fieldT,3)+' T');
  if(id==='extraction'||id==='transfer')show('After extraction kick','引出冲击后时间',number(s.timeNs,1)+' ns',id==='extraction'?'BO → BTS':'BTS → SR');
  if(id==='monitor')show('CCD sample count','CCD 采样点数',s.monitorHits.length+' / 288',words('Synthetic image','模拟束斑'));
  if(id==='bump')show('Local orbit shift','局部轨道位移',number(s.bumpMm,1)+' mm',number(s.timeNs/1000,2)+' μs · ×12');
  if(id==='damping')show('Centroid offset','质心偏移',number(s.offsetMm)+' mm',number(s.dampingMs)+' ms · ×12');
  if(id==='topup')show('Stored current','储存流强',number(s.currentMA,1)+' mA',number(s.topupMin,1)+' min · '+s.buckets+' / 40');
  if(id==='storage')show('Orbit position','轨道弧长',number(s.srS,1)+' m',words('Clockwise','顺时针')+' · 3 GeV');
  if(id==='rf')show('Energy deviation','能量偏差',number(s.deltaKeV,1)+' keV',s.rfCount+' / 6 · DAMPY');
  if(id==='harmonic')show('Relative bunch length','相对束长',number(s.spread)+' σ₀',words('Illustrative voltage','假定电压'));
  if(id==='wiggler')show('Electron angle','电子偏角',number(s.angle*1000,3)+' mrad','SCW30 · 30.16 mm');
  if(id==='fan'||id==='aperture')show('Surviving ray samples','通过的光线样点',s.live.length+' / 273',number(s.z,1)+' m · BL04');
  if(id==='mirror')show('From the wiggler','距扭摆器中心',number(s.z)+' m',s.z<21?words('Incident beam','入射光'):words('Reflected beam','反射光'));
  if(id==='monochromator')show('Photon energy','光子能量',s.z<24.8?words('White beam','白光'):'30 keV','θB ≈ 3.779°');
  if(id==='focus')show('Spot width · RMS','光斑均方根宽度',number(s.width.x*1000,1)+' × '+number(s.width.y*1000,1),'σx × σy · μm');
  if(id==='anvil')show('Wavelength','波长','0.4133 Å','30 keV · DAC');
  if(id==='powder')show('Diffraction angle','衍射角',number(s.angleDeg,3)+'°','(111) · 2θ');
  if(id==='pixels')show('Sampled counts','采样计数',s.counts.toLocaleString('en-US'),words('Simulated exposure','模拟曝光'));
  if(id==='integration')show('Integrated sector','积分扇区',number(s.sweep*360,0)+'°',s.measured.toLocaleString('en-US')+words(' samples',' 个采样点'));
  if(id==='compression')show('Ring radius','衍射环半径',number(s.radiusMM,2)+' mm','(111) · '+number(100*s.strain,2)+' %');
  if(id==='refine')show('Fitted lattice constant','晶格常数拟合值',s.fit?number(s.fit.a,4)+' Å':'—',s.fit?s.fit.n+' / 5 · '+number(s.fit.strain*100,2)+' %':words('Locating peaks','寻找峰位'));
  const cache=key+':'+time;
  if(cache!==lastReadout){
   const chart=albaPlot(id,s,getLanguage());
   if(chart){
    lastReadout=cache;$('.alba-records strong').textContent=chart.title;
    $('.alba-records p').textContent=chart.description;$('.alba-records small').textContent=chart.note;
    $('.alba-records svg').innerHTML=chart.svg;
   }
  }
  $('.alba-records').hidden=lastReadout!==cache;
  $('#alba-process').textContent=process;
 }
 language();paint();load();return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=DURATION){if(overview)time%=DURATION;else{time=DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
