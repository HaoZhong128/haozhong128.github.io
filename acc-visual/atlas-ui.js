import {atlasIcon,atlasMap,bindAtlasPins} from './atlas-graphics.js';
import {facilities} from './atlas-data.js';
import {local,facilityType,sortFacilities,facilityById} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {createFacilityModelLoader} from './atlas-model-loader.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy=(locale,en,zh)=>locale==='zh'?zh:en;
const columns=[['name','Facility','装置名称'],['institution','Institution','机构'],['country','Location','所在地'],['type','Type','类型'],['size','Size','周长／长度'],['energy','Beam energy','束流能量']];
const sizeText=r=>r.size.valueM==null?'—':new Intl.NumberFormat('en',{maximumFractionDigits:4}).format(r.size.valueM)+' m';
export const atlasSession={key:'name',direction:'asc',scrollY:0};
function modelLinks(r){
 if(r.model==='heps')return ['#/overview','#/tour'];
 if(r.model==='bepc')return ['#/collider','#/collider?view=tour'];
 return ['#/facility?id='+r.id+'&view=model','#/facility?id='+r.id+'&view=tour'];
}
function directoryRow(r,locale){
 const name=esc(local(r.name,locale)),[model,tour]=modelLinks(r);
 const modelLabel=copy(locale,'Open 3D model','查看三维模型')+' · '+name;
 const tourLabel=copy(locale,'Start guided tour','开始运行导览')+' · '+name;
 return `<tr data-facility-row="${r.id}"><th scope="row"><a href="#/facility?id=${r.id}"><span class="atlas-emblem ${r.type}">${atlasIcon(r.type)}</span><span>${name}</span></a></th>
 <td class="atlas-institution">${esc(r.institution)}</td>
 <td><span>${esc(local(r.country,locale))}</span><small>${esc(local(r.location,locale))}</small></td>
 <td><span class="atlas-type ${r.type}">${esc(facilityType(r,locale)??'—')}</span></td>
 <td class="atlas-number">${sizeText(r)}<small>${esc(local(r.size.label,locale))}</small></td>
 <td class="atlas-number">${esc(local(r.energy.display,locale))}<small>${esc(local(r.energy.label,locale))}</small></td>
 <td>${r.model?`<div class="atlas-actions"><a href="${model}" title="${modelLabel}" aria-label="${modelLabel}">${atlasIcon('cube')}3D</a><a href="${tour}" data-start-tour title="${tourLabel}" aria-label="${tourLabel}">${atlasIcon('play')}${copy(locale,'Tour','导览')}</a></div>`:'—'}</td></tr>`;
}
export function directoryMarkup(state=atlasSession,locale='en'){
 const rows=sortFacilities(facilities,state.key,state.direction,locale);
 const stats=[[rows.length,'Facilities','台装置'],[new Set(rows.map(r=>r.country.en)).size,'Countries & regions','个国家和地区'],[new Set(rows.map(r=>r.type)).size,'Types','类装置']];
 return `<div class="atlas-shell atlas-directory" translate="no">
 <header class="atlas-intro">
 <div class="atlas-headline"><span class="atlas-kicker">${copy(locale,'THE ACCELERATOR ATLAS','全球加速器装置目录')}</span>
 <h1>${copy(locale,'Facility directory','加速器与对撞机')}</h1>
 <div class="atlas-stats">${stats.map(([n,en,zh])=>`<span><strong>${n}</strong>${copy(locale,en,zh)}</span>`).join('')}</div></div>
 ${atlasMap(rows)}</header>
 <div class="atlas-table-heading"><span>${copy(locale,'Operating facilities','在役装置')}</span><p>${copy(locale,'Sort by column · Select a facility name for details','点击表头排序 · 点击名称查看装置资料')}</p></div>
 <div class="atlas-table-wrap"><table class="atlas-table"><caption class="atlas-sr">${copy(locale,'Directory of operating accelerators excluding those on extended shutdowns for upgrades.','在役加速器目录，不含长期升级停机的装置。')}</caption><thead><tr>${columns.map(([key,en,zh])=>`<th scope="col" aria-sort="${state.key===key?(state.direction==='asc'?'ascending':'descending'):'none'}"><button type="button" data-sort="${key}">${copy(locale,en,zh)}${atlasIcon(state.key===key?state.direction:'sort')}</button></th>`).join('')}<th scope="col">${copy(locale,'Explore','探索')}</th></tr></thead><tbody>${rows.map(r=>directoryRow(r,locale)).join('')}</tbody></table></div>
 <div class="atlas-footnotes"><p>${copy(locale,'The size column gives the ring circumference, accelerator length, facility length or cyclotron diameter. A dash means the measurement is unverified.','尺寸按装置分别列出环周长、加速器长度、设施总长或回旋加速器直径。尚未核实的数值以 — 显示。')}</p><p>${copy(locale,'Energy sorting groups single-beam energy, proton kinetic energy and kinetic energy per nucleon separately. See each facility page for nominal values, rated maxima and operating points.','能量按单束能量、质子动能和每核子动能分组排序。数值可能是标称值、能力上限或已实现运行点，各装置详情页注明口径。')}</p><p>${rows.every(r=>r.model)?copy(locale,'Every entry includes a 3D model and a guided tour. ','每台装置都配有三维模型和运行导览。'):''}${copy(locale,'This selection excludes facilities on extended shutdowns for upgrades. Operating status reflects published records at the last review.','目录精选运行中的装置，排除长期升级停机项目。运行状态依据核对当日的公开资料，可能已有变化。')}</p></div></div>`;
}
export function facilityMarkup(record,locale='en'){
 if(!record)return `<div class="atlas-shell atlas-missing" translate="no"><span class="atlas-kicker">${copy(locale,'FACILITY NOT FOUND','未找到装置')}</span><h1>${copy(locale,'This entry is unavailable.','暂时无法查看该条目。')}</h1><a class="atlas-button" href="#/home">← ${copy(locale,'Back to directory','返回装置目录')}</a></div>`;
 const r=record,[url,tour]=modelLinks(r);
 return `<article class="atlas-shell atlas-detail" translate="no"><a class="atlas-back" href="#/home">← ${copy(locale,'All facilities','全部装置')}</a><header class="atlas-detail-heading"><div><span class="atlas-kicker">${esc(local(r.country,locale))} / ${esc(local(r.typeLabel,locale))}</span><h1>${esc(local(r.name,locale))}</h1><p>${esc(local(r.fullName,locale))}</p><p class="atlas-institute">${esc(r.institution)} · ${esc(local(r.location,locale))}</p></div><span class="atlas-status"><i></i>${esc(local(r.statusNote,locale))}</span></header>
 <div class="atlas-detail-grid"><section class="atlas-reference"><div class="atlas-facts"><div><span>${esc(local(r.size.label,locale))}</span><strong>${sizeText(r)}</strong></div><div><span>${esc(local(r.energy.label,locale))}</span><strong>${esc(local(r.energy.display,locale))}</strong></div><div><span>${copy(locale,'Particles','粒子')}</span><strong class="atlas-particles">${esc(local(r.particle,locale))}</strong></div></div><h2>${copy(locale,'Facility overview','装置及参数说明')}</h2><p class="atlas-description">${esc(local(r.description,locale))}</p><span class="atlas-checked">${copy(locale,'Sources checked','资料核对日期')} · ${r.checked}</span></section><aside class="atlas-explore-panel"><div class="atlas-orbit" aria-hidden="true">${atlasIcon(r.type)}<span class="atlas-sr">${r.type==='collider'?'e⁻ & e⁺':r.type==='light'?'e⁻ → γ':copy(locale,'BEAM','束流')}</span></div><h2>${r.model?copy(locale,'Explore '+esc(local(r.name,'en')),'探索装置'):copy(locale,'Inside this facility','认识这座装置')}</h2><p>${r.model?copy(locale,'Explore the equipment and its operating sequence in an interactive model.','在交互模型中观察设备结构与运行过程。'):copy(locale,'Consult the parameters and original sources for this facility.','查看这台装置的参数和原始资料。')}</p>${r.model?`<a class="atlas-button" href="${url}">${copy(locale,'Explore model','探索模型')} ↗</a><a class="atlas-secondary" href="${tour}" data-start-tour>${copy(locale,'Start the guided tour','开始运行导览')} →</a>`:`<span class="atlas-pending">${copy(locale,'Reference entry','资料条目')}</span>`}</aside></div>
 <section class="atlas-sources"><div><span class="atlas-kicker">${copy(locale,'PRIMARY SOURCES','原始资料')}</span><h2>${copy(locale,'Facility references','运行机构资料')}</h2></div><ol>${r.sources.map((s,i)=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><span>${String(i+1).padStart(2,'0')}</span><div>${esc(local(s.title,locale))}<small>${esc(new URL(s.url).hostname)}</small></div>↗</a></li>`).join('')}</ol></section></article>`;
}
export function mountAtlasDirectory(host,{state=atlasSession}={}){
 const abort=new AbortController();let disposed=false;
 bindAtlasPins(host,abort.signal);
 const render=()=>{host.innerHTML=directoryMarkup(state,getLanguage());};render();
 host.addEventListener('click',e=>{const button=e.target.closest('[data-sort]');if(!button)return;const key=button.dataset.sort,top=window.scrollY;state.direction=state.key===key&&state.direction==='asc'?'desc':'asc';state.key=key;render();host.querySelector(`[data-sort="${key}"]`)?.focus({preventScroll:true});window.scrollTo(0,top);},{signal:abort.signal});
 document.addEventListener('languagechange',()=>{const top=window.scrollY;render();window.scrollTo(0,top);},{signal:abort.signal});
 requestAnimationFrame(()=>{if(!disposed)window.scrollTo(0,state.scrollY);});
 return {dispose(){state.scrollY=window.scrollY;disposed=true;abort.abort();}};
}
export function mountAtlasFacility(host,{hash='',onPause=()=>{},quality=()=> 'fine'}={}){
 const query=new URLSearchParams(hash.split('?')[1]||''),record=facilityById(query.get('id')),abort=new AbortController();let controller=null,loader=null,disposed=false;
 const render=()=>host.innerHTML=facilityMarkup(record,getLanguage());render();
 const loading=()=>{host.innerHTML='<div class="atlas-shell" role="status" translate="no">'+copy(getLanguage(),'Loading '+esc(local(record?.name,'en'))+'…','正在加载 '+esc(local(record?.name,'zh'))+'…')+'</div>';};
 const failure=()=>{render();host.querySelector('.atlas-detail-heading')?.insertAdjacentHTML('afterend','<div class="atlas-load-failure" role="alert"><p>'+copy(getLanguage(),'The model could not load. Retry when the connection is available.','模型未能加载，网络恢复后可重试。')+'</p><button type="button" data-atlas-retry>'+copy(getLanguage(),'Retry model','重试模型')+'</button></div>');};
 const labelRestart=()=>host.querySelector('.super-timeline button[id$="-restart"]')?.setAttribute('aria-label',copy(getLanguage(),'Restart','重新开始'));
 const entries={tps:['./tps-ui.js','mountTps'],tls:['./tls-ui.js','mountTls'],sx:['./sx-ui.js','mountSx'],swiss:['./swiss-ui.js','mountSwiss'],ssrl:['./ssrl-ui.js','mountSsrl'],ssrf:['./ssrf-ui.js','mountSsrf'],sp8:['./sp8-ui.js','mountSp8'],soleil:['./soleil-ui.js','mountSoleil'],sls:['./sls-ui.js','mountSls'],sirius:['./sirius-ui.js','mountSirius'],siam:['./siam-ui.js','mountSiam'],sac:['./sac-ui.js','mountSac'],pls:['./pls-ui.js','mountPls'],ar:['./ar-ui.js','mountAr'],pf:['./pf-ui.js','mountPf'],pal:['./pal-ui.js','mountPal'],ns:['./ns-ui.js','mountNs'],nt:['./nt-ui.js','mountNt'],max3:['./max3-ui.js','mountMax3'],max1:['./max1-ui.js','mountMax1'],lcls:['./lcls-ui.js','mountLCLS'],indus:['./indus-ui.js','mountIndus'],hls:['./hls-ui.js','mountHLS'],flash:['./flash-ui.js','mountFLASH'],fermi:['./fermi-ui.js','mountFERMI'],diamond:['./diamond-ui.js','mountDiamond'],cls:['./cls-ui.js','mountCLS'],bessy:['./bessy-ui.js','mountBessy'],aus:['./aus-ui.js','mountAustralian'],aps:['./aps-ui.js','mountAPS'],alba:['./alba-ui.js','mountALBA'],superkekb:['./superkekb-ui.js','mountSuperKEKB'],esrf:['./esrf-ui.js','mountESRF'],xfel:['./xfel-ui.js','mountXFEL'],csns:['./csns-ui.js','mountCSNS'],sns:['./sns-ui.js','mountSNS'],isis:['./isis-ui.js','mountISIS'],frib:['./frib-ui.js','mountFRIB'],cebaf:['./cebaf-ui.js','mountCEBAF'],hipa:['./hipa-ui.js','mountHIPA'],ribf:['./ribf-ui.js','mountRIBF'],hirfl:['./hirfl-ui.js','mountHIRFL'],ithemba:['./ithemba-ui.js','mountIThemba'],cryring:['./cryring-ui.js','mountCRYRING'],vepp2000:['./vepp2000-ui.js','mountVEPP2000'],jparc:['./jparc-ui.js','mountJPARC'],vepp4m:['./vepp4m-ui.js','mountVEPP4M']};
 if(entries[record?.model]&&['model','tour'].includes(query.get('view'))){
  const [module,entry]=entries[record.model];
  loader=createFacilityModelLoader({load:attempt=>import(module+(attempt?'?retry='+attempt:'')),onLoading:loading,onReady:loaded=>{controller=loaded[entry](host,{onPause,quality,startView:query.get('view'),startStep:query.get('step')});labelRestart();},onError:error=>{failure();console.error(error);}});
  host.addEventListener('click',e=>{if(e.target.closest('[data-atlas-retry]'))loader.retry();},{signal:abort.signal});loader.retry();
 }
 document.addEventListener('languagechange',()=>{if(disposed)return;if(controller){labelRestart();return;}if(loader?.state==='failed')failure();else if(loader?.state==='loading')loading();else render();},{signal:abort.signal});
 return {advance(...args){controller?.advance(...args);},update(...args){controller?.update(...args);},restartIfEnded(){controller?.restartIfEnded?.();},dispose(){disposed=true;loader?.dispose();abort.abort();controller?.dispose();}};
}
