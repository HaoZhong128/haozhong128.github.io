import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
export function mountFacilityTour(host,config,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const {id,name,kicker,chapters,notes,sources,plot,reading,clock,copy,legendFor,loadScene}=config;
 const {DURATION,frameAt,clamp}=clock;
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 if(overview)onPause();
 const selected=chapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell alba-shell facility-tour"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">${kicker}</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=${id}" data-label="facts"></a></header><div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${chapters.map((c,i)=>`<li><button data-step="${i}" ${i>0&&chapters[i-1].system!==c.system?'data-divider':''}><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="tour-tag"></span><h2 id="tour-title"></h2><p id="tour-copy"></p></div></aside><section class="super-view"><div class="super-stage" id="tour-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="tour-retry" hidden></button></div><div class="super-tools" translate="no"><button id="tour-reset"></button><button id="tour-top"></button></div><div class="alba-observation" translate="no" hidden><span></span><strong></strong><small></small><small></small><div class="alba-meter"><i></i></div></div><div class="super-caption" translate="no"><span id="tour-metric"></span><span id="tour-process"></span></div><div class="alba-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 712 246" role="img"></svg></div><div class="super-legend" translate="no"><span data-electron><i class="alba-electron"></i>e⁻</span><span data-legend hidden><i class="alba-secondary"></i><b></b></span><span data-photon><i class="alba-gamma"></i>γ</span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="tour-restart" aria-label="Restart">↺</button><label for="tour-time"></label><input id="tour-time" type="range" min="0" max="${DURATION}" step=".01" value="0"><output id="tour-clock"></output></div></div></section></div><details class="super-notes" translate="no"><summary></summary><p></p><div>${sources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 // Seeking is a direct inspection of the selected frame. Let continuous
 // playback and the chapter buttons keep their animated transfers.
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,DURATION);onPause();paint();}
 on($('#tour-time'),'input',e=>seek(+e.target.value,true));on($('#tour-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;time=0;onPause();paint();});
 host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(chapters[+el.dataset.step].start)));
 on($('#tour-reset'),'click',()=>scene?.reset());on($('#tour-top'),'click',()=>scene?.top());
 function language(){
  $('#tour-restart').setAttribute('aria-label',words('Restart','重新开始'));
  for(const [key,en,zh]of [['back','All facilities','全部装置'],['facts','Parameters & sources','参数与来源'],['manipulate','Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停']])$('[data-label='+key+']').textContent=words(en,zh);
  $('.super-heading h1').textContent=local(copy.title,getLanguage());$('[data-overview]').textContent=words('Explore the complete machine','探索完整装置');
  host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(chapters[+el.dataset.step].title,getLanguage()));
  $('#tour-reset').textContent=words('Reset view','复位视角');$('#tour-top').textContent=words('Top view','俯视');$('#tour-retry').textContent=words('Reload model','重新加载模型');
  $('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(notes,getLanguage());
  $('.alba-records svg').setAttribute('aria-label',local(copy.chart,getLanguage()));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building '+name+'…','正在构建 '+name+'…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#tour-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error(name+' unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const mount=await loadScene(attempt++);if(disposed)return;scene=mount($('#tour-stage'),{quality,onSelect:id=>{const c=chapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#tour-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(rows,fraction){
  const el=$('.alba-observation');
  el.hidden=false;el.querySelector('span').textContent=rows[0][0];el.querySelector('strong').textContent=rows[0][1];
  el.querySelectorAll('small').forEach((row,i)=>{const pair=rows[i+1];row.hidden=!pair;if(!pair)return;
   if(!row.firstChild)row.append(document.createElement('span'),document.createElement('b'));
   row.firstChild.textContent=pair[0];row.lastChild.textContent=pair[1];});
  el.querySelector('i').style.width=clamp(fraction)*100+'%';
 }
 function paint(dt=.016){
  if(disposed)return;const frame=overview?{stage:'overview',local:time}:frameAt(time),chapter=chapters.find(c=>c.id===frame.stage),key=frame.stage+':'+getLanguage();
  if(key!==lastContent){lastContent=key;$('#tour-tag').textContent=overview?name:String(chapters.indexOf(chapter)+1).padStart(2,'0')+' / '+chapters.length+' · '+local(copy.systems[chapter.system],getLanguage());$('#tour-title').textContent=overview?local(copy.overview,getLanguage()):local(chapter.title,getLanguage());$('#tour-copy').textContent=overview?local(copy.about,getLanguage()):local(chapter.copy,getLanguage());$('#tour-metric').textContent=overview?copy.chain:local(chapter.metric,getLanguage());host.querySelectorAll('[data-step]').forEach(el=>{const selected=chapters[+el.dataset.step].id===frame.stage;el.classList.toggle('active',selected);
   if(selected){const list=el.closest('ol'),a=el.getBoundingClientRect(),b=list.getBoundingClientRect();
    if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom+6;
    if(a.top<b.top)list.scrollTop-=b.top-a.top+6;
   }el.setAttribute('aria-current',selected?'step':'false');});$('[data-overview]').classList.toggle('active',overview);}
  $('#tour-time').value=String(time);$('#tour-clock').textContent=Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  let s;try{s=scene?.update(frame,dt,scrub);scrub=false;}catch(e){fail(e);return;}if(!s)return;
  const panel=$('.alba-observation'),top=config.inside?.[frame.stage];
  panel.classList.toggle('in-ring',!!top);
  // Chart, caption and controls add height to the enclosing view.
  const offset=top?Math.round(top*$('.super-stage').clientHeight)+'px':'';
  if(panel.style.top!==offset)panel.style.top=offset;
  if(overview)panel.hidden=true;const f=s.f,id=frame.stage;
  const aux=$('[data-legend]'),entry=legendFor(id,words);
  if(config.photonColour)$('.alba-gamma').style.background=config.photonColour(id);
  $('[data-electron]').hidden=!overview&&(config.noElectrons?.includes(id)||config.photonOnly?.includes(s.system)||s.system==='experiment'&&!config.experimentElectrons?.includes(id)||s.system==='optics'&&!(config.dualStages??['tangent','undulator','coherence']).includes(id));
  $('[data-photon]').hidden=!overview&&!config.photonOnly?.includes(s.system)&&!config.additionalPhotons?.includes(id)&&(s.system==='experiment'?config.experimentPhotons!==undefined&&!config.experimentPhotons.includes(id):s.system!=='optics');
  aux.hidden=!entry;if(entry){aux.querySelector('b').textContent=entry[0];aux.querySelector('i').style.background=entry[1];}
  const process=overview?words('Select equipment · drag to orbit','选择元件 · 拖动旋转'):local(copy.captions[s.system],getLanguage());
  if(!overview)observe(reading(id,s,words),f);
  const cache=key+':'+Math.round(time*25);
  if(!overview&&cache!==lastReadout){
   const chart=plot(id,s,getLanguage());
   if(chart){
    lastReadout=cache;$('.alba-records strong').textContent=chart.title;
    $('.alba-records p').textContent=chart.description;$('.alba-records small').textContent=chart.note;
    $('.alba-records svg').innerHTML=chart.svg;
   }
  }
  $('.alba-records').hidden=overview||lastReadout!==cache;
  $('#tour-process').textContent=process;
 }
 language();paint();load();return {advance(dt,playing,speed){if(!scene||failed||!playing)return;if(overview){overview=false;time=0;}time=advanceTime(time,dt,true,speed);if(time>=DURATION){time=DURATION;onPause();}},update:paint,restartIfEnded(){if(overview||time>=DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
