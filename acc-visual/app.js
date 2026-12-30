import {aboutMarkup,pageTitle} from './accelerator-home.js';
import {mountAtlasDirectory,mountAtlasFacility} from './atlas-ui.js';
import {mountBepc} from './bepc-ui.js';
import {readBepcView} from './bepc-content.js';
import {installLanguageUI} from './i18n-ui.js';
import {createAppNavigation} from './app-navigation.js';
import { devices, guideSteps, references, getLessonSteps } from './content.js';
import {facilityMap} from './facility-map.js';
import {exchangeMarkup,updateExchange} from './heps-exchange-ui.js';
import {radiationMarkup,updateRadiationPanel} from './radiation-ui.js';
import {storage,booster,linac,beamline,beamAngles,focusPoints} from './layout.js';
import {transferCurves} from './beam-routes.js';
import { advanceTime, normalizeRoute, clamp, DEFAULT_PLAYBACK_SPEED, isHepsRoute } from './state.js';
import {lessonFrame,tourFrame,TOUR_DURATION,scanLessonTime,advanceLessonTime,lessonDuration,lessonStepCount,STEP_DURATION} from './learning.js';
import {lessonMarkup,updateLessonPanel,syncLessonControls} from './lesson-ui.js';
import {mountPrinciples} from './principles-ui.js';
import {createPrincipleSession,principleHistoryState} from './principle-session.js';
import {principleHash,stepPrincipleTime,entries as principleEntries} from './principles-catalog.js';
import {mountTomography} from './tomography-ui.js';
import {updateMechanism} from './mechanism-ui.js';
import {mountEnergyChart} from './parameter-charts.js';
import {mountParts,paintExtraReadout} from './exploration-ui.js';
import {installPlaybackShortcut} from './playback-shortcuts.js';
import {uiIcon} from './ui-icons.js';
import {bindFacilityContext,refreshFacilityRendering,facilityPlaybackAllowed} from './facility-context.js';
import {captureFacilityState,restoreFacilityState} from './facility-session.js';
import {readTourPresentation,restoreTourPresentation} from './tour-share.js';
import {readLessonPresentation,applyLessonPresentationState,restoreLessonPresentation} from './lesson-share.js';
import {principleDeviceReturnMarkup} from './principle-device-links.js';

