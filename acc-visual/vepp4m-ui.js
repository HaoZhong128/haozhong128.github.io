import {v4Chapters,v4Notes,v4Sources} from './vepp4m-content.js';
import {DURATION,frameAt,clamp} from './vepp4m-physics.js';
import {v4Plot} from './vepp4m-plots.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
const number=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
export function mountVEPP4M(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=v4Chapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell vepp4m-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">VEPP-4M / BINP / NOVOSIBIRSK</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=vepp-4m" data-label="facts"></a></header><div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${v4Chapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="vepp4m-tag"></span><h2 id="vepp4m-title"></h2><p id="vepp4m-copy"></p></div></aside><section class="super-view"><div class="super-stage" id="vepp4m-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="vepp4m-retry" hidden></button></div><div class="super-tools" translate="no"><button id="vepp4m-reset"></button><button id="vepp4m-top"></button></div><div class="vepp4m-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="vepp4m-meter"><i></i></div></div><div class="super-caption" translate="no"><span id="vepp4m-metric"></span><span id="vepp4m-process"></span></div><div class="vepp4m-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 712 246" role="img"></svg></div><div class="super-legend" translate="no"><span><i class="vepp4m-electron"></i>e⁻</span><span><i class="vepp4m-positron"></i>e⁺</span><span><i class="vepp4m-gamma"></i>γ</span><span data-pion><i class="vepp4m-piplus"></i>π⁺</span><span data-pion><i class="vepp4m-piminus"></i>π⁻</span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="vepp4m-restart" aria-label="Restart">↺</button><label for="vepp4m-time"></label><input id="vepp4m-time" type="range" min="0" max="${DURATION}" step=".01" value="0"><output id="vepp4m-clock"></output></div></div></section></div><details class="super-notes" translate="no"><summary></summary><p></p><div>${v4Sources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,DURATION);onPause();paint();}
 on($('#vepp4m-time'),'input',e=>seek(+e.target.value,true));on($('#vepp4m-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});
 host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(v4Chapters[+el.dataset.step].start)));
 on($('#vepp4m-reset'),'click',()=>scene?.reset());on($('#vepp4m-top'),'click',()=>scene?.top());
 function language(){
  for(const [key,en,zh]of [['back','All facilities','全部装置'],['facts','Parameters & sources','参数与来源'],['manipulate','Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停']])$('[data-label='+key+']').textContent=words(en,zh);
  $('.super-heading h1').textContent=words('VEPP-4M · Measuring the Υ(1S) mass','VEPP-4M · 测量 Υ(1S) 质量');$('[data-overview]').textContent=words('Explore the complete machine','探索完整装置');
  host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(v4Chapters[+el.dataset.step].title,getLanguage()));
  $('#vepp4m-reset').textContent=words('Reset view','复位视角');$('#vepp4m-top').textContent=words('Top view','俯视');$('#vepp4m-retry').textContent=words('Reload model','重新加载模型');
  $('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(v4Notes,getLanguage());
  $('.vepp4m-records svg').setAttribute('aria-label',words('VEPP-4M beam optics and synthetic detector records, fixed axes','VEPP-4M 束流光学与合成探测记录，坐标固定'));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building VEPP-4M…','正在构建 VEPP-4M…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#vepp4m-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('VEPP-4M unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountV4Scene}=await import('./vepp4m-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountV4Scene($('#vepp4m-stage'),{quality,onSelect:id=>{const c=v4Chapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#vepp4m-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.vepp4m-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function paint(dt=.016){
  if(disposed)return;const frame=overview?{stage:'overview',local:time}:frameAt(time),chapter=v4Chapters.find(c=>c.id===frame.stage),key=frame.stage+':'+getLanguage();
  if(key!==lastContent){lastContent=key;$('#vepp4m-tag').textContent=overview?'VEPP-4M':words('OPERATING SEQUENCE','运行导览');$('#vepp4m-title').textContent=overview?words('From injection to a mass scan','从注入到质量扫描'):local(chapter.title,getLanguage());$('#vepp4m-copy').textContent=overview?words('Follow one electron and one positron bunch from VEPP-5 through VEPP-3 into the collider. Use the laser polarimeter to calibrate their energy and see how a series of KEDR events reveals a resonance.','跟随正负电子从 VEPP-5 经 VEPP-3 进入对撞环。观察激光极化测量如何辅助标定束能，再用 KEDR 记录的一系列事例找出共振峰。'):local(chapter.copy,getLanguage());$('#vepp4m-metric').textContent=overview?'VEPP-5 → VEPP-3 → VEPP-4M → KEDR':local(chapter.metric,getLanguage());host.querySelectorAll('[data-step]').forEach(el=>{const selected=v4Chapters[+el.dataset.step].id===frame.stage;el.classList.toggle('active',selected);
   if(selected){const list=el.closest('ol'),a=el.getBoundingClientRect(),b=list.getBoundingClientRect();
    if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom+6;
    if(a.top<b.top)list.scrollTop-=b.top-a.top+6;
   }el.setAttribute('aria-current',selected?'step':'false');});$('[data-overview]').classList.toggle('active',overview);}
  $('#vepp4m-time').value=String(time);$('#vepp4m-clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  let s;try{s=scene?.update(frame,dt,scrub);scrub=false;}catch(e){fail(e);return;}if(!s)return;
  $('.vepp4m-observation').hidden=true;$('.vepp4m-records').hidden=true;const f=s.progress,id=frame.stage;
  const h=s.kedr,z=s.spin,b=s.beams.at(-1),energy=s.energy;
  host.querySelectorAll('[data-pion]').forEach(el=>el.hidden=!h);
  const process=overview?words('Select equipment · drag to orbit','选择元件 · 拖动旋转'):h||s.scan?words('Synthetic event and counts','合成事例与计数'):z?words('Illustrative polarimetry','极化测量示意'):words('Schematic lengths and timing','尺寸与时间示意缩放');
  if(id==='gun')observe(words('Electron source','电子源'),'e⁻',words('Heated cathode · extraction','热阴极 · 引出电场'),f);
  else if(id==='conversion')observe(words('Tantalum target','钽转换靶'),f<.42?'e⁻':f<.58?'γ':'e⁻ + e⁺',f<.42?words('Drive beam','驱动电子'):f<.58?words('Bremsstrahlung','轫致辐射'):words('Pair creation','电子对产生'),f);
  else if(id==='damping')observe(words('Relative beam size','相对束宽'),number(200*s.damping.rms,1)+' %','430 MeV · 10.94 MHz',f);
  else if(id==='k500')observe(words('Relative to damping ring','相对于阻尼环'),number(b.p[1]+5.818,2)+' m','K-500 · e⁻',f);
  else if(id==='separation'||id==='merge')observe(words('Vertical orbit gap','竖直轨道间距'),number(100*s.delta/.12,0)+' %',id==='merge'?'KEDR':words('Local bump · relative scale','局部凸起 · 相对刻度'),f);
  else if(id==='rf')observe(words('Accelerating gap','加速间隙'),b.species==='electron'?'e⁻ →':'← e⁺','E ← · 181.8 MHz',f);
  else if(id==='polarization')observe(words('Polarization','极化度'),number(z.polarization*100,1)+' %',number(z.elapsedS,0)+' s · e⁻',f);
  else if(id==='laser')observe(words('Laser helicity','激光旋向'),z.helicity>0?'+1':'−1','527 nm · '+z.voltageKV+' kV',f);
  else if(id==='compton')observe(words('Photon flight','光子飞行距离'),z.scattered?number(z.distanceM,1)+' m':'e⁻ + γ',words('Backscattering','反向康普顿散射'),f);
  else if(id==='gem')observe(words('Up/down asymmetry','上下不对称度'),z.asymmetry==null?'—':number(100*z.asymmetry,2)+' %',words('Two helicities · simulated','两种旋向 · 模拟'),f);
  else if(id==='depolarize')observe(z.result?words('Inferred energy','反推束能'):words('Drive frequency','退极器频率'),z.result?number(z.result.energyMeV,3)+' MeV':number(z.frequencyHz/1000,3)+' kHz','P = '+number(z.polarization*100,1)+' %',f);
  else if(id==='trigger')observe(words('Readout groups','逻辑读出分组'),h.fragments.length+' / 8',h.built?words('Event assembled','事例已组装'):h.triggered?words('Readout in progress','正在读出'):words('Awaiting trigger','等待触发'),f);
  else if(id==='reconstruction')observe(h.candidate?words('Photon pair mass','双光子不变质量'):words('Fitted tracks','已拟合径迹'),h.candidate?number(h.pi0Mass*1000,1)+' MeV/c²':h.fits.length+' / 6',words('Pion hypothesis','π 介子假设'),f);
  else if(h)observe(words('After collision','对撞后时间'),number(h.timeNS,2)+' ns',id==='collision'?'6π± + 2γ':id==='tracking'?h.trackerHits.length+words(' tracker hits',' 个跟踪命中'):h.calo.length+words(' cell signals',' 个量能单元信号'),f);
  else if(id==='scan')observe(words('Completed settings','已完成能量点'),s.scan.points.length+' / 7',number(energy,2)+' MeV',f);
  else if(id==='mass')observe(s.scan.fit?words('Synthetic fit','合成数据拟合'):words('Trial mass','质量假设'),number(s.scan.trial.mass,2)+' MeV/c²','χ² = '+number(s.scan.trial.chi2,2),f);
  else if(!overview)observe(words('Beam energy','束流能量'),energy?number(energy,energy>1000?1:0)+' MeV':'e⁺',(b?.species==='positron'?'e⁺ · ':'e⁻ · ')+local(chapter.title,getLanguage()),f);
  const cache=key+':'+time;
  if(cache!==lastReadout){
   const chart=v4Plot(id,s,getLanguage());
   if(chart){
    lastReadout=cache;$('.vepp4m-records strong').textContent=chart.title;
    $('.vepp4m-records p').textContent=chart.description;$('.vepp4m-records small').textContent=chart.note;
    $('.vepp4m-records svg').innerHTML=chart.svg;
   }
  }
  $('.vepp4m-records').hidden=lastReadout!==cache;
  $('#vepp4m-process').textContent=process;
 }
 language();paint();load();return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=DURATION){if(overview)time%=DURATION;else{time=DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
