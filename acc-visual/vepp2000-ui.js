import {veppChapters,veppNotes,veppSources} from './vepp2000-content.js';
import {DURATION,veppFrame,clamp,colliderTiming,MACHINE} from './vepp2000-physics.js';
import {veppPlot} from './vepp2000-plots.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
const number=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
export function mountVEPP2000(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=veppChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell vepp2000-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">VEPP-2000 / BINP / NOVOSIBIRSK</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=vepp-2000" data-label="facts"></a></header><div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${veppChapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="vepp2000-tag"></span><h2 id="vepp2000-title"></h2><p id="vepp2000-copy"></p></div></aside><section class="super-view"><div class="super-stage" id="vepp2000-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="vepp2000-retry" hidden></button></div><div class="super-tools" translate="no"><button id="vepp2000-reset"></button><button id="vepp2000-top"></button></div><div class="vepp2000-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="vepp2000-meter"><i></i></div></div><div class="super-caption" translate="no"><span id="vepp2000-metric"></span><span id="vepp2000-process"></span></div><div class="vepp2000-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 700 245" role="img"></svg></div><div class="super-legend" translate="no"><span><i class="vepp2000-electron"></i>e⁻</span><span><i class="vepp2000-positron"></i>e⁺</span><span><i class="vepp2000-gamma"></i>γ</span><span data-pion><i class="vepp2000-piplus"></i>π⁺</span><span data-pion><i class="vepp2000-piminus"></i>π⁻</span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="vepp2000-restart" aria-label="Restart">↺</button><label for="vepp2000-time"></label><input id="vepp2000-time" type="range" min="0" max="${DURATION}" step=".01" value="0"><output id="vepp2000-clock"></output></div></div></section></div><details class="super-notes" translate="no"><summary></summary><p></p><div>${veppSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,DURATION);onPause();paint();}
 on($('#vepp2000-time'),'input',e=>seek(+e.target.value,true));on($('#vepp2000-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});
 host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(veppChapters[+el.dataset.step].start)));
 on($('#vepp2000-reset'),'click',()=>scene?.reset());on($('#vepp2000-top'),'click',()=>scene?.top());
 function language(){
  for(const [key,en,zh]of [['back','All facilities','全部装置'],['facts','Parameters & sources','参数与来源'],['manipulate','Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停']])$('[data-label='+key+']').textContent=words(en,zh);
  $('.super-heading h1').textContent=words('VEPP-2000 · Two beams, two experiments','VEPP-2000 · 两束粒子，两个实验');$('[data-overview]').textContent=words('Explore the complete machine','探索完整装置');
  host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(veppChapters[+el.dataset.step].title,getLanguage()));
  $('#vepp2000-reset').textContent=words('Reset view','复位视角');$('#vepp2000-top').textContent=words('Top view','俯视');$('#vepp2000-retry').textContent=words('Reload model','重新加载模型');
  $('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(veppNotes,getLanguage());
  $('.vepp2000-records svg').setAttribute('aria-label',words('VEPP-2000 beam optics and synthetic detector records, fixed axes','VEPP-2000 束流光学与合成探测记录，坐标固定'));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building VEPP-2000…','正在构建 VEPP-2000…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#vepp2000-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('VEPP2000 unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountVEPP2000Scene}=await import('./vepp2000-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountVEPP2000Scene($('#vepp2000-stage'),{quality,onSelect:id=>{const c=veppChapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#vepp2000-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.vepp2000-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function paint(dt=.016){
  if(disposed)return;const frame=overview?{stage:'overview',local:time}:veppFrame(time),chapter=veppChapters.find(c=>c.id===frame.stage),key=frame.stage+':'+getLanguage();
  if(key!==lastContent){lastContent=key;$('#vepp2000-tag').textContent=overview?'VEPP-2000':words('OPERATING SEQUENCE','运行导览');$('#vepp2000-title').textContent=overview?words('From the gun to the detectors','从电子枪到探测器'):local(chapter.title,getLanguage());$('#vepp2000-copy').textContent=overview?words('Follow one positron bunch and one electron bunch through the same injector. They meet at CMD-3 and SND. Select a component or a chapter to inspect the beam, then compare the signals from two simulated collisions.','从同一套注入设备出发，分别跟随正电子和电子束团进入对撞环。点击元件或左侧章节查看束流，再比较 CMD-3 和 SND 对两次模拟对撞的读出。'):local(chapter.copy,getLanguage());$('#vepp2000-metric').textContent=overview?'VEPP-5 → K-500 → BEP → VEPP-2000':local(chapter.metric,getLanguage());host.querySelectorAll('[data-step]').forEach(el=>{const selected=veppChapters[+el.dataset.step].id===frame.stage;el.classList.toggle('active',selected);
   if(selected){const list=el.closest('ol'),a=el.getBoundingClientRect(),b=list.getBoundingClientRect();
    if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom+6;
    if(a.top<b.top)list.scrollTop-=b.top-a.top+6;
   }el.setAttribute('aria-current',selected?'step':'false');});$('[data-overview]').classList.toggle('active',overview);}
  $('#vepp2000-time').value=String(time);$('#vepp2000-clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  let s;try{s=scene?.update(frame,dt,scrub);scrub=false;}catch(e){fail(e);return;}if(!s)return;
  $('.vepp2000-observation').hidden=true;$('.vepp2000-records').hidden=true;const f=s.progress,id=frame.stage;
  const hit=s.acquisition,tracking=!!hit;
  host.querySelectorAll('[data-pion]').forEach(el=>el.hidden=!tracking);
  let process=overview?words('Select equipment · drag to orbit','选择元件 · 拖动旋转'):tracking||s.snd?words('Synthetic event · illustrative timing','合成事例 · 时间示意'):words('Schematic distances and timing','距离与时间为示意缩放');
  if(id==='gun')observe(words('Electron source','电子源'),'e⁻',words('Heated cathode · extraction','热阴极 · 引出电场'),f);
  else if(id==='conversion')observe(words('Tantalum target','钽转换靶'),f<.36?'e⁻':f<.56?'γ':'e⁻ + e⁺',f<.36?words('Incoming driver','驱动电子入射'):f<.56?words('Bremsstrahlung','轫致辐射'):words('Pair creation','电子对产生'),f);
  else if(id==='round-beams')observe(words('Reference rms width','参考束宽 rms'),number(s.round.sigmaX*1e6,0)+' μm','σx = σy · 1 GeV',s.round.sigmaX/.00165);
  else if(id==='damping')observe(words('Relative beam width','相对束宽'),number(100*s.damping.sigmaX/.32,1)+' %',words('Initial width = 100%','初始束宽 = 100%'),s.damping.sigmaX/.32);
  else if(s.ramp)observe(words('BEP · energy','BEP · 能量'),number(s.energy,1)+' MeV','B = '+number(s.ramp.dipoleT,3)+' T · ρ = 1.28 m',s.ramp.progress);
  else if(['storage','encounters'].includes(id)){
   const turn=((s.beams[0].turn-1.5/MACHINE.circumference)%1+1)%1;
   observe(words('Next crossing','下一相遇点'),turn<.5?'SND':'CMD-3',number((.5-turn%.5)*colliderTiming().turnNS,2)+' ns · 1 × 1',(turn%.5)*2);
  }else if(['bep-extraction','bep-injection','electron-injection','positron-injection','dr-injection'].includes(id)){
   const sign=id==='electron-injection'?'e⁻':'e⁺';
   observe(words('Kicker pulse','冲击磁铁脉冲'),number(s.pulse*100,0)+' %',sign+' · '+(id.startsWith('dr')||id==='bep-injection'?'430':'500')+' MeV',s.pulse);
  }else if(s.energy!=null)observe(words('Beam energy','束流能量'),number(s.energy,0)+' MeV',id==='electron-bypass'?words('Target retracts · e⁻','移开钽靶 · e⁻'):id==='electron-chain'||id==='driver'?'e⁻':'e⁺',s.energy/500);
  else if(id==='annihilation')observe(words('CMD-3 · collision','CMD-3 · 对撞'),f<.32?'e⁺ + e⁻':'π⁺ + π⁻',f<.32?'√s = 1 GeV':number(hit.timeNS,2)+' ns · 1.3 T',f);
  else if(id==='drift'){
   const n=hit.records.filter(r=>r.kind==='dc').length;
   observe(words('DC channels ready','已读出漂移室通道'),n+' / 41',number(hit.timeNS,1)+' ns · '+hit.avalanches.length+words(' avalanches',' 次雪崩'),n/41);
  }else if(id==='transverse-fit'||id==='longitudinal'){
   const transverse=id==='transverse-fit';
   observe(transverse?'π⁺ · pT':'π⁺ · pz',s.fit?number(1000*(transverse?s.fit.tracks[0].pTGeV:s.fit.tracks[0].pZGeV),1)+' MeV/c':'—',transverse?words('Drift-circle fit','漂移圆拟合'):words('Wire-end charge ratio','丝两端电荷比'),f);
  }else if(id==='calorimeter'){
   const n=hit.records.filter(r=>r.kind!=='dc').length;
   observe(words('Outer channels ready','外层通道已读出'),n+' / 6',number(hit.timeNS,2)+' ns · '+hit.deposits.length+words(' deposits',' 处沉积'),n/6);
  }else if(id==='event')observe(words('Reconstructed mass','重建不变质量'),number(s.fit.massGeV,4)+' GeV/c²',words('Two-pion hypothesis','双 π 介子假设'),f);
  else if(s.snd)observe(words('SND · NaI(Tl)','SND · 碘化钠'),s.snd.records.length+' / 6',f<.18?'e⁺ + e⁻':words('Two photon showers','两个光子簇射'),s.snd.records.length/6);
  const cache=key+':'+time;
  if(cache!==lastReadout){
   const chart=veppPlot(id,s,getLanguage());
   if(chart){
    lastReadout=cache;$('.vepp2000-records strong').textContent=chart.title;
    $('.vepp2000-records p').textContent=chart.description;$('.vepp2000-records small').textContent=chart.note;
    $('.vepp2000-records svg').innerHTML=chart.svg;
   }
  }
  $('.vepp2000-records').hidden=lastReadout!==cache;
  $('#vepp2000-process').textContent=process;
 }
 language();paint();load();return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=DURATION){if(overview)time%=DURATION;else{time=DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
