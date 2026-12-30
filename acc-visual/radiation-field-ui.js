import {createFieldSimulation} from './radiation-field-physics.js';
import {drawRadiationField,fieldViewport} from './radiation-field-canvas.js';
import {fieldModes,fieldHints} from './principles-radiation-field.js';
import {dockPrinciplePlayback} from './principle-transport.js';
import {uiIcon} from './ui-icons.js';
import {principleDeviceMarkup} from './principle-device-links.js';

const sessions=new WeakMap();
const modePaths=['M5 18 9 5l4 8 6 1-5 3-2 6Z','M19 10a7 7 0 1 0 0 6M19 4v6h-6','M6 5a14 14 0 0 1 0 14M6 5h4M6 19h4','M2 12c3-13 6 13 9 0s6 13 11 0'];
const modeIcon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${modePaths[i]}"/></svg>`;
const put=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
export function fieldShortcutAction(event,focus,dialogOpen=false){
 if(dialogOpen||event.defaultPrevented||event.isComposing)return null;
 if(event.key==='Escape'&&focus)return 'exit';
 if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName)&&!event.target?.isContentEditable)return 'search';
 return null;
}
export function mountRadiationField(story,overlay,{entry,params,onRemember,onSeek,onChange,playback}){
 const saved=sessions.get(story),sim=createFieldSimulation(params,saved?.simulation),explorer=overlay.closest('.explorer');
 const layers={lines:true,waves:true,path:true,...saved?.layers},abort=new AbortController();
 let disposed=false,dirty=true,lastTime=-1,dragging=null,focus=false,directoryTop=0;
 explorer.classList.add('field-page');explorer.dataset.principleView='field';
 overlay.innerHTML=`<section class="principle-main field-main" aria-labelledby="principle-title">
  <header class="principle-heading"><div><span class="principle-eyebrow">同步辐射 <b>/</b> FIELD IN MOTION</span><h2 id="principle-title">${entry.title}</h2><p>${entry.summary}</p></div><button class="principle-small-button" id="field-focus" aria-pressed="false" aria-label="专注展示">${uiIcon('focus')}<span>专注展示</span></button></header>
  <div class="field-modes" role="group" aria-label="电子运动方式">${fieldModes.map((name,i)=>`<button data-field-mode="${i}" aria-pressed="${sim.params.mode===i}">${modeIcon(i)}<span>${name}</span><small>0${i+1}</small></button>`).join('')}</div>
  <div class="field-card"><div class="field-card-head"><span><i></i>电场的延迟响应</span><span>运动平面切片 · c = 1</span></div><div class="field-canvas-wrap"><canvas id="field-canvas" tabindex="0" role="img" aria-label="电子与电场线。自由拖拽模式中拖动鼠标，或聚焦画布后使用方向键移动电子目标。空格播放或暂停。" aria-describedby="field-hint"></canvas><div class="field-canvas-badge" translate="no">E <span>↗ c</span></div></div><div class="field-caption"><span id="field-hint"></span><span id="field-paused" hidden>已暂停 · 空格继续</span></div></div>
  <div class="field-transport principle-transport-row"><div class="field-transport-actions"><button id="field-reset" class="principle-small-button">${uiIcon('reset')}<span>重新开始</span></button><button id="field-step" class="principle-small-button" title="暂停并推进一个计算步">${uiIcon('right')}<span>单步</span></button><output id="field-time" translate="no">t = 0.00</output></div></div>
 </section><aside class="principle-controls field-controls" aria-label="场传播设置与说明">
  <div class="field-section-title"><span>观察设置</span><small>01 / MOTION</small></div>
  <label class="field-slider" for="field-beta"><span>速率上限 v/c</span><output id="field-beta-value" translate="no"></output><input id="field-beta" type="range" min=".25" max=".95" step=".05" value="${sim.params.beta}"><small>0.25</small><small>0.95</small></label>
  <label class="field-slider" id="field-strength-row" for="field-strength"><span>波荡幅度</span><output id="field-strength-value" translate="no"></output><input id="field-strength" type="range" min=".06" max=".25" step=".01" value="${sim.params.strength}"><small>0.06</small><small>0.25 a.u.</small></label>
  <p class="field-control-note">切换运动或调整参数会重新开始场的演示。</p>
  <div class="field-readouts"><div><span>即时速率 v/c</span><strong id="field-speed" translate="no">0.000</strong></div><div><span>洛伦兹因子 γ</span><strong id="field-gamma" translate="no">1.000</strong></div></div>
  <div class="field-section-title"><span>显示内容</span><small>02 / LAYERS</small></div><div class="field-layers">${[['lines','电场线'],['waves','传播波前'],['path','电子轨迹']].map(([id,label])=>`<label><input type="checkbox" data-field-layer="${id}" ${layers[id]?'checked':''}><i class="field-swatch ${id}"></i><span>${label}</span></label>`).join('')}</div>
  <article class="field-observation"><span>观察这里</span><p id="field-observation"></p></article>
  <p id="field-pass-note" class="field-control-note" hidden>电子离开后开始新一轮通过，并清除上一轮的场历史。</p>
  <details class="principle-detail"><summary>这幅图如何理解 <span>＋</span></summary><p>${entry.explanation}</p><p>${entry.modelNote}</p><p>粉色箭头表示电子速度。拖拽目标不是瞬移位置；电子以有限速度平滑跟随。预设运动使用一致的历史轨迹初始化。</p><div class="principle-formula">${entry.formula}</div><div class="principle-sources">${entry.sources.map(s=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.title} ↗</a>`).join('')}</div></details>
  ${principleDeviceMarkup(entry.id)}<div class="field-footnote">场线形状示意 · 非辐射强度图</div>
 </aside>`;
 const $=s=>overlay.querySelector(s),canvas=$('#field-canvas'),ctx=canvas.getContext('2d'),wrap=$('.field-canvas-wrap');
 const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal});
 const restorePlayback=dockPrinciplePlayback(explorer,$('.field-transport'));
 function sync(){
  const p=sim.params;
  for(const button of overlay.querySelectorAll('[data-field-mode]'))button.setAttribute('aria-pressed',String(+button.dataset.fieldMode===p.mode));
  $('#field-strength-row').hidden=p.mode!==3;$('#field-pass-note').hidden=p.mode!==3;
  $('#field-beta-value').value=p.beta.toFixed(2);$('#field-strength-value').value=p.strength.toFixed(2);
  put($('#field-observation'),fieldHints[p.mode]);
  put($('#field-hint'),p.mode===0?'拖动控制电子 · 方向键移动目标':'同一尺度 · 波前以光速向外传播');
  canvas.dataset.draggable=String(p.mode===0);dirty=true;
 }
 function reset(next=sim.params){sim.reset(next);lastTime=-1;onChange(sim.params);sync();update();}
 for(const button of overlay.querySelectorAll('[data-field-mode]'))listen(button,'click',()=>reset({...sim.params,mode:+button.dataset.fieldMode}));
 for(const key of ['beta','strength'])listen($('#field-'+key),'input',e=>reset({...sim.params,[key]:+e.target.value}));
 for(const input of overlay.querySelectorAll('[data-field-layer]'))listen(input,'change',()=>{layers[input.dataset.fieldLayer]=input.checked;dirty=true;update();});
 listen($('#field-reset'),'click',()=>reset());
 listen($('#field-step'),'click',()=>{onSeek(sim.step());dirty=true;update();});
 function setFocus(value){
  const directory=story.querySelector('.principle-directory');if(value)directoryTop=directory.scrollTop;
  focus=value;explorer.classList.toggle('principle-focus',focus);if(!focus)directory.scrollTop=directoryTop;
  $('#field-focus').setAttribute('aria-pressed',String(focus));$('#field-focus').setAttribute('aria-label',focus?'退出专注':'专注展示');$('#field-focus').innerHTML=uiIcon(focus?'collapse':'focus')+'<span>'+(focus?'退出专注':'专注展示')+'</span>';dirty=true;
 }
 listen($('#field-focus'),'click',()=>setFocus(!focus));
 listen(document,'keydown',event=>{const action=fieldShortcutAction(event,focus,!!document.querySelector('dialog[open]'));if(!action)return;event.preventDefault();if(focus)setFocus(false);if(action==='search')story.querySelector('#principle-search').focus();});
 function target(e){const r=canvas.getBoundingClientRect(),p=fieldViewport(r.width,r.height).toWorld(e.clientX-r.left,e.clientY-r.top);sim.target(p.x,p.y);dirty=true;}
 listen(canvas,'pointerdown',e=>{if(sim.params.mode!==0||e.button!==0)return;e.preventDefault();canvas.focus({preventScroll:true});dragging=e.pointerId;canvas.setPointerCapture(e.pointerId);target(e);});
 listen(canvas,'pointermove',e=>{if(dragging===e.pointerId)target(e);});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,name,e=>{if(dragging!==e.pointerId)return;dragging=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);});
 listen(canvas,'keydown',e=>{if(sim.params.mode!==0||e.altKey||e.ctrlKey||e.metaKey)return;const d={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,-.16],ArrowDown:[0,.16]}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();const p=sim.targetPoint;sim.target(p.x+d[0],p.y+d[1]);dirty=true;});
 const observer=new ResizeObserver(()=>{dirty=true;update();});observer.observe(wrap);
 function update(){
  if(disposed)return;
  const state=sim.state,playing=playback().playing!==false;
  $('#field-paused').hidden=playing;
  if(!dirty&&lastTime===state.time)return;
  const width=wrap.clientWidth,height=wrap.clientHeight,dpr=Math.min(window.devicePixelRatio||1,2);
  if(width<1||height<1)return;
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);drawRadiationField(ctx,width,height,sim,layers);lastTime=state.time;dirty=false;
  const beta=Math.hypot(state.vx,state.vy);put($('#field-speed'),beta.toFixed(3));put($('#field-gamma'),(1/Math.sqrt(1-beta*beta)).toFixed(3));put($('#field-time'),'t = '+state.time.toFixed(2));
 }
 sync();update();
 return {update,advance:(_time,dt,playing,speed)=>sim.advance(dt,playing,speed),dispose(){
  if(disposed)return;disposed=true;
  sessions.set(story,{simulation:sim.snapshot(),layers:{...layers}});
  onRemember(sim.params,{time:Math.min(24,sim.state.time),speed:playback().speed});
  observer.disconnect();abort.abort();restorePlayback();explorer.classList.remove('field-page','principle-focus');delete explorer.dataset.principleView;
 }};
}
