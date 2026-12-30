import {localizedContext} from './i18n.js';
import {entries,groups,searchEntries} from './principles-catalog.js';
import {mountPrincipleModel} from './principle-models.js';
import {getPrinciplePresets,getPrincipleMoment,advancePrincipleLoop} from './principle-interactions.js';
import {principleEventTimeline,principleLoopSelection} from './principle-event-timeline.js';
import {selectPrincipleComparison,principleChartContext} from './principle-comparison.js';
import {uiIcon,principleControlIcons} from './ui-icons.js';
import {relatedPrinciples,principleConnectionReason} from './principle-discovery.js';
import {directoryKeyAction,isDirectoryLinkVisible,captureDirectoryState,restoreDirectoryScroll} from './principle-directory.js';
import {createDeferredModel,createLayerSelection} from './principle-model-lifecycle.js';
import {principleTransportMarkup,dockPrinciplePlayback} from './principle-transport.js';
import {bindPrincipleMenus} from './principle-menus.js';
import {principleDeviceMarkup} from './principle-device-links.js';
import {principleReadouts,principleReadoutUnit} from './principle-readouts.js';
import {bindPrincipleParameter} from './principle-parameter-input.js';
import {principleImageData,composePrincipleImage,encodePNG,createImageExportAction,downloadPrincipleImage} from './principle-image-export.js';
import {mountRadiationField} from './radiation-field-ui.js';

const directoryViews=new WeakMap();
const directoryFilters=new WeakMap();
function rememberDirectory(story){
 const directory=story.querySelector('.principle-directory');if(!directory)return;
 directoryViews.set(story,captureDirectoryState(directory,{query:story.querySelector('#principle-search').value,beforeSearch:directoryFilters.get(directory)?.scrollTop??null,previous:directoryViews.get(story)}));
}
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const format=value=>typeof value==='number'?Number.isFinite(value)?(Math.abs(value)>=1e5||Math.abs(value)>0&&Math.abs(value)<.001?value.toExponential(3):Number(value.toPrecision(5)).toString()):'—':String(value??'—');

