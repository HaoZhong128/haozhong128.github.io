import {jparcChapters,jparcNotes,jparcSources} from './jparc-content.js';
import {DURATION,frameAt,clamp} from './jparc-physics.js';
import {jparcPlot} from './jparc-plots.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
const number=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
export function mountJPARC(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=jparcChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell jparc-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">J-PARC / KEK & JAEA / TOKAI</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=j-parc-mr" data-label="facts"></a></header><div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${jparcChapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="jparc-tag"></span><h2 id="jparc-title"></h2><p id="jparc-copy"></p></div></aside><section class="super-view"><div class="super-stage" id="jparc-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="jparc-retry" hidden></button></div><div class="super-tools" translate="no"><button id="jparc-reset"></button><button id="jparc-top"></button></div><div class="jparc-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="jparc-meter"><i></i></div></div><div class="super-caption" translate="no"><span id="jparc-metric"></span><span id="jparc-process"></span></div><div class="jparc-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 700 245" role="img"></svg></div><div class="super-legend" translate="no"><span><i class="jparc-hydrogen"></i>H⁻</span><span><i class="jparc-electron"></i>e⁻</span><span><i class="jparc-proton"></i>p</span><span><i class="jparc-kaon"></i>K<sub>L</sub></span><span><i class="jparc-gamma"></i>γ</span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="jparc-restart" aria-label="Restart">↺</button><label for="jparc-time"></label><input id="jparc-time" type="range" min="0" max="${DURATION}" step=".01" value="0"><output id="jparc-clock"></output></div></div></section></div><details class="super-notes" translate="no"><summary></summary><p></p><div>${jparcSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,DURATION);onPause();paint();}
 on($('#jparc-time'),'input',e=>seek(+e.target.value,true));on($('#jparc-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});
 host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(jparcChapters[+el.dataset.step].start)));
 on($('#jparc-reset'),'click',()=>scene?.reset());on($('#jparc-top'),'click',()=>scene?.top());
 function language(){
  for(const [key,en,zh]of [['back','All facilities','全部装置'],['facts','Parameters & sources','参数与来源'],['manipulate','Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停']])$('[data-label='+key+']').textContent=words(en,zh);
  $('.super-heading h1').textContent=words('J-PARC · The 30 GeV Main Ring','J-PARC · 30 GeV 主环');$('[data-overview]').textContent=words('Explore the complete machine','探索完整装置');
  host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(jparcChapters[+el.dataset.step].title,getLanguage()));
  $('#jparc-reset').textContent=words('Reset view','复位视角');$('#jparc-top').textContent=words('Top view','俯视');$('#jparc-retry').textContent=words('Reload model','重新加载模型');
  $('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(jparcNotes,getLanguage());
  $('.jparc-records svg').setAttribute('aria-label',words('J-PARC MR beam optics and synthetic detector records, fixed axes','J-PARC MR 束流光学与合成探测记录，坐标固定'));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building J-PARC MR…','正在构建 J-PARC MR…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#jparc-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('JPARC unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountJPARCScene}=await import('./jparc-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountJPARCScene($('#jparc-stage'),{quality,onSelect:id=>{const c=jparcChapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#jparc-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.jparc-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function paint(dt=.016){
  if(disposed)return;const frame=overview?{stage:'overview',local:time}:frameAt(time),chapter=jparcChapters.find(c=>c.id===frame.stage),key=frame.stage+':'+getLanguage();
  if(key!==lastContent){lastContent=key;$('#jparc-tag').textContent=overview?'J-PARC MR':words('OPERATING SEQUENCE','运行导览');$('#jparc-title').textContent=overview?words('From H⁻ to the Hadron Hall','从负氢离子到强子实验大厅'):local(chapter.title,getLanguage());$('#jparc-copy').textContent=overview?words('Trace a proton pulse through the linear accelerator, the rapid-cycling synchrotron and the Main Ring. Then follow the extraction to a gold target and use photon signals to reconstruct a possible decay.','沿负氢离子直线加速器、快循环同步加速器和主环追踪一批粒子。再跟随引出束到达金靶，用光子信号反推一次可能的衰变。'):local(chapter.copy,getLanguage());$('#jparc-metric').textContent=overview?'Linac → RCS → MR → T1 → KOTO':local(chapter.metric,getLanguage());host.querySelectorAll('[data-step]').forEach(el=>{const selected=jparcChapters[+el.dataset.step].id===frame.stage;el.classList.toggle('active',selected);
   if(selected){const list=el.closest('ol'),a=el.getBoundingClientRect(),b=list.getBoundingClientRect();
    if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom+6;
    if(a.top<b.top)list.scrollTop-=b.top-a.top+6;
   }el.setAttribute('aria-current',selected?'step':'false');});$('[data-overview]').classList.toggle('active',overview);}
  $('#jparc-time').value=String(time);$('#jparc-clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  let s;try{s=scene?.update(frame,dt,scrub);scrub=false;}catch(e){fail(e);return;}if(!s)return;
  $('.jparc-observation').hidden=true;$('.jparc-records').hidden=true;const f=s.progress,id=frame.stage;
  const k=s.koto;
  const process=overview?words('Select equipment · drag to orbit','选择元件 · 拖动旋转'):k?words('KOTO · synthetic records','KOTO · 合成事例'):id==='fast-extraction'?words('Alternate mode · hardware example','独立模式 · 硬件示例'):words('Schematic dimensions and timing','尺寸与时间示意缩放');
  if(s.linac){
   const b=s.linac,label=b.section==='Source'?words('Ion source','离子源'):b.section==='Extraction'?words('Extraction','引出'):b.section;
   observe(label,id==='source'?number(1000*b.energyMeV,1)+' keV':number(b.energyMeV,1)+' MeV',
    id==='source'?(b.boundElectrons===1?words('Neutral hydrogen','中性氢原子'):words('Negative ion · H⁻','负氢离子 · H⁻')):b.frequencyMHz+' MHz · H⁻',f);
  }else if(id==='l3bt')observe(words('Transport distance','输运距离'),number(189.84*f,1)+' m','H⁻ · 400 MeV',f);
  else if(s.strip)observe(words('Charge exchange','电荷交换'),s.strip.charge<0?'H⁻':'p + 2e⁻',words('Carbon foil · 400 MeV','碳膜 · 400 MeV'),f);
  else if(s.painting)observe(words('Injection turns','注入圈数'),s.painting.turns+' / 307',number(s.painting.elapsedUS,0)+' μs · '+words('Fixed foil','剥离膜固定'),f);
  else if(id==='destination')observe(words('RCS pulse route','本批束流去向'),s.destination==='mlf'?'3NBT → MLF':'3-50BT → MR',s.destination==='mlf'?words('First example · two bunches','第一批示例 · 两束团'):words('Another pulse · two bunches','另一批示例 · 两束团'),s.destination==='mlf'?f/.6:(f-.6)/.4);
  else if(id==='transfer')observe('3-50BT',number(192.6*f,1)+' m','3 GeV · B15U / B15D',f);
  else if(id==='mr-injection')observe(words('Distance to merge','距合流点'),number(s.injection.remaining,1)+' m',s.injection.kicks+' / 4 · '+words('Kickers passed','已通过的踢磁铁'),f);
  else if(s.fill)observe(words('Occupied RF buckets','已占用射频桶'),s.fill.stored.length+' / 9',words('Last batch · ','最近一批 · ')+s.fill.latestMS+' ms',s.fill.stored.length/9);
  else if(id==='kicker-gap')observe(words('Kicker gap','空桶间隔'),number(s.ring.bucketNS,1)+' ns',words('Eight filled · one empty','八个已填充 · 一个空桶'),8/9);
  else if(id==='rf-shaping')observe(words('Harmonic voltage ratio','谐波电压比'),number(.42*s.harmonicStrength,2),words('Illustrative V₂ / V₁','示意值 V₂ / V₁'),s.harmonicStrength);
  else if(id==='fast-extraction')observe(words('Bunches in MR','主环剩余束团'),s.packets.filter(b=>b.path==='mr').length+' / 8',words('FX kicker · straight C','快引出 · C 直线节'),s.pulse);
  else if(s.ring)observe(words('Proton kinetic energy','质子动能'),number(s.ring.kinetic,2)+' GeV',number(s.ring.rfMHz,3)+' MHz · '+number(s.ring.elapsedMS,1)+' ms',f);
  else if(s.debunch)observe(words('Relative RF voltage','相对射频电压'),number(100*s.debunch.voltage,1)+' %',words('Flat top · 30 GeV','平顶 · 30 GeV'),s.debunch.voltage);
  else if(s.resonance)observe(words('Outside separatrix','越出稳定边界'),s.resonance.unstable.length+' / 144',words('Illustrative particles','示例粒子'),s.resonance.unstable.length/144);
  else if(id==='septa')observe(words('Separation stage','分离位置'),s.separationM<0?words('Bump','凸轨'):s.separationM<6?'ESS 1':s.separationM<12?'ESS 2':s.separationM<36?words('Collimation','准直段'):s.separationM<47?'SMS 1':s.separationM<58?'SMS 2':s.separationM<64?'SMS 3':words('A-line','A 线'),words('Outgoing protons','引出质子'),f);
  else if(s.spill)observe(words('Protons remaining','环内剩余质子'),number(s.spill.stored/1e13,2)+' × 10¹³',number(s.spill.spillSeconds,2)+' s · 99.67%',1-f);
  else if(id==='a-line')observe(words('Primary protons','初级质子'),'30 GeV',words('Toward T1','前往 T1 靶'),f);
  else if(id==='target')observe(words('Gold target','金靶'),f<.4?'p · 30 GeV':words('Secondaries','次级粒子'),words('Segmented Au · 66 mm','分段金靶 · 66 mm'),f);
  else if(id==='neutral')observe(words('Distance from T1','距 T1 靶'),number(k.s,2)+' m',words('Neutral line · 16°','中性束线 · 16°'),k.s/20);
  else if(id==='decay')observe(words('Hypothetical event','假想事例'),f<.55?'Kₗ':'π⁰ → γγ',words('Vacuum decay region','真空衰变区'),f);
  else if(id==='clusters')observe(words('CsI channels ready','已读出晶体通道'),k.records.length+' / 60',k.clusters.length+words(' clusters',' 个簇'),k.records.length/60);
  else if(id==='vertex')observe(k.fit?words('Reconstructed vertex','重建顶点'):words('Trial vertex','试探顶点'),number(k.trial.z,k.fit?3:2)+' m',k.fit?'pT = '+number(k.fit.pTMeV,1)+' MeV/c':'mγγ = '+number(k.trial.massMeV,2)+' MeV/c²',f);
  else if(id==='veto')observe(words('Background test','本底检验'),k.rejected?words('Rejected','已否决'):words('In flight','传播中'),k.vetoHits.map(h=>h.kind).join(' + ')||words('Watch the veto counters','观察否决计数器'),k.vetoHits.length/2);
  const cache=key+':'+time;
  if(cache!==lastReadout){
   const chart=jparcPlot(id,s,getLanguage());
   if(chart){
    lastReadout=cache;$('.jparc-records strong').textContent=chart.title;
    $('.jparc-records p').textContent=chart.description;$('.jparc-records small').textContent=chart.note;
    $('.jparc-records svg').innerHTML=chart.svg;
   }
  }
  $('.jparc-records').hidden=lastReadout!==cache;
  $('#jparc-process').textContent=process;
 }
 language();paint();load();return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=DURATION){if(overview)time%=DURATION;else{time=DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
