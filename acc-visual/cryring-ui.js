import {cryringChapters,cryringNotes,cryringSources} from './cryring-content.js';
import {DURATION,cryringFrame,clamp,ECR_T,SOURCE_KV} from './cryring-physics.js';
import {cryringPlot} from './cryring-plots.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
const number=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
export function mountCRYRING(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=cryringChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell cryring-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">CRYRING / GSI / GERMANY</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=cryring-standalone" data-label="facts"></a></header><div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${cryringChapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="cryring-tag"></span><h2 id="cryring-title"></h2><p id="cryring-copy"></p></div></aside><section class="super-view"><div class="super-stage" id="cryring-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="cryring-retry" hidden></button></div><div class="super-tools" translate="no"><button id="cryring-reset"></button><button id="cryring-top"></button></div><div class="cryring-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="cryring-meter"><i></i></div></div><div class="super-caption" translate="no"><span id="cryring-metric"></span><span id="cryring-process"></span></div><div class="cryring-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 700 245" role="img"></svg></div><div class="super-legend" translate="no"><span><i class="cryring-ion"></i><b data-label="ions"></b></span><span><i class="cryring-fragment"></i><b data-label="fragment"></b></span><span data-neutral hidden><i class="cryring-neutral"></i><b></b></span><span><i class="cryring-electron"></i>e⁻</span><span><i class="cryring-hit"></i><b data-label="signals"></b></span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="cryring-restart" aria-label="Restart">↺</button><label for="cryring-time"></label><input id="cryring-time" type="range" min="0" max="${DURATION}" step=".01" value="0"><output id="cryring-clock"></output></div></div></section></div><details class="super-notes" translate="no"><summary></summary><p></p><div>${cryringSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,DURATION);onPause();paint();}
 on($('#cryring-time'),'input',e=>seek(+e.target.value,true));on($('#cryring-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});
 host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(cryringChapters[+el.dataset.step].start)));
 on($('#cryring-reset'),'click',()=>scene?.reset());on($('#cryring-top'),'click',()=>scene?.top());
 function language(){
  for(const [key,en,zh]of [['back','All facilities','全部装置'],['facts','Parameters & sources','参数与来源'],['ions','F⁶⁺ ions','F⁶⁺ 离子'],['fragment','F⁵⁺ products','F⁵⁺ 产物离子'],['signals','Signals','信号'],['manipulate','Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停']])$('[data-label='+key+']').textContent=words(en,zh);
  $('.super-heading h1').textContent=words('CRYRING · Electron cooling and recombination','CRYRING · 电子冷却与双电子复合');$('[data-overview]').textContent=words('Explore the complete machine','探索完整装置');
  host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(cryringChapters[+el.dataset.step].title,getLanguage()));
  $('#cryring-reset').textContent=words('Reset view','复位视角');$('#cryring-top').textContent=words('Top view','俯视');$('#cryring-retry').textContent=words('Reload model','重新加载模型');
  $('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(cryringNotes,getLanguage());
  $('.cryring-records svg').setAttribute('aria-label',words('CRYRING phase space and synthetic acquisition, fixed axes','CRYRING 相空间与合成采集，坐标固定'));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building CRYRING standalone…','正在构建 CRYRING standalone…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#cryring-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('CRYRING unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountCRYRINGScene}=await import('./cryring-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountCRYRINGScene($('#cryring-stage'),{quality,onSelect:id=>{const c=cryringChapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#cryring-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.cryring-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function paint(dt=.016){
  if(disposed)return;const frame=overview?{stage:'overview',local:time}:cryringFrame(time),chapter=cryringChapters.find(c=>c.id===frame.stage),key=frame.stage+':'+getLanguage();
  if(key!==lastContent){lastContent=key;$('#cryring-tag').textContent=overview?'CRYRING standalone':words('BEAM & COMPONENTS','束流与元件');$('#cryring-title').textContent=overview?words('A ring for cold-ion experiments','用于冷离子实验的储存环'):local(chapter.title,getLanguage());$('#cryring-copy').textContent=overview?words('Follow local-source fluorine ions through the 12-dipole ring. Reveal electron cooling, charge-state separation and the detector signals behind a recombination-rate measurement. The local injector supplies the ring in standalone operation.','跟随本地源氟离子进入 12 块偏转磁铁组成的环，探索电子冷却、电荷态分离，以及复合率测量背后的探测器信号。目前独立运行，以已发表实验为例。'):local(chapter.copy,getLanguage());$('#cryring-metric').textContent=overview?'ECR · RFQ · CRYRING · YAP:Ce':local(chapter.metric,getLanguage());host.querySelectorAll('[data-step]').forEach(el=>{const selected=cryringChapters[+el.dataset.step].id===frame.stage;el.classList.toggle('active',selected);el.setAttribute('aria-current',selected?'step':'false');});$('[data-overview]').classList.toggle('active',overview);}
  $('#cryring-time').value=String(time);$('#cryring-clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  let s;try{s=scene?.update(frame,dt,scrub);scrub=false;}catch(e){fail(e);return;}if(!s)return;
  $('.cryring-observation').hidden=true;$('.cryring-records').hidden=true;$('[data-neutral]').hidden=true;let process=overview?words('Select equipment · drag to orbit','选择元件 · 拖动旋转'):words('Illustrative scales and timing','尺寸与时间为示意缩放');const f=s.progress;
  const extracting=frame.stage==='extraction';
  $('[data-label=ions]').textContent=frame.stage==='source'?words('Fluorine','氟原子／离子'):words('F⁶⁺ ions','F⁶⁺ 离子');
  $('[data-label=fragment]').parentElement.hidden=extracting;
  $('[data-neutral]').hidden=!extracting;
  if(extracting)$('[data-neutral] b').textContent='F⁵⁺ · F⁷⁺';
  if(frame.stage==='source')observe(words('Charge state','电荷态'),'F'+(s.charge?' '+s.charge+'+':''),'10 GHz · B ≈ '+number(ECR_T,3)+' T',s.charge/6);
  else if(extracting)observe(words('Extraction voltage','引出电压'),number(SOURCE_KV,2)+' kV',words('F⁶⁺ · nominal 10 keV/u','F⁶⁺ · 标称 10 keV/u'),s.selection);
  else if(s.rfq)observe(words('Ion energy','离子能量'),number(s.rfq.energyMeVu*1000,0)+' keV/u','βλ / 2 = '+number(s.rfq.cellMM,1)+' mm',f);
  else if(frame.stage==='capture')observe(words('RF capture','射频俘获'),words('2 circulating bunches','2 个周回束团'),words('Forward gap crossings · narrowing phase width','同向反复通过间隙 · 相位宽度收窄'),1-s.phaseWidth);
  else if(s.injectedTurns!==undefined)observe(words('Multi-turn injection','多圈注入'),number(s.injectedTurns,1)+words(' turns',' 圈'),words('Continuous injection · relaxing orbit bump','连续注入 · 凸轨逐渐撤回'),s.injectedTurns/4);
  else if(s.acceleration)observe(words('Ion energy','离子能量'),number(s.acceleration.energyMeVu,3)+' MeV/u','Bρ '+number(s.acceleration.rigidityTm,3)+' T·m · RF '+number(s.acceleration.rfHz/1e6,3)+' MHz',f);
  else if(frame.stage==='coast')observe(words('Debunching','束团散开'),words('Ring RF off','环射频关闭'),'4 MeV/u',s.phaseWidth);
  else if(s.gunEnergy!==undefined)observe(words('Electron energy','电子能量'),number(s.gunEnergy,0)+' eV','BaO · 18 mA',s.gunEnergy/2195);
  else if(s.cooler)observe(words('Electron beam','电子束'),number(s.cooler.electronEV/1000,3)+' keV',frame.stage==='expansion'?'B '+number(s.cooler.fieldT,3)+' T · Ø '+number(s.cooler.diameterMM,1)+' mm · '+number(s.cooler.transverseMilliEV,1)+' meV':words('Velocity matched to 4 MeV/u ions','与 4 MeV/u 离子速度匹配'),f);
  if(s.cooling)observe(words('Relative velocity spread','相对速度分散'),number(s.cooling.sigma,3),words('Fixed axes · unchanged mean speed','固定坐标 · 平均速度不变'),1-s.cooling.sigma/.34);
  if(s.detuning)observe(words('Collision energy','碰撞能量'),number(s.detuning.collisionEV*1000,2)+' meV','ΔEe '+number(s.detuning.deltaEV,2)+' eV',s.detuning.collisionEV/.05);
  if(s.reaction)observe(words('Recombination','复合'),s.reaction.captured?'F⁵⁺':'F⁶⁺',s.reaction.stabilized?words('Stabilized by photon emission','发射光子后稳定'):s.reaction.coreExcited?words('Core electron excited · double excitation','芯电子已激发 · 双激发态'):words('Incoming electron · initial ion','电子接近 · 初始离子'),f);
  if(s.product)observe(words('Product rigidity','产物磁刚度'),'× 1.20','F⁵⁺ · F⁶⁺  Δr ≈ '+number(s.product.splitMM,1)+' mm',f);
  if(s.detector)observe(words('Detector response','探测器响应'),s.detector.pulse?words('Anode pulse','阳极脉冲'):s.detector.photoelectron?words('Electron cascade','电子倍增'):s.detector.ionHit?words('Scintillation light','闪烁光'):words('Incoming ion','离子入射'),s.detector.dynodeHits!==undefined?words('Example multiplication','示例倍增')+' × '+(2**s.detector.dynodeHits):words('Ion → light → electrons → signal','离子 → 光 → 电子 → 信号'),f);
  if(s.scan&&!s.result){const names={cool:words('Cooling','冷却'),settle:words('Voltage settling','电压稳定'),probe:words('Probe','探测'),reference:words('Reference','参考')};observe(words('Acquisition window','采集时间窗'),s.scan.complete?words('Scan complete','扫描完成'):names[s.scan.active.kind],s.scan.bins.length+' / 21 '+words('normalized points','归一化数据点'),f);process=words('Synthetic records · illustrative rate spectrum','合成记录 · 示意复合率谱');}
  if(s.result){
   observe('Ecm = '+number(s.result.energyEV*1000,0)+' meV',number(s.result.netRate,1)+' s⁻¹',words('Net rate · identical counts','净速率 · 同一批计数'),f);
   process=words('Synthetic · effective length comparison','合成示例 · 比较有效作用长度');
  }
  const chart=cryringPlot(frame.stage,s,getLanguage());if(chart){$('.cryring-records').hidden=false;const cache=key+':'+Math.floor(time*24)+':'+(s.scan?.active?.kind||'')+':'+(s.bin??'')+':'+(s.detector?.dynodeHits??'');if(cache!==lastReadout){lastReadout=cache;$('.cryring-records strong').textContent=chart.title;$('.cryring-records p').textContent=chart.description;$('.cryring-records small').textContent=chart.note;$('.cryring-records svg').innerHTML=chart.svg;}}
  $('#cryring-process').textContent=process;
 }
 language();paint();load();return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=DURATION){if(overview)time%=DURATION;else{time=DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
