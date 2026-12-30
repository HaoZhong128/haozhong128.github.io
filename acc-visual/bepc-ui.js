import {bepcViews,bepcTour,bepcFrame,BEPC_TOUR_DURATION,bepcNote,bepcReference} from './bepc-content.js';
import {EVENT_STAGES,EVENT_TIMES,eventStage} from './bepc-physics.js';
import {liveText} from './bepc-narrative.js';
import {drawPanel,readout} from './bepc-panel.js';
import {t,getLanguage} from './i18n.js';
import {principleDeviceReturnMarkup} from './principle-device-links.js';
import {entries} from './principles-catalog.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
export function mountBepc(host,view,{onPause=()=>{},quality=()=> 'fine',hash=''}={}){
 const tour=view.id==='tour',duration=tour?BEPC_TOUR_DURATION:24,abort=new AbortController(),query=new URLSearchParams(hash.split('?')[1]||'');
 let time=Math.max(0,Math.min(duration,Number(query.get('_t'))||0)),scene=null,disposed=false,failed=false,loading=false,lastIndex=-1;
 host.innerHTML=`<div class="bepc-shell"><div class="bepc-heading"><div><a class="atlas-back" href="#/home">← 装置目录</a><span class="eyebrow">BEPCⅡ / BEIJING</span><h1>${view.title}</h1></div><a class="bepc-principle-link" href="#/lab?view=${['interaction','detector'].includes(view.id)?'detector-event':'collision-overlap'}">查看相关原理 ↗</a></div><nav class="bepc-nav" aria-label="BEPCⅡ 装置目录">${bepcViews.map(v=>`<a href="#/collider?view=${v.id}" ${v.id===view.id?'aria-current="page"':''}>${v.title}</a>`).join('')}</nav>
 <div class="bepc-workspace"><aside class="bepc-story">${principleDeviceReturnMarkup(hash,entries)}<span class="eyebrow" id="bepc-kicker">${view.tag}</span><h2 id="bepc-heading">${view.heading.replace('\n','<br>')}</h2><p id="bepc-copy">${view.copy}</p>
 <div class="bepc-source-selector" role="group" aria-label="粒子源模式" hidden><button data-source="0"><b>e⁻</b><span>电子</span></button><button data-source="12"><b>e⁺</b><span>正电子</span></button></div>
 <div class="bepc-live-story" hidden><span class="eyebrow">当前过程</span><h3></h3><p></p><div class="bepc-source-steps"></div></div>
 <div class="bepc-equipment-key" hidden><span class="eyebrow">代表性元件 · 尺寸经示意放大</span><div><i class="dipole"></i>偏转磁铁</div><div><i class="quadrupole"></i>四极磁铁</div><div><i class="bpm"></i>束流位置监测器</div><div><i class="rf"></i>射频腔</div></div>
 ${tour?`<ol class="bepc-tour-steps">${bepcTour.map((s,i)=>`<li><button data-bepc-seek="${s.start}"><span>${String(i+1).padStart(2,'0')}</span>${s.title}</button></li>`).join('')}</ol>`:`<div class="bepc-design-stats"><div><strong>237.53 <small>m</small></strong><span>环周长</span></div><div><strong>2.35 <small>GeV</small></strong><span>测试单束能量</span></div><div><strong>22 <small>mrad</small></strong><span>完整交叉角</span></div><div><strong>120 <small>× 2</small></strong><span>升级设计束团数</span></div></div><a class="primary-button bepc-start-tour" href="#/collider?view=tour">开始对撞机导览 <span>→</span></a>`}
 </aside><div class="bepc-stage-wrap"><div class="bepc-stage" id="bepc-stage"></div><aside class="bepc-measurements" hidden><div class="bepc-event-title"><span>SIM-0001</span><span>合成事例</span></div><canvas class="bepc-event-canvas" role="img" aria-label="束流与探测读数"></canvas><p class="bepc-energy-note"></p></aside>
 <div class="bepc-status" role="status"><span>正在构建对撞机模型</span><button id="bepc-retry" hidden>重试模型</button></div><div class="bepc-stage-tools"><button id="bepc-reset">复位视角</button><button id="bepc-top">俯视</button></div>
 <div class="bepc-legend"><span><i></i>e⁻ 电子</span><span><i></i>e⁺ 正电子</span><span>拖动旋转 · 滚动缩放</span></div>
 <div class="bepc-event-flow" hidden>${EVENT_STAGES.map((s,i)=>`<button data-event-stage="${i}"><small>${String(i+1).padStart(2,'0')}</small>${s}</button>`).join('')}</div>
 <div class="bepc-transport"><div class="bepc-timeline"><button id="bepc-restart" aria-label="回到演示开始">↺</button><label for="bepc-time">演示时间</label><input id="bepc-time" type="range" min="0" max="${duration}" step=".01" value="0"><output id="bepc-clock">0.0 / ${duration} s</output></div></div></div></div>
 <details class="bepc-notes"><summary>模型范围与资料来源</summary><p>${bepcNote}</p><p>直线的能量曲线与磁铁站位采用插值，靶和捕获段按两种分时模式显隐。螺线管螺距、束团形状和凸轨幅度均经放大。</p><p>合成事例保留 22 mrad 交叉角。桶部示意选取 3 层 CGEM、35 层外漂移室中的 12 层、双层飞行时间、量能器和 9 层缪子系统中的 3 层读出。忽略散射、能损与回磁场。信号、触发规则和采集时序为演示设定。</p><a href="https://proceedings.jacow.org/IPAC2012/papers/tuya03.pdf" target="_blank" rel="noopener noreferrer">BEPCⅡ · 总体布局与运行（IPAC 2012） ↗</a><a href="https://proceedings.jacow.org/p05/PAPERS/TOPD002.PDF" target="_blank" rel="noopener noreferrer">BEPCⅡ · 南北交叉区设计（PAC 2005） ↗</a><a href="https://proceedings.jacow.org/linac2016/papers/thplr047.pdf" target="_blank" rel="noopener noreferrer">BEPCⅡ · 公共输运段及东西支线（LINAC 2016） ↗</a><a href="https://cpc.ihep.ac.cn/article/doi/10.1088/1674-1137/32/10/017" target="_blank" rel="noopener noreferrer">BEPCⅡ · 隔板磁铁与双冲击磁铁注入系统 ↗</a><a href="${bepcReference}" target="_blank" rel="noopener noreferrer">BESⅢ · 设计与建造（原始设计参数） ↗</a><a href="https://www.ihep.cas.cn/xwdt2022/gnxw/hotnews/2026/202612/t20261215_8325151.html" target="_blank" rel="noopener noreferrer">BEPCⅡ · 升级后亮度测试 ↗</a><a href="https://indico.global/event/15407/contributions/142250/attachments/66103/127896/BEPCII%20U%20commissioning%20and%20HEPS%20operation.pdf#page=3" target="_blank" rel="noopener noreferrer">升级参数与北区双腔 ↗</a><a href="https://proceedings.jacow.org/l06/PAPERS/MOP012.PDF" target="_blank" rel="noopener noreferrer">电子枪、钨靶与捕获段 ↗</a><a href="https://proceedings.jacow.org/icalepcs2009/papers/wep025.pdf" target="_blank" rel="noopener noreferrer">直线与环时序 ↗</a><a href="https://proceedings.jacow.org/linac2026/pdf/MOPO063.pdf" target="_blank" rel="noopener noreferrer">冲击磁铁时序 ↗</a><a href="https://english.ihep.cas.cn/bes/re/ha/cgem/" target="_blank" rel="noopener noreferrer">三层内径迹探测器 ↗</a><a href="https://arxiv.org/pdf/2505.20952#page=28" target="_blank" rel="noopener noreferrer">CGEM-IT ↗</a><a href="https://english.ihep.cas.cn/bes/re/ha/tof/" target="_blank" rel="noopener noreferrer">桶部飞行时间系统 ↗</a><a href="https://english.ihep.cas.cn/bes/re/ha/mc/" target="_blank" rel="noopener noreferrer">缪子探测器 ↗</a><a href="https://english.ihep.cas.cn/bes/re/ha/tr/" target="_blank" rel="noopener noreferrer">触发系统 ↗</a><a href="https://english.ihep.cas.cn/bes/re/ha/da/" target="_blank" rel="noopener noreferrer">数据获取 ↗</a></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.bepc-transport')),status=$('.bepc-status');
 const canvas=$('.bepc-event-canvas'),context=canvas.getContext('2d');
 function pause(){onPause();}
 function seek(value){time=Math.max(0,Math.min(duration,value));pause();paint();}
 on($('#bepc-time'),'input',e=>seek(+e.target.value));on($('#bepc-restart'),'click',()=>seek(0));
 host.querySelectorAll('[data-bepc-seek]').forEach(b=>on(b,'click',()=>seek(+b.dataset.bepcSeek)));
 host.querySelectorAll('[data-source]').forEach(b=>on(b,'click',()=>seek(tour?bepcTour[+b.dataset.source===12?2:0].start:+b.dataset.source)));
 host.querySelectorAll('[data-event-stage]').forEach(b=>on(b,'click',()=>{const i=+b.dataset.eventStage,eventTime=EVENT_TIMES[i]+((EVENT_TIMES[i+1]??24)-EVENT_TIMES[i])*.7;seek(tour?bepcTour.find(s=>s.view==='interaction').start+eventTime:eventTime);}));
 on($('#bepc-reset'),'click',()=>scene?.reset());on($('#bepc-top'),'click',()=>scene?.top());
 function failure(error){if(disposed)return;failed=true;pause();status.hidden=false;status.firstElementChild.textContent=t('模型暂时不可用，进度已保留。');$('#bepc-retry').hidden=false;scene?.dispose();scene=null;console.error('BEPCII model unavailable',error);}
 async function load(){
  if(loading||disposed)return;loading=true;failed=false;$('#bepc-retry').hidden=true;status.hidden=false;status.firstElementChild.textContent=t('正在构建对撞机模型');
  try{const {mountBepcScene}=await import('./bepc-scene.js');if(disposed)return;scene=mountBepcScene($('#bepc-stage'),{quality,onState:state=>{if(disposed)return;failed=state==='lost';if(failed)pause();status.hidden=!failed;status.firstElementChild.textContent=t('模型暂时中断');$('#bepc-retry').hidden=false;}});status.hidden=true;paint();}
  catch(error){failure(error);}finally{loading=false;}
 }
 on($('#bepc-retry'),'click',()=>{scene?.dispose();scene=null;load();});
 function paint(dt){
  if(disposed)return;const f=bepcFrame(view.id,time),v=bepcViews.find(v=>v.id===f.view),event=['interaction','detector'].includes(f.view),source=f.view==='sources';
  if(tour&&(f.index!==lastIndex||getLanguage()!==host.dataset.bepcLanguage)){lastIndex=f.index;host.dataset.bepcLanguage=getLanguage();$('#bepc-kicker').textContent=v.tag;$('#bepc-heading').innerHTML=t(v.heading).replace('\n','<br>');$('#bepc-copy').textContent=t(v.copy);host.querySelectorAll('[data-bepc-seek]').forEach((b,i)=>b.setAttribute('aria-current',String(i===f.index)));}
  $('#bepc-time').value=time;$('#bepc-clock').textContent=time.toFixed(1)+' / '+duration+' s';
  const read=f.view!=='overview';$('.bepc-stage-wrap').classList.toggle('event-view',read);$('.bepc-measurements').hidden=!read;$('.bepc-event-flow').hidden=!event;
  $('.bepc-source-selector').hidden=!(source||f.view==='injection')||tour;$('.bepc-live-story').hidden=!read;$('.bepc-equipment-key').hidden=tour||!['injection','rings'].includes(f.view);
  const stats=$('.bepc-design-stats');if(stats)stats.hidden=f.view!=='overview';
  const start=$('.bepc-start-tour');if(start)start.hidden=f.view!=='overview';
  if(source||f.view==='injection')host.querySelectorAll('[data-source]').forEach(b=>b.setAttribute('aria-pressed',String((+b.dataset.source===12)===(f.q>0))));
  if(event){const phase=eventStage(f.time);
   host.querySelectorAll('[data-event-stage]').forEach((el,i)=>{el.classList.toggle('active',i===phase);el.setAttribute('aria-current',String(i===phase));});
  }
  if(read){
   const lang=getLanguage(),story=liveText(f,lang),[code,label,note]=readout(f,lang);
   $('.bepc-live-story h3').textContent=story.title;$('.bepc-live-story p').textContent=story.detail;
   $('.bepc-source-steps').textContent=story.label;
   $('.bepc-event-title span:first-child').textContent=code;
   $('.bepc-event-title span:last-child').textContent=label;
   $('.bepc-energy-note').textContent=note;
   const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
   if(rect.width>0&&rect.height>0){
    const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    context.setTransform(dpr,0,0,dpr,0,0);context.clearRect(0,0,rect.width,rect.height);
    drawPanel(context,rect.width,rect.height,f,lang);
   }
  }
  const legend=$('.bepc-legend');const mode=f.view+getLanguage();if(legend.dataset.mode!==mode){
   legend.dataset.mode=mode;legend.innerHTML=event?`<span><i style="background:#2775df"></i>e⁻</span><span><i style="background:#ed725b"></i>e⁺</span><span><i style="background:#069b80"></i>μ⁻</span><span><i style="background:#8854ca"></i>μ⁺</span><span><i style="background:#d29b38"></i>${t('金点：探测命中')}</span>`:`<span><i></i>${t('e⁻ 电子')}</span><span><i></i>${t('e⁺ 正电子')}</span><span>${t('拖动旋转 · 滚动缩放')}</span>`;
   if(f.view==='injection'){const el=document.createElement('span');el.style.color='#007d77';el.textContent=t('绿色：储存束');legend.append(el);}
  }
  if(scene&&!failed)try{scene.update(f,dt);}catch(error){failure(error);}
 }
 if(query.has('_t'))pause();load();
 return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=duration){if(tour){time=duration;pause();}else time%=duration;}},update:paint,restartIfEnded(){if(tour&&time>=duration)time=0;},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