export function mountPrinciples(story,overlay,{entry,params,presentation=null,restored=false,onRemember=()=>{},onSeek,onChange,onFocus,quality=()=> 'fine',playback=()=>({speed:1})}){
 let result=entry.compute(params),time=presentation?.time??0,dirty=true,disposed=false,compareMode=presentation?.comparison.mode??'current',focus=false,paramsOpen=false,events=[],loopStart=presentation?.loop?.start??'',loopEnd=presentation?.loop?.end??'',loopEnabled=!!presentation?.loop;
 let layout=presentation?.layout||'both',modelView=presentation?.camera??null;
 let loopEvents=[],loopBasis=presentation?.loop?.basis??'a';
 const layerSelection=createLayerSelection(presentation?.hiddenLayers),layers=layerSelection.values,presets=getPrinciplePresets(entry),explorer=overlay.closest('.explorer');
 const retainedDirectory=story.querySelector('.principle-directory');
 const directoryView=directoryViews.get(story);
 explorer.classList.toggle('rf-pilot',entry.id==='rf');
 explorer.classList.toggle('collider-event',entry.id==='detector-event');
 explorer.classList.toggle('radiation-pair',['collision-overlap','undulator','radiation-damping','radiation-excitation','cavity','beam-loading'].includes(entry.id));
 explorer.classList.toggle('longitudinal-pair',['collision-overlap','detector-event','cavity','beam-loading','rf','rf-bucket','bunching','slip-factor','emittance','matching','coupling','tune','chromaticity','magnet','dispersion','achromat','undulator','radiation-damping','radiation-excitation'].includes(entry.id));
 const pair={a:presentation?.comparison.a?entry.compute(presentation.comparison.a):null,b:presentation?.comparison.b?entry.compute(presentation.comparison.b):null};
 const abort=new AbortController(),listen=(element,type,fn)=>element.addEventListener(type,fn,{signal:abort.signal});
 if(!retainedDirectory)story.innerHTML=`<div class="principle-directory-head"><span class="eyebrow">PHYSICS AT A GLANCE</span><h1>原理可视化<span>${entries.length} 个交互条目</span></h1><div class="principle-search-wrap"><label class="principle-search"><span aria-hidden="true">⌕</span><input id="principle-search" type="search" maxlength="160" placeholder="搜索名词、现象…" aria-label="搜索原理条目" aria-describedby="principle-search-summary" autocomplete="off"><kbd>/</kbd></label><button class="principle-search-clear" aria-label="清除原理搜索" title="清除搜索（Esc）" hidden>×</button></div><p id="principle-search-summary" class="principle-search-summary" role="status" aria-live="polite" aria-atomic="true">名称 · 缩写 · 现象</p></div><nav class="principle-directory" aria-label="原理目录"></nav><div class="principle-directory-foot"><span>从一个问题，走进一处原理。</span><a href="#/home">返回加速器首页 ↗</a></div>`;
 const directoryRoot=story.querySelector('.principle-directory'),searchInput=story.querySelector('#principle-search'),clearSearch=story.querySelector('.principle-search-clear');
 function directory(){
  directoryRoot.innerHTML='<div class="principle-directory-groups">'+groups.map(g=>{
   const list=entries.filter(e=>e.group===g.id);if(!list.length)return '';
   return `<details class="principle-group" data-group="${g.id}" open><summary>${escape(g.title)}<small>${list.length}</small></summary><div>${list.map(e=>`<a href="#/lab?view=${e.id}" data-principle="${e.id}" ${e.id===entry.id?'aria-current="page"':''}><span>${escape(e.title)}</span><small>${escape(e.english)}</small><i>↗</i></a>`).join('')}</div></details>`;
  }).join('')+'</div><div class="principle-search-results" hidden><p class="principle-results-heading">按相关程度排列</p><div class="principle-results-list"></div><p class="principle-search-keys">↑ ↓ 选择 · Enter 打开</p></div><p class="principle-empty" hidden>没有匹配条目。试试“聚焦”“RF”或“发射度”。</p>';
 }
 if(retainedDirectory){
  for(const link of retainedDirectory.querySelectorAll('a')){
   if(link.getAttribute('href')==='#/lab?view='+entry.id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  }
 }else directory();
 function filterDirectory(){
  const searching=!!searchInput.value.trim(),matches=searchEntries(searchInput.value);
  let saved=directoryFilters.get(directoryRoot);
  if(searching&&!saved){saved={scrollTop:directoryRoot.scrollTop};directoryFilters.set(directoryRoot,saved);}
  directoryRoot.querySelector('.principle-directory-groups').hidden=searching;
  directoryRoot.querySelector('.principle-search-results').hidden=!searching||!matches.length;
  directoryRoot.querySelector('.principle-results-list').innerHTML=searching?matches.map(e=>'<a href="#/lab?view='+e.id+'" data-principle="'+e.id+'" '+(e.id===entry.id?'aria-current="page"':'')+'><span>'+escape(e.title)+'</span><small>'+escape(e.english)+'</small><em>'+escape(groups.find(g=>g.id===e.group)?.title)+'</em>'+uiIcon('right')+'</a>').join(''):'';
  directoryRoot.querySelector('.principle-empty').hidden=!searching||matches.length>0;
  clearSearch.hidden=!searching;
  story.querySelector('#principle-search-summary').textContent=searching?'找到 '+matches.length+' 个条目':'名称 · 缩写 · 现象';
  if(searching)directoryRoot.scrollTop=0;else if(saved){directoryRoot.scrollTop=saved.scrollTop;directoryFilters.delete(directoryRoot);}
 }
 function clearDirectorySearch(){searchInput.value='';filterDirectory();searchInput.focus();}
 if(!retainedDirectory&&directoryView){
  searchInput.value=directoryView.query;
  const closed=new Set(directoryView.closedGroups);
  for(const group of directoryRoot.querySelectorAll('[data-group]'))group.open=!closed.has(group.dataset.group);
  if(searchInput.value.trim())directoryFilters.set(directoryRoot,{scrollTop:directoryView.beforeSearch??directoryView.scrollTop});
  filterDirectory();
 }
 listen(searchInput,'input',filterDirectory);
 listen(clearSearch,'click',clearDirectorySearch);
 function directoryKeydown(e){
  const links=[...directoryRoot.querySelectorAll('[data-principle]')].filter(isDirectoryLinkVisible);
  const action=directoryKeyAction(e,{fromSearch:e.target===searchInput,index:links.indexOf(e.target.closest('a')),count:links.length,searching:!!searchInput.value.trim()});
  if(!action)return;
  e.preventDefault();e.stopPropagation();
  if(action.clear){clearDirectorySearch();return;}
  if(action.open!==undefined){links[action.open].click();return;}
  if(action.focus==='search'){searchInput.focus();return;}
  const link=links[action.focus];link.focus({preventScroll:true});link.scrollIntoView({block:'nearest'});
 }
 listen(searchInput,'keydown',directoryKeydown);listen(directoryRoot,'keydown',directoryKeydown);
 if(entry.renderer==='field'){
  if(!retainedDirectory)story.querySelector('.principle-search>span').innerHTML=uiIcon('search');
  const controller=mountRadiationField(story,overlay,{entry,params,onRemember,onSeek,onChange,playback});
  restoreDirectoryScroll(directoryRoot,directoryView);
  requestAnimationFrame(()=>{if(disposed)return;if(directoryView)restoreDirectoryScroll(directoryRoot,directoryView);else if(!retainedDirectory)directoryRoot.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});});
  return {update:controller.update,advance:controller.advance,dispose(){if(disposed)return;rememberDirectory(story);disposed=true;abort.abort();controller.dispose();}};
 }
 overlay.innerHTML=`<section class="principle-main" aria-labelledby="principle-title"><header class="principle-heading"><div><span class="principle-eyebrow">${escape(groups.find(g=>g.id===entry.group).title)} <b>/</b> ${escape(entry.english)}</span><h2 id="principle-title">${escape(entry.title)}</h2><p>${escape(entry.summary)}</p></div><div class="principle-heading-actions"><button class="principle-small-button" id="principle-params-toggle" aria-expanded="false" aria-controls="principle-controls">参数与对照 ☷</button><button class="principle-small-button" id="principle-focus" aria-pressed="false">专注展示 ↗</button></div></header><div class="principle-view-strip"><div class="principle-view-modes" role="group" aria-label="显示的参数状态"><button data-mode="current" aria-pressed="true">当前</button><button data-mode="a" aria-pressed="false">A</button><button data-mode="b" aria-pressed="false">B</button><button data-mode="ab" aria-pressed="false">A + B 叠加</button></div><span id="principle-view-note">同一时间 · 固定比例</span></div><div class="principle-visual-scroll"><section class="principle-model-card" aria-label="元件与束流"><div class="principle-model-toolbar"><span><i></i>元件与束流</span><div class="principle-model-actions"><details id="principle-layers"><summary>显示内容 ▾</summary><div class="principle-layer-list"></div></details><button id="principle-model-reset" class="principle-small-button">复位视角 ↺</button></div></div><div id="principle-model-host" class="principle-model-host"></div><div class="principle-model-caption"><p id="principle-model-caption"></p><span>拖动旋转 · 滚动缩放</span></div></section><section class="principle-chart-card" aria-label="曲线与相空间"><div class="principle-chart-heading"><span>曲线与相空间</span><span>同一时间 · 可暂停比较</span></div><div class="principle-visual"><canvas id="principle-canvas" role="img" aria-label="${escape(entry.title)}曲线与动态示意。${escape(entry.summary)}"></canvas></div><div class="principle-moment"><i></i><p id="principle-moment" aria-live="off"></p></div></section></div>${principleTransportMarkup()}</section><aside id="principle-controls" class="principle-controls" aria-label="参数与原理说明"><div class="principle-section-heading"><span>调整参数</span><button class="principle-small-button" id="principle-reset">恢复默认 ↺</button></div><div class="principle-presets" aria-label="典型状态"></div><div class="principle-controls-list">${entry.controls.map(c=>`<div class="principle-control"><label for="number-${c.key}">${escape(c.label)}</label><div class="principle-number"><input id="number-${c.key}" type="number" min="${c.min}" max="${c.max}" step="${c.step}" value="${result.params[c.key]}" data-number="${c.key}" aria-label="${escape(c.label)}数值"><span>${escape(c.unit)}</span></div><input type="range" id="range-${c.key}" data-range="${c.key}" min="${c.min}" max="${c.max}" step="${c.step}" value="${result.params[c.key]}" aria-label="${escape(c.label)}"><div class="principle-range-ends"><span>${c.min}</span><span>${c.max} ${escape(c.unit)}</span></div></div>`).join('')}</div><div class="principle-metrics" aria-label="计算读数"></div><p class="principle-explanation">${escape(entry.explanation)}</p>${principleDeviceMarkup(entry.id)}<details class="principle-detail"><summary>公式与模型说明 <span>＋</span></summary><div class="principle-formula">${escape(entry.formula)}</div><p>${escape(entry.modelNote)}</p><div class="principle-sources">${entry.sources.map(s=>`<a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)} ↗</a>`).join('')}</div></details><details class="principle-detail principle-compare" open><summary>参数对照 A / B <span>＋</span></summary><p>调整参数后记录 A、B，再用上方按钮切换单组或叠加。已存状态不会随参数调整而变化。</p><div class="principle-captures"><button data-capture="a">记录 A</button><button data-capture="b">记录 B</button><button id="principle-clear">清空</button></div><div class="principle-comparison-table"></div></details><div class="principle-related"><span id="principle-status" role="status"></span></div></aside>`;
 const $=s=>overlay.querySelector(s),canvas=$('#principle-canvas'),ctx=localizedContext(canvas.getContext('2d'));
 const restorePlayback=dockPrinciplePlayback(explorer,$('.principle-transport-row'));
 const loopMenu=$('.principle-loop-menu');
 const layerMenu=$('#principle-layers');
 function fitLayerMenu(){const bottom=$('.principle-visual-scroll').getBoundingClientRect().bottom,top=layerMenu.getBoundingClientRect().bottom;$('.principle-layer-list').style.maxHeight=Math.max(100,Math.min(420,bottom-top-16))+'px';}
 bindPrincipleMenus([layerMenu,loopMenu],{document,signal:abort.signal,onOpen:menu=>{if(menu===layerMenu)fitLayerMenu();}});
 $('#principle-view-note').insertAdjacentHTML('beforebegin','<div class="principle-display-modes" role="group" aria-label="展示内容"><button data-layout="both" aria-pressed="true">联动</button><button data-layout="model" aria-pressed="false">元件模型</button><button data-layout="chart" aria-pressed="false">曲线</button></div>');
 $('.principle-heading-actions').insertAdjacentHTML('beforeend','<button type="button" class="principle-small-button" id="principle-export" title="暂停并保存当前模型或曲线，包含参数与时刻">保存图片</button><span class="principle-export-status" role="status" aria-live="polite" hidden></span>');
 const connections=relatedPrinciples(entries,entry.id);
 if(connections.length)$('.principle-related').insertAdjacentHTML('beforebegin','<nav class="principle-connections" aria-label="相关原理"><span>相关原理</span>'+connections.map(e=>'<a href="#/lab?view='+e.id+'"><span>'+escape(e.title)+'<small>'+escape(principleConnectionReason(entry.id,e.id))+'</small></span>'+uiIcon('right')+'</a>').join('')+'</nav>');
 principleControlIcons(overlay);
 $('.principle-section-heading>span').textContent='调整当前参数';
 $('.principle-section-heading').insertAdjacentHTML('afterend','<p id="principle-parameter-note" class="principle-parameter-note" hidden></p>');
 $('.principle-controls-list').setAttribute('role','group');$('.principle-controls-list').setAttribute('aria-label','当前可调参数');
 $('#principle-model-reset').insertAdjacentHTML('beforebegin','<div class="principle-model-zoom" role="group" aria-label="模型缩放"><button type="button" data-model-view="zoom-out" aria-label="缩小模型" title="缩小模型（−）" disabled>'+uiIcon('minus')+'</button><button type="button" data-model-view="zoom-in" aria-label="放大模型" title="放大模型（+）" disabled>'+uiIcon('plus')+'</button></div>');
 $('.principle-model-caption>span').outerHTML='<div class="principle-model-guidance" id="principle-model-instructions"><span aria-hidden="true">拖动旋转 · 滚轮缩放</span><span class="principle-model-keys" aria-hidden="true" title="按住 Shift 再用方向键，可平移视角。">点选后：<kbd>方向键</kbd> 旋转 · <kbd>+ / −</kbd> 缩放 · <kbd>Home</kbd> 复位</span><span class="principle-model-key-description">可拖动旋转、滚轮缩放。点击模型或按 Tab 移入模型后，方向键旋转，Shift 加方向键平移，加减键缩放，Home 复位。空格播放或暂停。</span></div>';
 if(!retainedDirectory)story.querySelector('.principle-search>span').innerHTML=uiIcon('search');
 if(entry.id==='rf'){
  $('.principle-model-toolbar>span').innerHTML='<i></i>射频腔与电子束';
  $('.principle-chart-heading>span').textContent='到达相位与能量交换';
  $('.principle-chart-heading>span:last-child').textContent='与左侧动画同步';
  $('.principle-compare').open=false;
 }
 const modelHost=$('#principle-model-host');
 modelHost.insertAdjacentHTML('beforeend','<div class="principle-model-notice" hidden><span>三维视图</span><strong></strong><p role="status"></p><div><button id="principle-model-retry">重试模型</button><button id="principle-model-chart">查看曲线</button></div></div>');
 const notice=$('.principle-model-notice');
 $('#principle-model-reset').disabled=true;$('#principle-layers').hidden=true;
 const model=createDeferredModel({
  create:onState=>mountPrincipleModel(modelHost,entry.id,{quality,onState,initialView:modelView,onViewChange:view=>{if(!disposed)modelView=view;}}),
  onReady:ready=>{
   layerSelection.bind(ready.layers);$('#principle-model-caption').textContent=ready.caption;
   $('.principle-layer-list').innerHTML='<div class="principle-layer-heading">三维模型图层</div>'+ready.layers.map(l=>'<label><input type="checkbox" data-layer="'+escape(l.id)+'" '+(layers[l.id]?'checked':'')+'><span>'+escape(l.label)+'</span></label>').join('')+'<div class="principle-layer-footer"><p>图层仅影响三维模型；恢复默认会同时开启轨迹。</p><button type="button" data-layer-reset>恢复默认显示</button></div>';
   if(!layerMenu.querySelector('.principle-layer-count'))layerMenu.querySelector('summary').insertAdjacentHTML('beforeend','<small class="principle-layer-count" hidden></small>');
   refreshLayerControls();
   $('#principle-layers').hidden=!ready.layers.length;
  },
  onState:(state,error)=>{
   if(disposed)return;
   const focusInNotice=notice.contains(document.activeElement),focusInModel=modelHost.contains(document.activeElement);
   const unavailable=state==='lost'||state==='error';modelHost.dataset.state=state;modelHost.classList.toggle('model-unavailable',unavailable);modelHost.setAttribute('aria-busy',String(state==='loading'));
   notice.hidden=!unavailable;$('#principle-model-reset').disabled=state!=='ready';dirty=true;
   for(const button of overlay.querySelectorAll('[data-model-view]'))button.disabled=state!=='ready';
   if(unavailable){notice.querySelector('strong').textContent=state==='lost'?'三维渲染暂时中断':'三维模型暂时不可用';notice.querySelector('p').textContent='曲线和参数仍可使用。重试模型会保留当前参数、演示时刻、视角与 A/B 对照。';}
   if(unavailable&&focusInModel&&!focusInNotice)$('#principle-model-retry').focus({preventScroll:true});
   if(state==='ready'&&focusInNotice)modelHost.querySelector('canvas')?.focus({preventScroll:true});
   if(error)console.error('Principle model unavailable',error);
  }
 });
 function refreshLayerControls(){
  const count=layerSelection.hidden().length,badge=layerMenu.querySelector('.principle-layer-count');if(badge){badge.hidden=!count;badge.textContent=count?'隐藏 '+count+' 项':'';}
  for(const input of layerMenu.querySelectorAll('[data-layer]'))input.checked=layers[input.dataset.layer];
  const reset=layerMenu.querySelector('[data-layer-reset]');if(reset)reset.disabled=!layerSelection.changed()&&trails;
 }
 listen($('.principle-layer-list'),'change',e=>{if(e.target.matches('[data-layer]')){layers[e.target.dataset.layer]=e.target.checked;refreshLayerControls();dirty=true;}});
 listen($('.principle-layer-list'),'click',e=>{if(e.target.closest('[data-layer-reset]')){layerSelection.restore();trails=true;$('#principle-trails').checked=true;refreshLayerControls();dirty=true;$('#principle-status').textContent='已恢复默认图层与轨迹显示。';}});
 listen($('#principle-model-retry'),'click',()=>{model.retry();dirty=true;});
 listen($('#principle-model-chart'),'click',()=>{setLayout('chart');$('[data-layout="chart"]').focus({preventScroll:true});});
 $('.principle-presets').innerHTML=presets.length?'<span>典型状态</span><div>'+presets.map(p=>'<button data-preset="'+escape(p.id)+'" aria-pressed="false">'+escape(p.label)+'</button>').join('')+'</div>':'';
 listen($('#principle-model-reset'),'click',()=>model.reset());
 for(const button of overlay.querySelectorAll('[data-model-view]'))listen(button,'click',()=>model.adjust(button.dataset.modelView));
 const selected=()=>selectPrincipleComparison(result,pair,compareMode);
 let trails=presentation?.trails??true,lastTick=-1,lastQuality='';
 $('#principle-trails').checked=trails;$('#principle-loop-enabled').checked=loopEnabled;
 function setLayout(value){
  layerMenu.open=false;
  layout=value;explorer.dataset.principleView=value;
  $('.principle-model-card').hidden=value==='chart';$('.principle-chart-card').hidden=value==='model';
  for(const button of overlay.querySelectorAll('[data-layout]'))button.setAttribute('aria-pressed',String(button.dataset.layout===value));
  $('.principle-visual-scroll').scrollTop=0;dirty=true;
  if(value!=='chart')model.ensure();
 }
 for(const button of overlay.querySelectorAll('[data-layout]'))listen(button,'click',()=>setLayout(button.dataset.layout));
 setLayout(layout);
 function presetSelection(){
  for(const p of presets)$('[data-preset="'+p.id+'"]').setAttribute('aria-pressed',String(Object.entries(p.params).every(([key,value])=>Math.abs(result.params[key]-value)<1e-8)));
 }
 function readouts(){
  const view=principleReadouts(result,pair,compareMode),host=$('.principle-metrics');
  host.dataset.mode=view.mode;host.setAttribute('aria-label','计算读数 · '+view.label);
  host.innerHTML='<header class="principle-readout-heading"><span>计算读数</span><b>'+escape(view.label)+'</b></header>'+view.rows.map(row=>'<div class="principle-metric-row"><span>'+escape(row.label)+'</span><div class="principle-metric-values">'+row.values.map(value=>'<strong data-reading="'+value.id+'">'+(view.mode==='ab'?'<em>'+value.id.toUpperCase()+'</em>':'')+escape(format(value.value))+'<small>'+escape(principleReadoutUnit(value.value,row.unit))+'</small></strong>').join('')+'</div></div>').join('');
  $('#principle-parameter-note').hidden=!view.notice;$('#principle-parameter-note').textContent=view.notice;
 }
 function comparison(){
  const rows=[...entry.controls.map(c=>({label:c.label,unit:c.unit,get:r=>r.params[c.key]})),...result.metrics.map((m,i)=>({label:m.label,unit:m.unit,get:r=>r.metrics[i]?.value}))];
  $('.principle-comparison-table').innerHTML=`<table><caption>当前参数与保存的读数</caption><thead><tr><th>参数 / 读数</th><th>当前</th><th>A</th><th>B</th></tr></thead><tbody>${rows.map(row=>`<tr><th>${escape(row.label)}<small>${escape(row.unit)}</small></th><td>${escape(format(row.get(result)))}</td><td>${pair.a?escape(format(row.get(pair.a))):'—'}</td><td>${pair.b?escape(format(row.get(pair.b))):'—'}</td></tr>`).join('')}</tbody></table>`;
  $('#principle-clear').disabled=!pair.a&&!pair.b;
  for(const button of overlay.querySelectorAll('[data-mode]')){const m=button.dataset.mode;button.disabled=m==='a'&&!pair.a||m==='b'&&!pair.b||m==='ab'&&(!pair.a||!pair.b);button.setAttribute('aria-pressed',String(m===compareMode));}
  $('#principle-view-note').textContent=compareMode==='ab'?'青色 A · 紫色 B · '+(entry.comparisonNote||'元件采用 A 设置'):compareMode==='a'?'已存 A · 青色':compareMode==='b'?'已存 B · 紫色':'当前参数 · 固定比例';
  readouts();
 }
 function refreshEvents(){
  const timeline=principleEventTimeline(entry,result,pair,compareMode,loopBasis);
  events=timeline.events;loopEvents=timeline.loopEvents;loopBasis=timeline.loopBasis;
  const bounds=principleLoopSelection(loopEvents,loopStart,loopEnd,loopEnabled);loopStart=bounds.start;loopEnd=bounds.end;
  $('#principle-events').innerHTML=timeline.groups.map(group=>'<div class="principle-event-group" data-event-scope="'+group.id+'" role="group" aria-label="'+group.label+'的关键节点">'+(group.id==='current'?'':'<b class="principle-event-scope" aria-hidden="true">'+group.label+'</b>')+group.events.map(e=>'<button data-event="'+escape(e.key)+'" aria-label="'+(group.id==='current'?'':group.label+' · ')+escape(e.label)+' '+e.time.toFixed(1)+' s" title="'+group.label+' · 定位至 '+e.time.toFixed(2)+' 秒"><i></i>'+escape(e.label)+'<small>'+e.time.toFixed(1)+' s</small></button>').join('')+'</div>').join('');
  const options=loopEvents.map(e=>'<option value="'+escape(e.id)+'">'+escape(e.label)+'</option>').join('');
  $('#principle-loop-start').innerHTML=options;$('#principle-loop-end').innerHTML=options;$('#principle-loop-start').value=loopStart;$('#principle-loop-end').value=loopEnd;
  $('#principle-loop-basis-row').hidden=timeline.mode!=='ab';$('#principle-loop-basis').value=loopBasis;
  loopMenu.hidden=timeline.groups.every(group=>group.events.length<2);validateLoop();lastTick=-1;
 }
 function loopRange(){return principleLoopSelection(loopEvents,loopStart,loopEnd,loopEnabled).range;}
 function validateLoop(){const {valid}=principleLoopSelection(loopEvents,loopStart,loopEnd,loopEnabled);$('#principle-loop-note').textContent=!valid?'终点需晚于起点':compareMode==='ab'?'按 '+loopBasis.toUpperCase()+' 的节点循环 · 空格播放':'选好后按空格播放';$('#principle-loop-note').classList.toggle('invalid',!valid);loopMenu.dataset.active=String(loopEnabled&&valid);$('.principle-loop-state').textContent=loopEnabled?(valid?'开启'+(compareMode==='ab'?' · '+loopBasis.toUpperCase():''):'待修正'):'关闭';}
 const parameterControls=new Map();
 function change(values,editingKey=null){
  result=entry.compute(values);dirty=true;compareMode='current';
  for(const c of entry.controls)parameterControls.get(c.key).sync(result.params[c.key],c.key===editingKey);
  presetSelection();comparison();refreshEvents();onChange(result.params);
 }
 for(const c of entry.controls){
  const number=$(`[data-number="${c.key}"]`),range=$(`[data-range="${c.key}"]`),row=number.closest('.principle-control');
  row.insertAdjacentHTML('beforeend','<p class="principle-input-feedback" id="parameter-feedback-'+c.key+'" role="status" hidden></p>');
  const feedback=row.querySelector('.principle-input-feedback');number.setAttribute('aria-describedby',feedback.id);
  const controller=bindPrincipleParameter({number,range,feedback,definition:c,signal:abort.signal,onChange:(value,preserveDraft)=>change({...result.params,[c.key]:value},preserveDraft?c.key:null)});
  parameterControls.set(c.key,controller);controller.sync(result.params[c.key]);
 }
 listen($('#principle-reset'),'click',()=>change(Object.fromEntries(entry.controls.map(c=>[c.key,c.value]))));
 for(const p of presets)listen($('[data-preset="'+p.id+'"]'),'click',()=>change({...result.params,...p.params}));
 function seek(value){time=Math.min(24,Math.max(0,value));dirty=true;onSeek(time);update(time);}
 let imageStatusTimer;
 const exportImage=createImageExportAction({signal:abort.signal,download:downloadPrincipleImage,
  capture:async()=>{
   seek(time);const view=selected(),captureTime=time,captureTrails=trails,captured=layout==='chart'?null:model.capture();
   if(layout!=='chart'&&!captured?.image)throw new Error('模型尚未准备好，请稍后重试或切换到曲线。');
   const hiddenLayers=[...layerMenu.querySelectorAll('[data-layer]')].filter(input=>!input.checked).map(input=>input.parentElement.querySelector('span').textContent);
   const data=principleImageData(entry,view,captureTime,{layout,trails:captureTrails,hiddenLayers,caption:captured?.caption,readouts:captured?.readouts});
   const image=composePrincipleImage(data,{modelImage:captured?.image,drawChart:(context,w,h)=>entry.draw(principleChartContext(context,view.mode),w,h,view.primary,captureTime,{trails:captureTrails,compare:view.secondary,mode:view.mode})});
   return {blob:await encodePNG(image),filename:data.filename};
  },
  onBusy:busy=>{$('#principle-export').disabled=busy;$('#principle-export').setAttribute('aria-busy',String(busy));},
  onStatus:text=>{clearTimeout(imageStatusTimer);const status=$('.principle-export-status');status.textContent=text;status.hidden=false;imageStatusTimer=setTimeout(()=>{status.hidden=true;},8000);}
 });
 abort.signal.addEventListener('abort',()=>clearTimeout(imageStatusTimer),{once:true});
 listen($('#principle-export'),'click',exportImage);
 listen($('#principle-time'),'input',e=>seek(+e.target.value));
 listen($('#principle-restart'),'click',()=>seek(loopRange()?.[0]??0));listen($('#principle-prev'),'click',()=>seek(time-.1));listen($('#principle-next'),'click',()=>seek(time+.1));
 listen($('#principle-events'),'click',e=>{const button=e.target.closest('[data-event]');if(button){const event=events.find(v=>v.key===button.dataset.event);if(event)seek(event.time);}});
 listen($('#principle-loop-basis'),'change',e=>{loopBasis=e.target.value;refreshEvents();dirty=true;if(loopRange())seek(loopRange()[0]);});
 listen($('#principle-loop-enabled'),'change',e=>{loopEnabled=e.target.checked;validateLoop();if(loopRange())seek(loopRange()[0]);});
 listen($('#principle-loop-start'),'change',e=>{loopStart=e.target.value;validateLoop();if(loopRange())seek(loopRange()[0]);});
 listen($('#principle-loop-end'),'change',e=>{loopEnd=e.target.value;validateLoop();if(loopRange())seek(loopRange()[0]);});
 listen($('#principle-trails'),'change',e=>{trails=e.target.checked;refreshLayerControls();dirty=true;});
 for(const button of overlay.querySelectorAll('[data-capture]'))listen(button,'click',()=>{const key=button.dataset.capture;pair[key]=entry.compute({...result.params});compareMode=pair.a&&pair.b?'ab':key;comparison();refreshEvents();dirty=true;$('#principle-status').textContent=`已记录对照 ${key.toUpperCase()}`;});
 for(const button of overlay.querySelectorAll('[data-mode]'))listen(button,'click',()=>{compareMode=button.dataset.mode;comparison();refreshEvents();dirty=true;});
 listen($('#principle-clear'),'click',()=>{pair.a=null;pair.b=null;compareMode='current';comparison();refreshEvents();dirty=true;});
 function capturePresentation(){return {time,speed:playback().speed,layout,focus,trails,hiddenLayers:layerSelection.hidden(),comparison:{mode:compareMode,a:pair.a?.params,b:pair.b?.params},loop:loopRange()?{start:loopStart,end:loopEnd,...(compareMode==='ab'&&loopBasis==='b'?{basis:'b'}:{})}:null,camera:modelView};}
 function showParams(value){paramsOpen=value;explorer.classList.toggle('principle-params-open',focus&&paramsOpen);$('#principle-params-toggle').setAttribute('aria-expanded',String(paramsOpen));dirty=true;}
 function setFocus(value){if(value)rememberDirectory(story);focus=value;overlay.closest('.explorer').classList.toggle('principle-focus',focus);if(!value)restoreDirectoryScroll(directoryRoot,directoryViews.get(story));$('#principle-focus').innerHTML=uiIcon(focus?'collapse':'focus')+'<span>'+(focus?'退出专注':'专注展示')+'</span>';$('#principle-focus').setAttribute('aria-pressed',String(focus));showParams(false);onFocus?.(focus);dirty=true;}
 listen($('#principle-focus'),'click',()=>setFocus(!focus));listen($('#principle-params-toggle'),'click',()=>showParams(!paramsOpen));
 listen(document,'keydown',e=>{if(e.key==='Escape'&&loopMenu.open){loopMenu.open=false;loopMenu.querySelector('summary').focus();e.preventDefault();return;}if(e.key==='Escape'&&focus){if(paramsOpen)showParams(false);else setFocus(false);}if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();if(focus)setFocus(false);story.querySelector('#principle-search').focus();}});
 listen(document,'languagechange',()=>{dirty=true;});
 const observer=new ResizeObserver(()=>{dirty=true;if(layerMenu.open)fitLayerMenu();});observer.observe(canvas);observer.observe($('.principle-visual-scroll'));
 function update(nextTime){
  if(disposed)return;
  if(time!==nextTime){time=nextTime;dirty=true;}
  const q=quality();if(q!==lastQuality){lastQuality=q;dirty=true;}
  const view=selected(),tick=Math.floor(time*10);
  if(tick!==lastTick||dirty){
   lastTick=tick;$('#principle-time').value=time;$('#principle-time-value').textContent=`${time.toFixed(1)} / 24 s`;
   $('#principle-moment').textContent=(view.mode==='ab'?'A · ':'')+getPrincipleMoment(entry,view.primary,time)+(view.secondary?'　｜　B · '+getPrincipleMoment(entry,view.secondary,time):'');
   for(const button of $('#principle-events').querySelectorAll('[data-event]')){const e=events.find(v=>v.key===button.dataset.event);button.classList.toggle('at-event',Math.abs(e.time-time)<.12);}
  }
  if(layout!=='chart')model.update(view.primary,time,{trails,compare:view.secondary,mode:view.mode,layers});
  if(layout==='model'){dirty=false;return;}
  if(!dirty||!ctx)return;
  const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;if(w<1||h<1)return;
  const dpr=Math.min(devicePixelRatio||1,q==='smooth'?1:2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);ctx.save();
  entry.draw(principleChartContext(ctx,view.mode),w,h,view.primary,time,{trails,compare:view.secondary,mode:view.mode});ctx.restore();dirty=false;
 }
 presetSelection();comparison();refreshEvents();restoreDirectoryScroll(directoryRoot,directoryView);if(presentation?.focus)setFocus(true);update(time);
 if(presentation)$('#principle-status').textContent=(restored?'已回到上次画面':'已还原共享画面')+' · '+time.toFixed(1)+' 秒 · 当前暂停';
 requestAnimationFrame(()=>{
  if(disposed)return;
  if(directoryView)restoreDirectoryScroll(directoryRoot,directoryView);
  else if(!retainedDirectory)story.querySelector('[aria-current="page"]')?.scrollIntoView({block:'nearest'});
 });
 return {update,advance:(t,dt,playing,speed)=>advancePrincipleLoop(t,dt,playing,speed,loopRange()),dispose(){
  if(disposed)return;
  rememberDirectory(story);disposed=true;
  try{onRemember(result.params,capturePresentation());}
  finally{abort.abort();observer.disconnect();model.dispose();restorePlayback();delete explorer.dataset.principleView;explorer.classList.remove('principle-focus','principle-params-open','rf-pilot','longitudinal-pair','radiation-pair','collider-event');}
 }};
}