const $=s=>document.querySelector(s);
const languageUI=installLanguageUI();
const navigation=createAppNavigation();
const principleSession=createPrincipleSession();
const state={route:normalizeRoute(navigation.hash),playing:!matchMedia('(prefers-reduced-motion: reduce)').matches,speed:DEFAULT_PLAYBACK_SPEED,time:0,guideTime:0,guideStep:-1,lessonTime:0,lessonStep:-1,lab:'magnet',labValue:1,scanAngle:0,manualScan:false,selected:null,layers:{beam:true,labels:true,building:false,equipment:true}};
Object.assign(state,{cutaway:true,cutPosition:68,storageDetail:'ring',photonEnergy:12,labPhase:0,quality:'fine',labParams:{magnet:{value:1,phase:0},rf:{value:1,phase:0},undulator:{value:1,phase:0}}});
let lastLessonPaint=-1,lastGuidePaint=-1,guideEnteredAt=0;
let pendingTourPresentation=null;
let pendingLessonPresentation=null;
let uiFrame=0,lastRender=0,colliderController=null,atlasController=null,labController=null,tomographyController=null,energyChart=null,partController=null;
let scene=null,sceneLoading=false,sceneFailed=false,lastFrame=performance.now(),toastTimer,contextLost=false,facilityContext=null,facilityPausePending=false,sceneReady=false,savedFacilityState=null;
const iconPaths={
 linac:'<path d="M3 19h32M5 14v10M10 12v14M15 13v12M20 12v14M25 13v12M30 14v10M4 9h29M8 9v4M28 9v4"/>',
 booster:'<ellipse cx="19" cy="19" rx="15" ry="11"/><ellipse cx="19" cy="19" rx="11" ry="7"/><path d="m5 11 5 2M29 25l5 3M12 7v5M25 26v5"/>',
 storage:'<ellipse cx="19" cy="19" rx="15" ry="11"/><ellipse cx="19" cy="19" rx="11" ry="7"/><path d="m28 9 5-5M33 15l5-2M34 22l4 1M28 28l5 5M14 29l-1 6M5 24l-5 3"/>',
 beamlines:'<path d="M2 22h34M5 19v6M14 13v14M11 13h6v14h-6zM23 15l6 5-6 5M30 12h6v18h-6M3 22l30-8"/>',
 endstations:'<path d="M5 31h29M10 25h12v6H10zM13 14h6v11h-6zM28 8h6v20h-6zM2 18h11M19 18h9M11 12h10M16 7v5M28 12h6M28 24h6"/>'
};
function deviceIcon(id){return `<svg viewBox="0 0 38 38" aria-hidden="true">${iconPaths[id]}</svg>`}
function stats(items){return `<div class="hero-stats">${items.map(([v,u,n])=>`<div class="stat"><div class="stat-value">${v}<small>${u}</small></div><span class="stat-name">${n}</span></div>`).join('')}</div>`}
function chart(kind='flat'){return `<svg class="mini-chart" viewBox="0 0 180 55" aria-hidden="true"><path class="grid" d="M0 10h180M0 30h180M0 50h180M30 0v55M90 0v55M150 0v55"/><path class="curve" d="${kind==='ramp'?'M0 49C28 49 30 38 52 34S88 21 112 13S151 5 180 5':'M0 29h20l4-2 4 5 4-5 4 3h32l4-2 4 3 5-2h34l4 2 4-4 4 3h52'}"/></svg>`}
function panel(kicker,title,body,footer='教学参数 · 非实时数据'){return `<div class="floating-panel"><div class="panel-kicker">${kicker}<span>↗</span></div><div class="panel-title">${title}</div>${body}<div class="panel-foot"><span>${footer}</span></div></div>`}
function updateNavigation(){
 $('#device-nav').innerHTML=devices.map(d=>`<a class="device-card ${state.route===d.id?'active':''}" href="#/${d.id}" data-select="${d.id}" style="--accent:${d.color}" ${state.route===d.id?'aria-current="page"':''}><span class="device-icon">${deviceIcon(d.id)}</span><div><h3>${d.name}</h3><span class="device-en">${d.en}</span><p class="device-purpose">${d.short}</p></div><span class="card-number">${d.number}</span><span class="card-arrow">↗</span></a>`).join('');
 document.querySelectorAll('[data-nav]').forEach(el=>{
  const current=el.dataset.nav===state.route;
  const inDirectory=el.dataset.nav==='home'&&['facility','collider'].includes(state.route);
  el.classList.toggle('active',current||inDirectory);
  if(current)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
 });
}
function mapMarkup(current,compact=false){
 const points={linac:[focusPoints.linac[0],focusPoints.linac[2]],booster:[booster.x,booster.z],storage:[40,-30],beamlines:[-4,73],endstations:beamline(3).end};
 return '<section class="overview-map '+(compact?'compact':'')+'" aria-label="装置位置示意图"><div class="map-heading"><span>装置位置</span><span>'+(current?'● 当前模块':'HEPS / PLAN')+'</span></div><svg viewBox="-100 -105 225 215" role="group" aria-label="点击定位五大装置"><circle class="map-ring" cx="'+storage.x+'" cy="'+storage.z+'" r="'+storage.r+'"/><circle class="map-booster" cx="'+booster.x+'" cy="'+booster.z+'" r="'+booster.r+'"/><path class="map-linac" d="M'+linac.start.join(' ')+'L'+linac.end.join(' ')+'"/>'+transferCurves.map(c=>'<polyline class="map-transfer" points="'+Array.from({length:65},(_,i)=>{const p=c.getPoint(i/64);return p.x+','+p.z;}).join(' ')+'"/>').join('')+beamAngles.map((a,i)=>{const b=beamline(i);return '<path class="map-light" d="M'+b.start.join(' ')+'L'+b.end.join(' ')+'"/>'}).join('')+devices.map(d=>{const p=points[d.id];return '<a href="#/'+d.id+'" data-select="'+d.id+'" aria-label="定位'+d.name+'" '+(current===d.id?'aria-current="true"':'')+'><g class="map-marker '+(current===d.id?'active':'')+'" transform="translate('+p[0]+' '+p[1]+')"><circle r="11"/><text y="3.5">'+d.number+'</text></g></a>'}).join('')+'</svg><p>环内注入 · 环中储存 · 切向出光</p></section>';
}
function renderHepsNavigation(){const route=state.route;$('#story').insertAdjacentHTML('afterbegin',`<nav class="facility-subnav" aria-label="HEPS 导航"><a href="#/home">← 装置目录</a><strong>HEPS</strong><a href="#/overview" ${route==='overview'?'aria-current="page"':''}>总览</a><a href="#/tour" ${route==='tour'?'aria-current="page"':''}>导览</a><a href="#/heps-about" ${route==='heps-about'?'aria-current="page"':''}>资料</a></nav>`);}
function overviewContent(){
 const selected=devices.find(d=>d.id===state.selected);
 $('.explorer').classList.toggle('has-selection',!!selected);
 if(selected){
  $('#story').innerHTML='<button class="back-to-all" id="clear-selection">← 返回整机视角</button><span class="eyebrow">'+selected.number+' / '+selected.en+'</span><h1 class="selection-title">'+selected.name+'<em>'+selected.short+'。</em></h1><p class="intro">'+selected.intro+'</p>'+stats(selected.stats)+'<div class="story-actions"><a class="primary-button" href="#/'+selected.id+'">进入装置详情 <span>↗</span></a></div><p class="selection-note">已在总览中定位 · 可继续旋转观察</p>';
  $('#clear-selection').addEventListener('click',clearSelection);
 }else{
  $('#story').innerHTML='<span class="eyebrow" translate="no">HEPS-light-explorer</span><h1>追光，<br><em>从一束电子<br>开始。</em></h1><p class="intro">探索电子如何产生、加速与循环，<br>看见光抵达样品的完整路径。</p><div class="story-actions"><a class="primary-button" href="#/tour" data-start-tour>开始追光之旅 <span>↗</span></a><button class="secondary-link" id="explore-machine">自由探索装置 <span>↓</span></button></div>'+stats([['6','GeV','储存环电子能量'],['1360.4','m','储存环周长']]);
  $('#explore-machine').addEventListener('click',()=>{document.querySelector('[data-device="storage"]')?.focus();toast('点击模型、标注或下方卡片，定位一处装置')});
 }
 $('#scene-overlay').innerHTML='<details class="overview-locator"><summary><span>⌖</span> 装置位置图 <i>＋</i></summary>'+mapMarkup(state.selected)+'</details><div class="model-context"> <span class="context-index">'+(selected?selected.number+' / 05':'01 — 05')+'</span><span>'+(selected?selected.name+' · '+selected.short:'从整体，走进每一处细节')+'</span></div>';
 $('#scene-subtitle').textContent=selected?'总览定位 / '+selected.name:'高能同步辐射光源 · 交互装置模型';
 document.querySelectorAll('.device-card').forEach(el=>{el.classList.toggle('selected',el.dataset.select===state.selected);if(state.route==='overview')el.setAttribute('aria-current',el.dataset.select===state.selected?'true':'false')});
 renderHepsNavigation();
}
function selectDevice(id){
 if(!devices.some(d=>d.id===id))return;
 if(state.route!=='overview'){navigation.navigate('#/'+id);return;}
 state.selected=id;scene?.focusDevice(id);overviewContent();$('#story').scrollTop=0;
}
function clearSelection(){state.selected=null;scene?.restoreOverviewView();overviewContent();}
function hoverDevice(id){
 document.querySelectorAll('.device-card').forEach(el=>el.classList.toggle('is-hovered',el.dataset.select===id));
 const d=devices.find(d=>d.id===id),hint=$('#hover-hint');
 if(hint){hint.hidden=!d;hint.textContent=d?d.name+' · '+d.short:'';}
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-select]');if(a&&state.route==='overview'&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();selectDevice(a.dataset.select)}});
$('#device-nav').addEventListener('pointerover',e=>{const a=e.target.closest('[data-select]');if(a&&state.route==='overview')scene?.hoverDevice(a.dataset.select)});
$('#device-nav').addEventListener('pointerleave',()=>scene?.hoverDevice(null));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.route==='overview'&&state.selected&&!$('#help-dialog').open)clearSelection()});
function deviceContent(device){
 pendingLessonPresentation=readLessonPresentation(navigation.hash);
 if(applyLessonPresentationState(state,pendingLessonPresentation))syncPresentationControls();
 const next=devices.find(d=>d.id===device.next);
 $('#story').innerHTML=`<div class="breadcrumb"><a href="#/overview">装置总览</a><span>/</span>${device.name}</div><span class="eyebrow">${device.number} / ${device.en}</span><h1>${device.title}</h1><p class="intro">${device.intro}</p>${stats(device.stats)}<div class="steps-heading">拆开原理，看见过程 <span>点击步骤联动模型</span></div><div class="device-steps">${getLessonSteps(device,state.storageDetail).map(([title,copy],i)=>`<div class="step-item"><button class="step-button" data-step="${i}" aria-expanded="${i===0}" aria-controls="step-copy-${i}"><span class="step-number">0${i+1}</span>${title}<span class="step-chevron">${i===0?'−':'+'}</span></button><p class="step-copy" id="step-copy-${i}" ${i!==0?'hidden':''}>${copy}</p></div>`).join('')}</div><p class="device-note">${device.note}</p><a href="#/${device.next}" class="next-link">${next?'下一站 · '+next.name:'返回装置总览'}<span>→</span></a>`;
 $('#story .breadcrumb').insertAdjacentHTML('afterend',principleDeviceReturnMarkup(navigation.hash,principleEntries));
 $('#scene-overlay').innerHTML=lessonMarkup(device,state.storageDetail);
 if(device.id==='storage')$('#story').insertAdjacentHTML('beforeend','<div class="injection-explainer"><strong>跟住同一个 B01 桶位</strong>① 旧束团抽出、回到增强器<br>② 与新束流合并，补充电荷<br>③ 回注原桶位，继续循环<small>青色为回收束团，蓝色为已升能的新束流，紫色圈为目标桶位。连续三轮可拖动时间轴逐步查看。</small></div>');
 if(device.id==='booster'){$('.mechanism-control').insertAdjacentHTML('beforeend','<div id="energy-chart-host"></div>');energyChart=mountEnergyChart($('#energy-chart-host'),{onSeek:seconds=>{state.lessonTime=seconds;updateLesson(false,true)}});}
 $('.device-steps').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b)chooseLessonStep(+b.dataset.step)});
 $('.lesson-segments').addEventListener('click',e=>{const b=e.target.closest('[data-lesson-seek]');if(b)chooseLessonStep(+b.dataset.lessonSeek)});
 $('#lesson-scrub').addEventListener('input',e=>{state.lessonTime=+e.target.value;state.manualScan=false;updateLesson(false,true)});
 $('#restart-lesson').addEventListener('click',()=>{state.playing=true;chooseLessonStep(0);syncPlayback()});
 $('#scan-angle')?.addEventListener('input',e=>{state.scanAngle=+e.target.value;state.manualScan=true;state.lessonTime=scanLessonTime(state.scanAngle);state.playing=false;updateLesson(false,true);syncPlayback()});
 $('#auto-scan')?.addEventListener('click',()=>{state.playing=true;chooseLessonStep(1);syncPlayback()});
 if(device.id==='endstations')tomographyController=mountTomography($('#tomography-host'),pendingLessonPresentation?.tomography);
 document.querySelectorAll('[data-cutaway]').forEach(b=>b.addEventListener('click',()=>{state.cutaway=b.dataset.cutaway==='true';scene?.setCutaway(state.cutaway);seekLesson(2)}));
 document.querySelectorAll('[data-storage-detail]').forEach(b=>b.addEventListener('click',()=>{state.storageDetail=b.dataset.storageDetail;refreshLessonSteps(device);scene?.setStorageDetail(state.storageDetail);partController=mountParts($('#part-inspector'),scene,seekLesson);chooseLessonStep(0)}));
 if($('#cut-position')){
  $('#cut-position').value=state.cutPosition;$('#cut-position-value').textContent=Math.round((state.cutPosition+24)/92*100)+'%';
  $('#cut-position').addEventListener('input',e=>{state.cutPosition=+e.target.value;scene?.setCutPosition(state.cutPosition);$('#cut-position-value').textContent=Math.round((state.cutPosition+24)/92*100)+'%';});
 }
 $('#photon-slider')?.addEventListener('input',e=>{state.photonEnergy=+e.target.value;scene?.setPhotonEnergy(state.photonEnergy);updateLesson(false,true)});
 updateLesson(true);
}
function syncPresentationControls(){
 $('#speed').value=String(state.speed);
 for(const [key,value] of Object.entries(state.layers)){const button=$('#layer-'+key);button.classList.toggle('active',value);button.setAttribute('aria-pressed',String(value));}
}
function applySharedLessonView(){if(pendingLessonPresentation&&restoreLessonPresentation(scene,pendingLessonPresentation))pendingLessonPresentation=null;}
function refreshLessonSteps(device){
 syncLessonControls(device,state.storageDetail);
 $('.device-steps').innerHTML=getLessonSteps(device,state.storageDetail).map(([title,copy],i)=>`<div class="step-item"><button class="step-button" data-step="${i}" aria-expanded="${i===0}" aria-controls="step-copy-${i}"><span class="step-number">0${i+1}</span>${title}<span class="step-chevron">${i===0?'−':'+'}</span></button><p class="step-copy" id="step-copy-${i}" ${i!==0?'hidden':''}>${copy}</p></div>`).join('');
}
function chooseLessonStep(step){
 if(!devices.some(d=>d.id===state.route))return;
 // Explicit chapter navigation supersedes a pending shared or recovery view.
 pendingLessonPresentation=null;savedFacilityState=null;
 partController?.leaveInspection();seekLesson(step);
}
function seekLesson(step){
 if(!devices.some(d=>d.id===state.route))return;
 state.lessonTime=clamp(step,0,lessonStepCount(state.route,state.storageDetail)-1)*STEP_DURATION;state.manualScan=false;updateLesson(true);
}
function updateLesson(force=false,refresh=false){
 const device=devices.find(d=>d.id===state.route);if(!device||!$('#lesson-scrub'))return;
 if(!force&&!refresh&&lastLessonPaint===state.lessonTime&&scene?.learningFrame?.elapsed===state.lessonTime)return;
 let frame=lessonFrame(device.id,state.lessonTime,state.storageDetail);
 if(!state.manualScan)state.scanAngle=frame.scanAngle;
 if(device.id==='storage'&&frame.step>0&&state.storageDetail==='lattice'){state.storageDetail='ring';state.lessonTime+=STEP_DURATION;refreshLessonSteps(device);scene?.setStorageDetail('ring');partController=mountParts($('#part-inspector'),scene,seekLesson);frame=lessonFrame(device.id,state.lessonTime,state.storageDetail);force=true;}
 const changed=frame.step!==state.lessonStep;
 if(scene?.route===state.route)scene.setLearningFrame(frame,force);
 if(changed||force){
  state.lessonStep=frame.step;
  $('.lesson-panel').scrollTop=0;
  document.querySelectorAll('[data-step]').forEach((b,i)=>{const active=i===frame.step;b.setAttribute('aria-expanded',active);b.setAttribute('aria-current',active?'step':'false');b.querySelector('.step-chevron').textContent=active?'−':'+';$('#step-copy-'+i).hidden=!active});
 }
 if(force||refresh||changed||uiFrame%4===0){updateLessonPanel(frame,device,state.scanAngle);updateMechanism(device.id,frame,state);paintExtraReadout(device.id,frame,state);energyChart?.update(frame);tomographyController?.update(frame);lastLessonPaint=frame.elapsed;}
}
function tourContent(){
 pendingTourPresentation=readTourPresentation(navigation.hash);
 if(pendingTourPresentation){
  const p=pendingTourPresentation;state.guideTime=p.time;guideEnteredAt=p.enteredAt;state.playing=false;state.speed=p.speed;state.focus=p.focus;state.layers={...p.layers};syncPresentationControls();
 }
 $('#story').innerHTML=`<span class="eyebrow">FOLLOW THE ELECTRON</span><h1>从一颗电子，<br>开始追光。</h1><p class="intro">近看每一次变化，<br>也看见整座装置的运行。</p><ol class="tour-steps">${guideSteps.map((s,i)=>`<li><button class="tour-step-button" data-tour-step="${i}"><span class="tour-number">${String(i+1).padStart(2,'0')}</span><span>${s.name}</span></button></li>`).join('')}</ol><button class="secondary-link" id="restart-tour" style="background:none;padding:0">↻ 从头观看</button>`;
 $('#scene-overlay').innerHTML=`${panel('CAMERA JOURNEY','当前环节',`<div class="tour-device" id="tour-device">直线加速器</div><div class="panel-value" id="tour-energy">电子源</div>${exchangeMarkup()}<p class="tour-observation" id="tour-observation"></p>${radiationMarkup()}<button id="tour-camera" class="tour-camera" aria-pressed="true">自动运镜 · 开启</button><p class="tour-camera-hint">拖动可自由观察</p>${facilityMap()}`,'演示时间轴 · 非真实时序')}<div class="guide-progress"><div class="guide-progress-top"><span id="guide-title">01 / 电子如何产生</span><time id="guide-time"></time></div><input id="guide-scrub" type="range" min="0" max="${TOUR_DURATION}" step="0.1" value="0" aria-label="导览播放进度"><p class="guide-description" id="guide-description"></p><div class="guide-actions"><button class="text-action" id="guide-prev">← 上一幕</button><a id="guide-detail" href="#/linac">查看装置原理 ↗</a><button class="text-action" id="guide-next">下一幕 →</button></div></div>`;
 document.querySelectorAll('[data-tour-step]').forEach(b=>b.addEventListener('click',()=>{state.guideTime=guideSteps[+b.dataset.tourStep].start;updateGuide(true,true)}));
 $('#guide-scrub').addEventListener('input',e=>{state.guideTime=+e.target.value;state.playing=false;syncPlayback();updateGuide(true,true)});
 $('#guide-prev').addEventListener('click',()=>{state.guideTime=guideSteps[Math.max(0,tourFrame(state.guideTime).step-1)].start;updateGuide(true,true)});
 $('#guide-next').addEventListener('click',()=>{state.guideTime=guideSteps[Math.min(guideSteps.length-1,tourFrame(state.guideTime).step+1)].start;updateGuide(true,true)});
 $('#tour-facility').addEventListener('click',()=>{scene?.showTourFacility();});
 $('#tour-camera').addEventListener('click',()=>{scene?.setTourCamera(!scene.tourAuto);updateGuide(true)});
 $('#restart-tour').addEventListener('click',()=>{state.guideTime=0;state.playing=true;updateGuide(true,true);syncPlayback()});updateGuide(true,!pendingTourPresentation);
}
function applySharedTourView(){if(pendingTourPresentation&&restoreTourPresentation(scene,pendingTourPresentation))pendingTourPresentation=null;}
function labContent(){
 labController?.dispose();
 const {entry,params,presentation,restored}=principleSession.resolve(navigation.hash,navigation.state);state.principle=entry.id;state.labTime=presentation?.time??0;state.focus=false;
 const replaceParams=values=>{const hash=principleHash(entry.id,values);navigation.replace(hash,principleHistoryState(hash,navigation.state));};
 if(restored)replaceParams(params);
 if(presentation){state.playing=false;state.speed=presentation.speed;$('#speed').value=String(state.speed);}
 labController=mountPrinciples($('#story'),$('#scene-overlay'),{entry,params,presentation,restored,quality:()=>state.quality,playback:()=>({speed:state.speed,playing:state.playing}),
  onRemember:(values,view)=>principleSession.remember(entry.id,values,view),
  onSeek:time=>{state.labTime=time;state.playing=false;syncPlayback();},
  onChange:replaceParams
 });
 if(restored)toast(entry.renderer==='field'?'已恢复电子与场的历史状态，按空格继续。':'已回到「'+entry.title+'」上次停留的 '+state.labTime.toFixed(1)+' 秒');
}
function hepsAboutContent(){
 $('#story').innerHTML=`<span class="eyebrow">SCIENCE BEHIND THE LIGHT</span><h1>一座光源，\n打开微观世界。</h1><p class="intro">HEPS，高能同步辐射光源。<br>位于北京怀柔的第四代同步辐射光源，以高品质 X 射线服务多学科研究。</p><span class="chip">独立科学教育项目</span><div class="page-index">HEPS / BEIJING · HUAIROU</div>`;
 $('#scene-overlay').innerHTML=`<article class="about-content"><p class="about-intro">用电子产生光，<br>用光探索物质的结构与变化。</p><div class="about-columns"><section class="about-card"><h3>从加速器到实验</h3><p>直线加速器产生并加速电子。增强器将电子升能至 6 GeV，储存环维持高品质电子束的循环。同步辐射光经过光束线处理，最终到达实验站。</p></section><section class="about-card"><h3>模型如何表达真实装置</h3><p>本网站依据公开资料表达装置组成和连接关系。空间布局、设备外形、粒子尺寸及运动时间经过教学简化，非工程 CAD 模型。所示参数为资料中的设计或装置参数，不是实时运行数据。</p></section><section class="about-card"><h3>电子与光子</h3><p>青色表示电子束，金色表示光子束。电子在储存环中循环并发出同步辐射光；光子沿光束线传播，电子不会随着光束进入用户样品。</p></section><section class="about-card"><h3>从模型中继续探索</h3><p>自由探索可逐个查看五大模块；运行导览将主要过程串联起来；原理可视化按名词与现象组织 ${principleEntries.length} 个互动条目，支持参数调节、时间轴与 A/B 对照。成像示例从同一合成样品计算多角度衰减投影，再执行滤波反投影，逐层查看重建切片。数据为教学合成，非实际测量。</p></section></div><div class="references">${references.map(([title,desc,url])=>`<a class="reference" href="${url}" target="_blank" rel="noopener noreferrer"><strong>${title}<span>↗</span></strong><small>${desc}</small></a>`).join('')}</div></article>`;
}
function renderRoute(){
 pendingTourPresentation=null;
 pendingLessonPresentation=null;
 if(isHepsRoute(state.route)&&facilityPausePending){state.playing=false;if(!facilityUnavailable())facilityPausePending=false;}
 lastLessonPaint=-1;lastGuidePaint=-1;
 $('#focus-info').textContent='';
 atlasController?.dispose();atlasController=null;colliderController?.dispose();colliderController=null;hoverDevice(null);labController?.dispose();labController=null;tomographyController?.dispose();tomographyController=null;energyChart?.dispose();energyChart=null;partController=null;$('#part-inspector').innerHTML='';
 const route=state.route;const device=devices.find(d=>d.id===route);$('.explorer').className='explorer '+(device?'device-page '+route+'-detail ':route+'-page ');updateNavigation();$('#scene-overlay').innerHTML='';$('#scene-caption').textContent=device?`${device.en} / ${device.name}`:route==='lab'?'PHYSICS / 原理可视化':route==='tour'?'BEAM JOURNEY / 运行导览':'HEPS / 装置总览';$('#scene-subtitle').textContent=device?'局部教学模型 · 设备结构简化':'高能同步辐射光源 · 北京怀柔';
 if(device)deviceContent(device);else if(route==='overview')overviewContent();else if(route==='tour')tourContent();else if(route==='lab')labContent();else if(route==='heps-about')hepsAboutContent();else if(route==='collider'){colliderController=mountBepc($('#scene-overlay'),readBepcView(navigation.hash),{hash:navigation.hash,quality:()=>state.quality,onPause:()=>{state.playing=false;syncPlayback();}});}else if(route==='home')atlasController=mountAtlasDirectory($('#scene-overlay'));else if(route==='facility')atlasController=mountAtlasFacility($('#scene-overlay'),{hash:navigation.hash,quality:()=>state.quality,onPause:()=>{state.playing=false;syncPlayback();}});else $('#scene-overlay').innerHTML=aboutMarkup();
 if(isHepsRoute(route)&&route!=='overview')renderHepsNavigation();
 $('.explorer').setAttribute('aria-label',route==='lab'?'加速器原理可视化':'三维装置探索');
 document.title=pageTitle(navigation.hash);
 if(device)$(device.id==='endstations'?'#story':'#scene-overlay').insertAdjacentHTML('beforeend',mapMarkup(device.id,true));
  if(scene&&isHepsRoute(route)){scene.labMode=state.lab;scene.labValue=state.labValue;scene.labPhase=state.labPhase;scene.cutaway=state.cutaway;scene.storageDetail=state.storageDetail;scene.photonEnergy=state.photonEnergy;scene.setRoute(route==='heps-about'?'about':route);if(route==='linac')scene.setCutPosition(state.cutPosition);if(route==='tour'){updateGuide(true);applySharedTourView();}else if(device){updateLesson(true);applySharedLessonView();}partController=mountParts($('#part-inspector'),scene,seekLesson);}syncPlayback();applyFocus();paintFacilityAvailability();ensureFacilityScene();
}
function facilityUnavailable(){return contextLost||sceneFailed||sceneLoading;}
function syncPlayback(){const affected=isHepsRoute(state.route);if(affected&&(contextLost||sceneFailed))state.playing=false;$('#play-toggle').disabled=affected&&facilityUnavailable();$('#play-icon').innerHTML=uiIcon(state.playing?'pause':'play');$('#play-label').textContent=state.playing?'暂停':'播放';$('#play-toggle').setAttribute('aria-label',state.playing?'暂停动画':'播放动画');lastGuidePaint=-1;}
function paintFacilityAvailability(){
 const notice=$('#facility-recovery'),wasFocused=notice.contains(document.activeElement);
 const unavailable=facilityUnavailable();$('#stage').dataset.renderState=sceneLoading?'loading':sceneFailed?'error':contextLost?'lost':'ready';notice.hidden=!contextLost&&!sceneFailed;
 const canvas=$('#canvas-host canvas'),hidden=!isHepsRoute(state.route)||state.route==='heps-about';if(canvas){canvas.tabIndex=unavailable||hidden?-1:0;canvas.setAttribute('aria-disabled',String(unavailable));canvas.setAttribute('aria-hidden',String(hidden));}
 $('#facility-recovery-title').textContent=sceneLoading?'正在恢复模型':sceneFailed?'模型暂时不可用':'模型暂时中断';
 $('#facility-restore').disabled=sceneLoading;$('#facility-restore').innerHTML=(sceneLoading?'正在加载':sceneFailed?'重试模型':'尝试恢复模型')+' <span aria-hidden="true">↻</span>';
 for(const button of document.querySelectorAll('.scene-tools button,#tour-camera,#tour-facility,#part-inspector button'))button.disabled=unavailable;
 if(!unavailable&&wasFocused&&state.route!=='lab')$('#play-toggle').focus({preventScroll:true});
}
$('#facility-restore').addEventListener('click',()=>{
 if(sceneFailed){ensureFacilityScene(true);return;}
 const requested=facilityContext?.requestRestore();
 $('#facility-recovery-message').textContent=requested?'已请求恢复。浏览器恢复渲染后，将停在当前演示时刻。':'浏览器暂未允许恢复。当前进度已保留，也可继续查看原理可视化。';
});
function updateGuide(force=false,seek=false){
 if(!force&&lastGuidePaint===state.guideTime)return;lastGuidePaint=state.guideTime;
 if(seek)guideEnteredAt=state.guideTime;
 const frame=tourFrame(state.guideTime,guideEnteredAt,!state.playing),step=frame.step,entry=guideSteps[step];
 if(force||step!==state.guideStep){
  state.guideStep=step;
  document.querySelectorAll('[data-map-device]').forEach(el=>el.classList.toggle('is-current',el.dataset.mapDevice===entry.device));
  document.querySelectorAll('[data-tour-step]').forEach((el,i)=>{el.classList.toggle('active',i===step);el.classList.toggle('done',i<step);el.setAttribute('aria-current',i===step?'step':'false')});
  if($('#guide-title')){
   $('#guide-title').textContent=`${String(step+1).padStart(2,'0')} / ${entry.name}`;$('#guide-description').textContent=entry.desc;
   $('#tour-device').textContent=devices.find(d=>d.id===entry.device).name;
   $('#tour-observation').textContent=entry.observation;
   $('#guide-detail').href='#/'+entry.device;$('#guide-prev').disabled=step===0;$('#guide-next').disabled=step===guideSteps.length-1;
   $('#scene-subtitle').textContent=entry.name;
  }
 }
 if(scene?.route==='tour'){
  scene.onTourCameraChange=enabled=>{const button=$('#tour-camera');if(button){button.textContent=enabled?'自动运镜 · 开启':'恢复自动运镜';button.setAttribute('aria-pressed',enabled);}};
  scene.setLearningFrame(frame,force);
 }
 if($('#tour-shutter'))$('#tour-shutter').style.opacity=1-frame.sceneOpacity;
 if($('#guide-time')){
  const seconds=Math.floor(frame.elapsed),clock=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t)%60).padStart(2,'0')}`;$('#guide-time').textContent=`${clock(seconds)} / ${clock(TOUR_DURATION)}`;
  $('#guide-scrub').value=frame.elapsed;$('#guide-scrub').setAttribute('aria-valuetext',`${entry.name}，${seconds} 秒`);
  $('#tour-energy').textContent=frame.energy===null?entry.energy:frame.shotId==='linac'?`${Math.round(frame.energy*1000)} MeV`:`${frame.energy.toFixed(2)} GeV`;
  $('#tour-energy').hidden=frame.shotId==='radiation';
 }
 updateExchange($('#heps-exchange'),frame);
 updateRadiationPanel($('#radiation-coherence'),frame);
 $('#focus-info').textContent=entry.name;
}
function applyFocus(fit=false){const active=!!state.focus&&isHepsRoute(state.route);$('.explorer').classList.toggle('model-focus',active);$('#focus-model').setAttribute('aria-pressed',active);$('#focus-model').textContent=active?'退出专注':'专注模型';requestAnimationFrame(()=>{scene?.resize();if(fit){if(state.route==='tour')scene?.resetView();else scene?.fitModel();}});}
$('#focus-model').addEventListener('click',()=>{state.focus=!state.focus;applyFocus(true);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.focus&&!$('#help-dialog').open){state.focus=false;applyFocus(true);}});
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2500)}
$('.skip-link').addEventListener('click',e=>{e.preventDefault();$('#content').focus();});
navigation.install((hash,startTour)=>{
 if(startTour){state.guideTime=0;guideEnteredAt=0;state.playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;}
 state.route=normalizeRoute(hash);state.selected=null;state.guideStep=-1;state.lessonTime=0;state.lessonStep=-1;state.manualScan=false;renderRoute();window.scrollTo({top:0,behavior:'instant'})});
$('#play-toggle').addEventListener('click',()=>{if(state.route==='collider'&&!state.playing)colliderController?.restartIfEnded();if(state.route==='facility'&&!state.playing)atlasController?.restartIfEnded();const device=devices.some(d=>d.id===state.route);if(state.route==='tour'&&state.guideTime>=TOUR_DURATION){state.guideTime=0;state.playing=true;updateGuide(true,true)}else if(device&&state.lessonTime>=lessonDuration(state.route,state.storageDetail)){state.playing=true;chooseLessonStep(0)}else{state.playing=!state.playing;if(state.playing&&state.route==='endstations')state.manualScan=false;}syncPlayback()});
installPlaybackShortcut(document,$('#play-toggle'));
$('#speed').addEventListener('change',e=>{state.speed=clamp(+e.target.value,.25,2)});
$('#quality').addEventListener('change',e=>{state.quality=e.target.value;scene?.setQuality(state.quality)});
for(const layer of ['beam','labels','building','equipment'])$('#layer-'+layer).addEventListener('click',()=>{state.layers[layer]=!state.layers[layer];$('#layer-'+layer).classList.toggle('active',state.layers[layer]);$('#layer-'+layer).setAttribute('aria-pressed',state.layers[layer]);scene?.setLayer(layer,state.layers[layer])});
$('#reset-view').addEventListener('click',()=>{if(state.route==='overview'){state.selected=null;scene?.restoreOverviewView();overviewContent()}scene?.resetView();toast('已回到默认视角')});$('#top-view').addEventListener('click',()=>scene?.topView());$('#zoom-in').addEventListener('click',()=>scene?.zoom(.85));$('#zoom-out').addEventListener('click',()=>scene?.zoom(1.15));
$('#help-button').addEventListener('click',()=>$('#help-dialog').showModal());$('.dialog-close').addEventListener('click',()=>$('#help-dialog').close());$('#help-close').addEventListener('click',()=>$('#help-dialog').close());
document.addEventListener('visibilitychange',()=>{lastFrame=performance.now()});
function failFacilityScene(error){
 const active=document.activeElement,modelFocused=$('#canvas-host').contains(active)||!!active.closest?.('.scene-tools,#part-inspector')||active===$('#play-toggle');
 if(sceneReady&&scene)savedFacilityState=captureFacilityState(scene);
 const failed=scene;scene=null;sceneReady=false;sceneFailed=true;contextLost=false;facilityPausePending=true;
 facilityContext?.dispose();facilityContext=null;
 $('#model-loading').classList.add('hidden');$('#facility-recovery-message').textContent='三维模型未能完成加载或绘制。当前页面、演示进度与显示设置已保留，可以直接重试。';
 syncPlayback();paintFacilityAvailability();
 if(modelFocused&&isHepsRoute(state.route))$('#facility-restore').focus({preventScroll:true});
 failed?.dispose();lastFrame=performance.now();console.error('Facility model unavailable',error);
}
async function ensureFacilityScene(retry=false){
 if(scene||sceneLoading||sceneFailed&&!retry||!isHepsRoute(state.route))return;
 sceneLoading=true;syncPlayback();paintFacilityAvailability();
 try{
  const {AcceleratorScene}=await import('./scene.js');
  // The user may return to a principle while the facility module is loading.
  if(!isHepsRoute(state.route))return;
  scene=new AcceleratorScene($('#canvas-host'),$('#model-labels'),selectDevice,hoverDevice,chooseLessonStep);
  Object.assign(scene,{labMode:state.lab,labValue:state.labValue,labPhase:state.labPhase,cutaway:state.cutaway,storageDetail:state.storageDetail,photonEnergy:state.photonEnergy});
  scene.setRoute(state.route==='heps-about'?'about':state.route);scene.setQuality(state.quality);
  for(const [key,value] of Object.entries(state.layers))scene.setLayer(key,value);
  if(state.route==='tour')updateGuide(true);else if(devices.some(d=>d.id===state.route))updateLesson(true);
  else if(state.route==='overview'&&state.selected)scene.focusDevice(state.selected);
  restoreFacilityState(scene,savedFacilityState);applySharedTourView();applySharedLessonView();if(state.route==='linac')scene.setCutPosition(state.cutPosition);partController=mountParts($('#part-inspector'),scene,seekLesson);applyFocus();
  $('#model-loading').classList.add('hidden');
  const owned=scene;
  facilityContext=bindFacilityContext({renderer:owned.renderer,controls:owned.controls,
   onLost:()=>{
    if(scene!==owned)return;
    contextLost=true;facilityPausePending=true;lastFrame=performance.now();
    const active=document.activeElement,modelFocused=$('#canvas-host').contains(active)||!!active.closest?.('.scene-tools')||active===$('#play-toggle');
    $('#facility-recovery-message').textContent='已保留当前视角、演示进度与显示设置。浏览器恢复渲染后，可从这里继续。';
    syncPlayback();paintFacilityAvailability();
    if(modelFocused&&isHepsRoute(state.route))$('#facility-restore').focus({preventScroll:true});
   },
   onRestored:()=>{
    if(scene!==owned)return;
    try{refreshFacilityRendering(owned);}catch(error){failFacilityScene(error);return;}
    contextLost=false;lastFrame=performance.now();
    if(isHepsRoute(state.route)){state.playing=false;facilityPausePending=false;}
    syncPlayback();paintFacilityAvailability();
    if(isHepsRoute(state.route))toast('三维模型已恢复 · 点击播放继续');
   },onError:error=>console.warn('Facility context restoration unavailable',error)
  });
  sceneReady=true;sceneFailed=false;savedFacilityState=null;
  if(retry&&isHepsRoute(state.route)){state.playing=false;if(!contextLost)facilityPausePending=false;}
 }catch(error){
  failFacilityScene(error);
 }finally{sceneLoading=false;lastFrame=performance.now();syncPlayback();paintFacilityAvailability();}
}
document.addEventListener('languagechange',()=>{document.title=pageTitle(navigation.hash);lastLessonPaint=-1;lastGuidePaint=-1;if(scene)scene.needsRender=true;});
renderRoute();
languageUI.refresh();
function frame(now){
 const dt=Math.min((now-lastFrame)/1000,.05);lastFrame=now;
 if(!document.hidden&&state.route==='facility'){atlasController?.advance(dt,state.playing,state.speed);atlasController?.update(dt);}
 if(!document.hidden&&state.route==='collider'){colliderController?.advance(dt,state.playing,state.speed);colliderController?.update(dt);}
 if(!document.hidden&&(state.route==='lab'||isHepsRoute(state.route)&&(scene||sceneFailed))){
  const playing=facilityPlaybackAllowed(state.route,state.playing,facilityUnavailable());
  state.time=advanceTime(state.time,dt,playing,state.speed);
  let modelTime=state.time;
  if(state.route==='tour'){
   state.guideTime=Math.min(TOUR_DURATION,advanceTime(state.guideTime,dt,playing,state.speed));
   if(state.guideTime>=TOUR_DURATION&&state.playing){state.playing=false;syncPlayback()}
   updateGuide();modelTime=state.guideTime;
  }else if(devices.some(d=>d.id===state.route)){
   state.lessonTime=advanceLessonTime(state.route,state.lessonTime,dt,playing,state.speed,state.storageDetail);
   if(state.lessonTime>=lessonDuration(state.route,state.storageDetail)&&state.playing){state.playing=false;syncPlayback()}
   updateLesson();modelTime=state.lessonTime;
  }
  if(state.route==='lab'){
   state.labTime=labController?.advance(state.labTime,dt,state.playing,state.speed)??stepPrincipleTime(state.labTime,dt,state.playing,state.speed);
   if(state.quality!=='smooth'||now-lastRender>=1000/30){labController?.update(state.labTime);lastRender=now;}
  }else if(scene&&!facilityUnavailable()&&(state.quality!=='smooth'||now-lastRender>=1000/30)){
   try{scene.render(state.route==='heps-about'?0:modelTime,state.scanAngle);lastRender=now;}catch(error){failFacilityScene(error);}
  }
  uiFrame++;
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
