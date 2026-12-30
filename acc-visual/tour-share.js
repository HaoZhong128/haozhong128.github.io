import {TOUR_DURATION} from './tour.js';
import {DEFAULT_PLAYBACK_SPEED,normalizeRoute} from './state.js';
import {cleanCameraPose} from './principle-camera-state.js';
import {captureModelView,resetModelView} from './principle-model-view.js';
import {uiIcon} from './ui-icons.js';

const defaults={beam:true,labels:true,equipment:true,building:false},keys=Object.keys(defaults);
const numeric=value=>(typeof value==='number'||typeof value==='string'&&value.trim()!=='')&&Number.isFinite(Number(value));
function clean(value){
 const time=numeric(value.time)?Math.max(0,Math.min(TOUR_DURATION,Number(value.time))):0;
 let camera=cleanCameraPose(value.camera);
 if(camera&&Math.hypot(...camera.position.map((v,i)=>v-camera.target[i]))>1800.001)camera=null;
 return {time,enteredAt:numeric(value.enteredAt)?Math.max(-1,Math.min(time,Number(value.enteredAt))):time,
  speed:[.5,1,1.5,2].includes(Number(value.speed))?Number(value.speed):DEFAULT_PLAYBACK_SPEED,
  focus:value.focus===true,facility:value.facility===true,camera,
  layers:Object.fromEntries(keys.map(key=>[key,typeof value.layers?.[key]==='boolean'?value.layers[key]:defaults[key]]))};
}
export function readTourPresentation(hash){
 if(normalizeRoute(hash)!=='tour'||String(hash).length>4096)return null;
 const query=new URLSearchParams(String(hash).split('?')[1]||'');if(!query.has('_t')||!numeric(query.get('_t')))return null;
 let camera=null;try{const raw=query.get('_camera');if(raw&&raw.length<512)camera=JSON.parse(raw);}catch{}
 const bits=query.get('_layers'),layers=/^[01]{4}$/.test(bits)?Object.fromEntries(keys.map((key,i)=>[key,bits[i]==='1'])):defaults;
 return clean({time:query.get('_t'),enteredAt:query.get('_entered'),speed:query.get('_speed'),focus:query.get('_focus')==='1',facility:query.get('_facility')==='1',camera,layers});
}
export function tourShareURL(href,snapshot){
 const p=clean(snapshot),query=new URLSearchParams({_t:String(p.time),_entered:String(p.enteredAt),_speed:String(p.speed),_layers:keys.map(k=>p.layers[k]?'1':'0').join('')});
 if(p.focus)query.set('_focus','1');if(p.facility)query.set('_facility','1');if(p.camera)query.set('_camera',JSON.stringify(p.camera));
 const url=new URL(href),language=url.searchParams.get('lang');url.search=language==='en'||language==='zh'?'?lang='+language:'';url.hash='/tour?'+query;return url.href;
}
export function captureTourPresentation(scene,state,enteredAt){
 if(scene?.route!=='tour'||!scene.tour||!scene.camera||!scene.controls||scene.disposed)return null;
 return clean({time:state.guideTime,enteredAt,speed:state.speed,focus:state.focus,facility:scene.tour.facilityView,camera:captureModelView(scene.camera,scene.controls),layers:state.layers});
}
export function restoreTourPresentation(scene,presentation){
 if(!presentation||scene?.route!=='tour'||!scene.tour||!scene.camera||!scene.controls||scene.disposed)return false;
 const p=clean(presentation);
 // A shared frame is an observation: keep this exact view until the viewer
 // explicitly restores automatic camera motion or resets the view.
 scene.setTourCamera(false);scene.tour.setFacilityView(p.facility);
 if(p.camera)resetModelView(scene.camera,scene.controls,p.camera);
 scene.goalPosition=null;scene.goalTarget=null;scene.returnView=null;
 for(const [key,value] of Object.entries(p.layers))scene.setLayer(key,value);
 scene.needsRender=true;return true;
}

export function tourShareMarkup({prefix='tour',context='导览',description='包含演示时刻、播放速度、视角与图层。打开后暂停，可继续播放或恢复自动运镜。'}={}){return `<div class="tour-share"><button type="button" id="${prefix}-copy" class="tour-copy" aria-expanded="false" aria-controls="${prefix}-share-card" title="复制当前演示画面，打开后暂停">${uiIcon('link')}<span>复制此刻</span></button><section id="${prefix}-share-card" class="tour-share-card" data-frame-share-card aria-label="分享当前${context}" hidden><div class="tour-share-heading"><strong>把这一刻带到讨论中</strong><button type="button" data-share-close aria-label="收起分享链接">收起</button></div><p>${description}</p><input class="tour-share-url" aria-label="当前${context}画面的分享链接" readonly><p class="tour-share-status" role="status" aria-live="polite"></p></section></div>`;}
export function mountTourShare(host,{capture,href=()=>location.href,writeClipboard=text=>navigator.clipboard.writeText(text),prefix='tour',makeURL=tourShareURL}){
 const button=host.querySelector('#'+prefix+'-copy'),card=host.querySelector('#'+prefix+'-share-card'),input=host.querySelector('.tour-share-url'),status=host.querySelector('.tour-share-status'),close=host.querySelector('[data-share-close]');
 const abort=new AbortController(),options={signal:abort.signal};let disposed=false,revision=0;
 function hide(focus=false){card.hidden=true;button.setAttribute('aria-expanded','false');if(focus)button.focus({preventScroll:true});}
 button.addEventListener('click',async()=>{
  const snapshot=capture();if(!snapshot)return;const current=++revision,url=makeURL(href(),snapshot);if(!url)return;
  input.value=url;card.hidden=false;button.setAttribute('aria-expanded','true');status.textContent='正在复制 '+snapshot.time.toFixed(1)+' 秒的画面…';
  try{await writeClipboard(url);if(!disposed&&current===revision)status.textContent='已复制 · 打开后停在 '+snapshot.time.toFixed(1)+' 秒。';}
  catch{if(!disposed&&current===revision&&!card.hidden){input.focus();input.select();status.textContent='自动复制未完成，可复制上方已选中的完整链接。';}}
 },options);
 close.addEventListener('click',()=>hide(true),options);
 input.addEventListener('click',()=>input.select(),options);
 host.ownerDocument.addEventListener('keydown',event=>{if(event.key==='Escape'&&!card.hidden&&!host.ownerDocument.querySelector('dialog[open]')){event.preventDefault();hide(host.contains(host.ownerDocument.activeElement));}},options);
 host.ownerDocument.addEventListener('pointerdown',event=>{if(!host.contains(event.target))hide();},options);
 return {dispose(){disposed=true;revision++;abort.abort();}};
}
