import {injectorReadout} from './injector-state.js';
import {injectionFrame} from './beam-routes.js';
import {boosterFrame} from './booster-state.js';
import {storageSequenceFrame} from './storage-state.js';
import {beamlineFrame} from './beamline-state.js';
export function mountParts(host,scene,onSeek){
 if(!scene?.parts?.length){host.innerHTML='';return;}
 const wasOpen=host.querySelector('details')?.open;
 host.innerHTML=`<details><summary>部件探索 <span>${scene.parts.length} 个部件 ＋</span></summary><div class="parts-body"><div class="assembly-switch"><button id="part-back">← 装置整体</button><button id="explode-parts" aria-pressed="false">展开部件</button></div><div class="part-list">${scene.parts.map(p=>`<button data-part="${p.id}" aria-pressed="false">${p.name}<span>↗</span></button>`).join('')}</div><section class="part-copy"><span>装置 / 部件</span><h3 id="part-title">选择一个部件</h3><p id="part-description">点击列表或模型，查看部件的作用与位置。</p></section><p class="parts-note">展开只移动设备，束流路径保留为位置参考。</p></div></details>`;
 function paintSelection(id){
  const part=scene.parts.find(p=>p.id===id);if(id&&!part)return;
  if(part)host.querySelector('details').open=true;
  host.querySelector('#part-title').textContent=part?.name??'装置整体';
  host.querySelector('#part-description').textContent=part?.description??(scene.exploded?'部件已展开，可选择单个部件查看作用与位置。':'已回到当前装置的完整视图。');
  let selected=null;
  host.querySelectorAll('[data-part]').forEach(button=>{const active=button.dataset.part===id;button.setAttribute('aria-pressed',active);if(active)selected=button;});
  // Reveal only on selection, within this list; never scroll the page or move focus.
  const list=host.querySelector('.part-list');
  if(selected&&list.clientHeight){
   const row=selected.getBoundingClientRect(),top=list.getBoundingClientRect().top+list.clientTop,bottom=top+list.clientHeight;
   if(row.top<top||row.height>list.clientHeight)list.scrollTop+=row.top-top;
   else if(row.bottom>bottom)list.scrollTop+=row.bottom-bottom;
  }
 }
 function select(id){const p=scene.parts.find(p=>p.id===id);if(!p)return;onSeek(p.step??0);scene.selectPart(id);paintSelection(id);}
 host.querySelectorAll('[data-part]').forEach(b=>b.addEventListener('click',()=>select(b.dataset.part)));
 host.querySelector('#part-back').addEventListener('click',()=>{scene.clearPart();paintSelection(null);});
 host.querySelector('#explode-parts').addEventListener('click',e=>{scene.setExploded(!scene.exploded);e.target.setAttribute('aria-pressed',scene.exploded);e.target.textContent=scene.exploded?'合拢部件':'展开部件';paintSelection(scene.selectedPart);});
 scene.onPartSelect=select;
 host.querySelector('details').open=!!wasOpen;
 const explode=host.querySelector('#explode-parts');explode.setAttribute('aria-pressed',String(!!scene.exploded));explode.textContent=scene.exploded?'合拢部件':'展开部件';
 if(scene.selectedPart)paintSelection(scene.selectedPart);
 return {leaveInspection(){
  if(!scene.disposed){if(scene.exploded)scene.setExploded(false);else if(scene.selectedPart)scene.clearPart();paintSelection(null);}
  explode.setAttribute('aria-pressed','false');explode.textContent='展开部件';
  host.querySelector('details').open=false;
 }};
}
export function paintExtraReadout(route,frame,state){
 const $=s=>document.querySelector(s);
 if(route==='linac'&&frame.step<2){
  const r=injectorReadout(frame);$('#lesson-observation').textContent=r.title;$('#lesson-explanation').textContent=r.text;$('#lesson-metric-label').textContent=frame.step===0?'本脉冲已发射 / 示意电子数':'当前束长 / 初始束长';$('#lesson-value').textContent=frame.step===0?`${r.emitted} / ${r.total}`:`${(r.remainingLength*100).toFixed(0)}%`;
  $('#lesson-meter').style.width=(frame.step===0?r.emitted/r.total:r.remainingLength)*100+'%';$('#injector-note').textContent=r.detail;
 }
 if(route==='linac'){$('#cut-position-control').hidden=frame.step!==2;if(frame.step===2)$('#injector-note').textContent='电子跟随行波的加速相位向前。剖切滑块可逐步打开结构。';}
 if(route==='booster'){
  const f=boosterFrame(frame.elapsed),group=frame.elapsed<12?'injection':frame.elapsed<28?'ramp':frame.elapsed<34?'extraction':'empty';
  const copy={
   'injection-approach':'这一轮只有一个束团。它沿注入线接近增强器，环内暂时为空。',
   'injection-septum':'隔板磁铁先作较大偏转。薄隔板把注入通道与环形轨道分开，束团逐渐靠近环轨道。',
   'injection-kick':'束团到达踢轨器时，短磁场脉冲接通。青色箭头表示偏转方向，将束团并入闭合轨道。',
   capture:'注入脉冲关闭，同一个小束团开始循环。下一束团继续等待。',
   accelerating:'同一个束团反复经过 RF 腔获得能量，弯转磁场同步增强。观察演示转速逐渐加快，轨道半径保持不变。',
   'full-energy':'束团已达到 6 GeV，继续在环内循环，等待引出踢轨器的同步脉冲。',
   'extraction-kick':'引出踢轨器在束团经过时接通，把它从闭合轨道推向外侧的引出通道。',
   'extraction-septum':'束团进入隔板磁铁的偏转通道，与环轨道分离，再沿引出线前进。',
   transfer:'同一个束团沿引出线离开，增强器环内已经没有束团。',
   empty:'上一束团已完全引出。保持空环后，才开始下一轮单束团注入。'
  };
  $('#lesson-observation').textContent=f.phaseLabel;$('#lesson-explanation').textContent=copy[f.phaseKey];
  $('#booster-occupancy').textContent=`${f.ringOccupancy} / 1`;
  $('#booster-speed').textContent=f.onRing?f.visualSpeed.toFixed(1)+'×':'—';
  document.querySelectorAll('[data-sequence]').forEach(el=>el.classList.toggle('active',el.dataset.sequence===group));
  for(const key of ['injection','extraction']){const el=$(`#${key}-pulse`),active=f.kickerPulses[key]>.01;el.textContent=`${key==='injection'?'注入':'引出'}踢轨 · ${active?'脉冲开启':'待机'}`;el.classList.toggle('active',active);}
  if(!f.visible){$('#lesson-metric-label').textContent='本轮束团状态';$('#lesson-value').textContent='已引出';$('#lesson-meter').style.width='0%';}
  $('#lesson-scrub').setAttribute('aria-valuetext',`${f.phaseLabel}，环内 ${f.ringOccupancy} 个束团，${frame.elapsed.toFixed(1)} 秒`);
 }
 if(route==='storage'){
  const inject=state.storageDetail==='injection',heps=state.storageDetail==='heps';$('.explorer').classList.toggle('injection-mode',inject);$('.explorer').classList.toggle('heps-mode',heps);
  if(state.storageDetail==='ring'){
   const f=storageSequenceFrame(frame.elapsed);
   $('#lesson-observation').textContent=f.title;$('#lesson-explanation').textContent=f.text;
   $('#lesson-metric-label').textContent=frame.step<2?'储存束能量':'电子束能量 · 损失量示意';$('#lesson-value').textContent=f.energyGeV.toFixed(3)+' GeV';
   $('#storage-process-label').textContent=frame.step===0?'满能束团 · 注入状态':frame.step===1?'运行状态':frame.step===2?'本次通过 · 已发出的示意波包':'本次通过 · RF 已补回';
   $('#storage-process-value').textContent=frame.step===0?(f.injection.captured?'已进入预留桶位':'BOOSTER → HEBT → 储存环'):frame.step===1?'闭合循环 · 速度 ≈ c':frame.step===2?`${f.emittedCount} / 8 · 光子独立向前`:`${f.gainedMeV.toFixed(2)} / 3.00 MeV`;
   if(frame.step===3){$('#lesson-meter').style.width=f.gainedMeV/3*100+'%';$('#lesson-metric-label').textContent='束流能量 / 下方进度为补能比例';}
   $('#lesson-scrub').setAttribute('aria-valuetext',`${f.title}，${frame.elapsed.toFixed(1)} 秒`);
  }
  if(inject){const f=injectionFrame(frame.elapsed);$('#lesson-observation').textContent=f.phase;$('#lesson-explanation').textContent='紫色空心环跟踪 B01 空桶。橙色旧束和蓝色新束在增强器内合并，再回到 B01。每轮增加初始电荷的 25% 为示意值。';$('#lesson-count').textContent=`第 ${f.cycle} / 3 轮`;$('#lesson-stage-name').textContent=`B01 · 已完成 ${f.completed} 轮`;
   $('#lesson-metric-label').textContent='B01 束团电荷 / 初始值';$('#lesson-value').textContent=f.charge.toFixed(2)+'×';$('#lesson-meter').style.width=(f.charge-1)/.75*100+'%';$('#lesson-scrub').setAttribute('aria-valuetext',`第${f.cycle}轮，${f.phase}，${Math.round(frame.elapsed)}秒`);
  }
  if(heps){$('#lesson-observation').textContent='HEPS 改进型混合 7BA';$('#lesson-explanation').textContent='一个单元包含 5 块 BLG、2 块 BD、4 块 ABF，以及 14 块四极、6 块六极、2 块八极磁铁。可在部件探索中逐类定位。';$('#lesson-stage-name').textContent='7BA · 结构概念展开';$('#lesson-metric-label').textContent='储存环重复单元';$('#lesson-value').textContent='48 × 7BA';}
 }
 if(route==='beamlines'){
  const f=beamlineFrame(frame.elapsed,state.photonEnergy);
  $('#lesson-observation').textContent=f.title;$('#lesson-explanation').textContent=f.text;
  $('#beam-acceptance').textContent=`${f.acceptedCount} / ${f.rayCount} 条示意光线`;
  $('#beam-rejected').textContent=`${f.blockedCount} 条${f.time<8?'将在':'已被'}前端吸收`;
  if(frame.step>=2){$('#lesson-metric-label').textContent='选择的中心光子能量';$('#lesson-value').textContent=f.energyKeV.toFixed(1)+' keV';}
 }
 if($('#focus-info'))$('#focus-info').textContent=$('#lesson-observation')?.textContent??'';
}
