import {superChapters,superNotes} from './superkekb-content.js';
import {SUPER_DURATION,superFrame,detectorState} from './superkekb-physics.js';
import {diagnostic,drawDiagnostic} from './superkekb-diagnostics.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
export function mountSuperKEKB(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,loadAttempt=0;
 const step=superChapters.find(c=>c.id===startStep);if(step){time=step.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">SUPERKEKB / BELLE II · TSUKUBA</span><h1>Two beams. One encounter.</h1></div><a class="super-facts-link" href="#/facility?id=superkekb" data-label="facts"></a></header>
 <div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-super-overview></button><ol class="super-chapters">${superChapters.map((c,i)=>`<li><button data-super-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="super-tag"></span><h2 id="super-title"></h2><p id="super-copy"></p></div></aside>
 <section class="super-view"><div class="super-stage" id="super-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="super-retry" hidden></button></div><div class="super-tools" translate="no"><button id="super-reset"></button><button id="super-top"></button></div><div class="super-event-record" translate="no" hidden><header><span>SIM · μ⁻μ⁺</span><span id="super-event-phase"></span></header><div class="super-event-counts"></div><div class="super-fit-record"></div></div>
 <div class="super-caption" translate="no"><span id="super-metric"></span><span id="super-process"></span></div><div id="super-diag" translate="no" hidden><div style="display:grid;grid-template-columns:minmax(135px,29%) 1fr;align-items:center;gap:16px;padding:8px 17px;border-top:1px solid #dfeaf3"><canvas width="480" height="80" style="width:100%;max-height:46px"></canvas><div style="font-size:11px;color:#4e6e87;line-height:1.5"><strong style="color:#173755;font-weight:600"></strong><div></div></div></div></div><div class="super-legend" translate="no"><span><i class="super-electron"></i>e⁻</span><span><i class="super-positron"></i>e⁺</span><span><i class="super-photon"></i>γ</span><span data-label="manipulate"></span></div>
 <div class="super-transport"><div class="super-timeline" translate="no"><button id="super-restart" aria-label="Restart">↺</button><label for="super-time"></label><input id="super-time" type="range" min="0" max="${SUPER_DURATION}" step=".01" value="0"><output id="super-clock"></output></div></div></section></div>
 <details class="super-notes" translate="no"><summary></summary><p></p><div><a href="https://www2.kek.jp/proffice/Pamphlets/ACCL/SuperKEKB_E.pdf" target="_blank" rel="noopener noreferrer">KEK · SuperKEKB</a><a href="https://www-linac.kek.jp/linac-com/report/skb-tdr/4_LatticeDesign2020_10_19.pdf#page=10" target="_blank" rel="noopener noreferrer">SuperKEKB design</a><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8211830/" target="_blank" rel="noopener noreferrer">Positron source / injector</a><a href="https://www.belle2.org/about_us/belle_ii_detector/" target="_blank" rel="noopener noreferrer">Belle II detector</a><a href="https://www-linac.kek.jp/linac-paper/2025/eefact25-iida-injection.pdf#page=1" target="_blank" rel="noopener noreferrer">KEK · BT</a><a href="https://www-linac.kek.jp/linac-paper/2018/eefact18-iida-dampingring.pdf#page=2" target="_blank" rel="noopener noreferrer">KEK · DR</a><a href="https://www-linac.kek.jp/skekb/status/web/status_plan.html" target="_blank" rel="noopener noreferrer">KEK · 2026ab</a></div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 function pause(){onPause();}
 function seek(value){overview=false;time=Math.max(0,Math.min(SUPER_DURATION,value));pause();paint();}
 on($('#super-time'),'input',e=>seek(+e.target.value));on($('#super-restart'),'click',()=>seek(0));on($('[data-super-overview]'),'click',()=>{overview=true;pause();paint();});
 host.querySelectorAll('[data-super-step]').forEach(el=>on(el,'click',()=>seek(superChapters[+el.dataset.superStep].start)));
 on($('#super-reset'),'click',()=>scene?.reset());on($('#super-top'),'click',()=>scene?.top());
 function language(){
  $('[data-label=back]').textContent=words('← All facilities','← 全部装置');$('[data-label=facts]').textContent=words('Parameters & sources ↗','参数与来源 ↗');$('.super-heading h1').textContent=words('Two beams. One encounter.','两束粒子，一次相遇。');
  $('[data-super-overview]').textContent=words('↗ Explore the complete machine','↗ 探索完整装置');host.querySelectorAll('[data-super-step]').forEach(el=>el.querySelector('b').textContent=local(superChapters[+el.dataset.superStep].title,getLanguage()));
  $('#super-reset').textContent=words('Reset view','复位视角');$('#super-top').textContent=words('Top view','俯视');$('#super-retry').textContent=words('Reload model','重新加载模型');$('[data-label=manipulate]').textContent=words('Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停');$('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(superNotes,getLanguage());
  $('#super-restart').setAttribute('aria-label',words('Restart','重新开始'));
  const refs=['KEK · SuperKEKB',words('Ring lattice','主环磁格'),words('Positron source','正电子源'),words('Belle II detector','Belle II 探测器'),'KEK · BT','KEK · DR','KEK · 2026ab'];
  host.querySelectorAll('.super-notes a').forEach((el,i)=>el.textContent=refs[i]);
 }
 on(document,'languagechange',()=>{language();paint();});
 function fail(error){if(disposed)return;failed=true;pause();$('.super-recovery').hidden=false;$('.super-recovery p').textContent=words('The model is unavailable. Your position is preserved.','模型暂时不可用，已保留当前位置。');$('#super-retry').hidden=false;scene?.dispose();scene=null;console.error('SuperKEKB unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=words('Building SuperKEKB…','正在构建 SuperKEKB…');$('#super-retry').hidden=true;
  try{const attempt=loadAttempt++,{mountSuperScene}=await import('./superkekb-scene.js'+(attempt?'?retry='+attempt:''));if(disposed)return;scene=mountSuperScene($('#super-stage'),{quality,onState:state=>{if(disposed)return;failed=state==='lost';if(failed)pause();$('.super-recovery').hidden=!failed;$('.super-recovery p').textContent=words('The 3D context was interrupted. Reload to continue.','三维显示中断，可重新加载继续。');$('#super-retry').hidden=false;}});$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}
 }
 on($('#super-retry'),'click',()=>{scene?.dispose();scene=null;load();});
 let lastContent='',lastRecord='';
 function paint(dt=.016){if(disposed)return;const frame=overview?{stage:'overview',local:time,index:-1}:superFrame(time),chapter=superChapters[frame.index],locale=getLanguage(),key=frame.stage+locale;
  if(key!==lastContent){lastContent=key;$('#super-tag').textContent=overview?words('SUPERKEKB / COMPLETE MACHINE','SUPERKEKB / 全装置'):local(chapter.tag,locale);$('#super-title').textContent=overview?words('The injector, two rings and Belle II','注入器、双环与 Belle II'):local(chapter.title,locale);$('#super-copy').textContent=overview?words('Choose a process on the left to follow its beam. All chapters use this same model, keeping the injector, damping ring, main rings and interaction point in context.','点击左侧过程跟随束流。所有步骤在同一个模型上展开，保留注入器、阻尼环、主环与对撞点之间的位置关系。'):local(chapter.copy,locale);$('#super-metric').textContent=overview?'HER 7 GeV · LER 4 GeV · 3016.315 m':local(chapter.metric,locale);host.querySelectorAll('[data-super-step]').forEach(el=>el.setAttribute('aria-current',String(+el.dataset.superStep===frame.index)));$('[data-super-overview]').setAttribute('aria-pressed',String(overview));}
  $('#super-time').value=time;$('#super-clock').textContent=time.toFixed(1)+' / '+SUPER_DURATION+' s';$('#super-time').disabled=overview;
  const box=$('#super-diag');box.hidden=overview;
  if(!overview){const diag=diagnostic(frame,locale==='zh');
   if(box.dataset.view!==key||box.dataset.clock!==String(frame.local)){
    box.dataset.view=key;box.dataset.clock=String(frame.local);
    const name=box.querySelector('strong');name.textContent=diag.title;name.nextElementSibling.textContent=diag.note;
    $('#super-process').textContent=diag.process;drawDiagnostic(box.querySelector('canvas'),diag);
   }
  }else $('#super-process').textContent=words('10 representative bunches per ring','每环显示 10 个示例束团');


  const record=$('.super-event-record');record.hidden=frame.stage!=='detector';
  if(frame.stage==='detector'){const d=detectorState(frame.local),signature=[locale,d.phase,d.hits.length].join(':');if(signature!==lastRecord){lastRecord=signature;$('#super-event-phase').textContent=words({approach:'Incoming beams',hits:'Detector hits',trigger:'Trigger decision',readout:'Readout',hlt:'HLT',reconstruction:'Track fit'}[d.phase],{approach:'入射束流',hits:'探测器命中',trigger:'触发选择',readout:'组装与读出',hlt:'高级触发',reconstruction:'径迹拟合'}[d.phase]);$('.super-event-counts').innerHTML=['PXD','SVD','CDC','TOP','ECL','KLM'].map(name=>`<div><span>${name}</span><strong>${d.hits.filter(h=>h.detector===name).length}</strong></div>`).join('');$('.super-fit-record').innerHTML=d.reconstructed?d.measurements.map((m,i)=>`<div><b>${m.charge>0?'μ⁺':'μ⁻'}</b><span>p<sub>T</sub> ${m.pT.toFixed(3)} GeV/c</span><span>p ${m.p.toFixed(3)} GeV/c</span><span>E ${m.energy.toFixed(3)} GeV</span></div>`).join('')+`<small>${words('E inferred from fitted momentum and muon mass, not ECL deposited energy.','E 由拟合动量与缪子质量推算，非 ECL 沉积能量。')}</small>`:`<p>${d.phase==='trigger'?words('Detector primitives → L1 decision','探测器触发信息 → 一级判选'):d.phase==='hlt'?words('Software selection before the offline fit.','软件筛选通过后，进行离线拟合。'):d.acquired?words('Combining readout from the selected event.','合并所选事例各子系统的读出。'):words('Signals appear only after a particle reaches each layer.','粒子抵达相应探测层后，才显示命中记录。')}</p>`;}}
  if(scene&&!failed)try{scene.update(frame,dt);}catch(error){fail(error);}
 }
 language();paint();load();
 return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=SUPER_DURATION){if(overview)time%=SUPER_DURATION;else{time=SUPER_DURATION;pause();}}},update:paint,restartIfEnded(){if(time>=SUPER_DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
