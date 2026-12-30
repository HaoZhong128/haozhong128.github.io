import {ithembaChapters,ithembaNotes,ithembaSources} from './ithemba-content.js';
import {ITHEMBA_DURATION,ithembaFrame,clamp} from './ithemba-physics.js';
import {ithembaPlot} from './ithemba-plots.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
const number=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
export function mountIThemba(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=ithembaChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell ithemba-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">iTHEMBA / NRF / SOUTH AFRICA</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=ithemba-ssc" data-label="facts"></a></header><div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${ithembaChapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="ithemba-tag"></span><h2 id="ithemba-title"></h2><p id="ithemba-copy"></p></div></aside><section class="super-view"><div class="super-stage" id="ithemba-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="ithemba-retry" hidden></button></div><div class="super-tools" translate="no"><button id="ithemba-reset"></button><button id="ithemba-top"></button></div><div class="ithemba-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="ithemba-meter"><i></i></div></div><div class="super-caption" translate="no"><span id="ithemba-metric"></span><span id="ithemba-process"></span></div><div class="ithemba-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 700 245" role="img"></svg></div><div class="super-legend" translate="no"><span><i class="ithemba-ion"></i><b data-label="ions"></b></span><span><i class="ithemba-fragment"></i><b data-label="fragment"></b></span><span data-neutral hidden><i class="ithemba-neutral"></i><b></b></span><span><i class="ithemba-electron"></i>e⁻</span><span><i class="ithemba-hit"></i><b data-label="signals"></b></span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="ithemba-restart" aria-label="Restart">↺</button><label for="ithemba-time"></label><input id="ithemba-time" type="range" min="0" max="${ITHEMBA_DURATION}" step=".01" value="0"><output id="ithemba-clock"></output></div></div></section></div><details class="super-notes" translate="no"><summary></summary><p></p><div>${ithembaSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,ITHEMBA_DURATION);onPause();paint();}
 on($('#ithemba-time'),'input',e=>seek(+e.target.value,true));on($('#ithemba-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});
 host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(ithembaChapters[+el.dataset.step].start)));
 on($('#ithemba-reset'),'click',()=>scene?.reset());on($('#ithemba-top'),'click',()=>scene?.top());
 function language(){
  for(const [key,en,zh]of [['back','All facilities','全部装置'],['facts','Parameters & sources','参数与来源'],['ions','H⁺ protons','H⁺ 质子'],['fragment','Unscattered protons','未散射质子'],['signals','Signals','信号'],['manipulate','Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停']])$('[data-label='+key+']').textContent=words(en,zh);
  $('.super-heading h1').textContent=words('From ion source to nuclear spectra.','从离子源到核能谱。');$('[data-overview]').textContent=words('Explore the complete machine','探索完整装置');
  host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(ithembaChapters[+el.dataset.step].title,getLanguage()));
  $('#ithemba-reset').textContent=words('Reset view','复位视角');$('#ithemba-top').textContent=words('Top view','俯视');$('#ithemba-retry').textContent=words('Reload model','重新加载模型');
  $('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(ithembaNotes,getLanguage());
  $('.ithemba-records svg').setAttribute('aria-label',words('Bunching and synthetic K600 signals, fixed axes','聚束及合成 K600 信号，坐标固定'));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building iThemba SSC…','正在构建 iThemba SSC…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#ithemba-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('ITHEMBA unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountIThembaScene}=await import('./ithemba-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountIThembaScene($('#ithemba-stage'),{quality,onSelect:id=>{const c=ithembaChapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#ithemba-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.ithemba-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function paint(dt=.016){
  if(disposed)return;const frame=overview?{stage:'overview',local:time}:{...ithembaFrame(time)},chapter=ithembaChapters.find(c=>c.id===frame.stage),key=frame.stage+':'+getLanguage();
  if(key!==lastContent){lastContent=key;$('#ithemba-tag').textContent=overview?'iThemba SSC':words('BEAM & COMPONENTS','束流与元件');$('#ithemba-title').textContent=overview?words('Two cyclotrons, one research path','两级回旋加速，一条研究路线'):local(chapter.title,getLanguage());$('#ithemba-copy').textContent=overview?words('Explore ECR ion production, SPC2 injection, SSC acceleration and the documented K600 research configuration. Follow a proton into the detector, then reconstruct a track and excitation spectrum from synthetic signals.','探索 ECR 离子产生、SPC2 注入、SSC 加速及已发表的 K600 研究构型。跟随质子进入探测器，再由合成信号重建轨迹和激发能谱。'):local(chapter.copy,getLanguage());$('#ithemba-metric').textContent=overview?words('ECR · SPC2 · SSC · K600','ECR · SPC2 · SSC · K600'):local(chapter.metric,getLanguage());host.querySelectorAll('[data-step]').forEach(el=>{const selected=ithembaChapters[+el.dataset.step].id===frame.stage;el.classList.toggle('active',selected);el.setAttribute('aria-current',selected?'step':'false');});$('[data-overview]').classList.toggle('active',overview);}
  $('#ithemba-time').value=String(time);$('#ithemba-clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  let s;try{s=scene?.update(frame,dt,scrub);scrub=false;}catch(e){fail(e);return;}if(!s)return;
  $('.ithemba-observation').hidden=true;$('.ithemba-records').hidden=true;let process=overview?words('Select equipment · drag to orbit','选择元件 · 拖动旋转'):words('Illustrative scales and timing','尺寸与时间为示意缩放');
  const f=chapter?frame.local/chapter.duration:0;
  if(s.source)observe(words('Ion source','离子源'),s.source.ionized?'H⁺':'H',words('Microwave heating → electron impact','微波加热 → 电子碰撞'),f);
  else if(s.twist)observe(words('Dispersion rotation','色散方向转角'),number(s.twist.rotationDeg,0)+'°','H⁺ · '+number(s.energyMeV*1000,1)+' keV',s.twist.rotationDeg/90);
  else if(s.acceleration){const q=s.acceleration;observe(words('Proton kinetic energy','质子动能'),number(q.energyMeV,q.machine==='spc2'?3:2)+' MeV',`h = ${q.harmonic} · ${q.rfMHz} MHz · R̄ ${number(q.radiusM,3)} m`,f);}
  else if(s.buncher)observe(words('Relative rms length','相对 rms 长度'),number(s.buncher.rmsLength,3),words('Fixed position and energy axes below','下方位置及能量坐标固定'),1-s.buncher.rmsLength/.601);
  else if(Number.isFinite(s.energyMeV))observe(words('Proton kinetic energy','质子动能'),number(s.energyMeV,s.energyMeV<1?3:2)+' MeV',words('Static magnets change direction, not energy','静磁场改变方向，不改变能量'),f);
  const neutral=$('[data-neutral]');neutral.hidden=!s.particles.neutrals.length;neutral.querySelector('b').textContent=words('Neutral H','中性 H');
  if(s.measurement){const m=s.measurement,step=frame.stage;
   if(step==='ionization')observe(words('Gas ionization','气体电离'),words('Primary electrons','初级电子'),words('Two X/U chambers · proton still moving','两座 X/U 漂移室 · 质子继续运动'),f);
   if(step==='scintillation')observe(words('Scintillator trigger','闪烁体触发'),m.trigger.accepted?words('Coincidence accepted','符合触发成立'):m.event.paddles.length+' / 2',words('Light → photocathode → dynodes → signal','光 → 光阴极 → 打拿极 → 信号'),f);
   if(step==='drift')observe(words('Electron drift','电子漂移'),words('Toward the anode','移向阳极'),words('Proton has already crossed the paddles','质子已穿过闪烁体'),f);
   if(step==='avalanche')observe(words('Wire signals','丝信号'),String(m.event.wires.length),words('Charge multiplication is localized near wires','电荷倍增局限在信号丝附近'),f);
   if(step==='records')observe(words('Recorded wire hits','记录的丝响应'),String(m.event.wires.length),words('Synthetic TDC records · 100 ps per count','合成 TDC 记录 · 每计数 100 ps'),f);
   if(step==='track')observe(words('Fitted focal position','拟合焦平面位置'),m.track.ready?'X '+number(m.track.xMm,2)+' mm':'—',m.track.ready?'Y '+number(m.track.yMm,2)+' mm · dx/dz '+number(m.track.dxDz,4):words('Waiting for valid channels','等待有效通道'),f);
   if(step==='calibration')observe(words('Measured references','已测参考点'),m.references.length+' / 4',m.reconstruction.ready?'p′ '+number(m.reconstruction.momentumMeVc,2)+' MeV/c':words('At least two references required','至少需要两个参考点'),m.references.length/4);
   if(step==='spectrum')observe(words('Selected event excitation','所选事件激发能'),m.reconstruction.ready?number(m.reconstruction.excitationMeV,3)+' MeV':'—',m.reconstruction.ready?'T′ '+number(m.reconstruction.kineticMeV,2)+' MeV · '+words('synthetic','合成'):words('Reconstructing','重建中'),f);
   process=words('Synthetic records · calibrated reconstruction','合成记录 · 标定后重建');
  }
  const cache=key+':'+Math.floor(time*10)+':'+(s.focusResponse?.recordReady?1:0);
  if(cache===lastReadout){$('.ithemba-records').hidden=false;}
  else{const chart=ithembaPlot(frame.stage,s,getLanguage());if(chart){$('.ithemba-records').hidden=false;lastReadout=cache;$('.ithemba-records strong').textContent=chart.title;$('.ithemba-records p').textContent=chart.description;$('.ithemba-records small').textContent=chart.note;$('.ithemba-records svg').innerHTML=chart.svg;}}
  $('#ithemba-process').textContent=process;
 }
 language();paint();load();return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=ITHEMBA_DURATION){if(overview)time%=ITHEMBA_DURATION;else{time=ITHEMBA_DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=ITHEMBA_DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
