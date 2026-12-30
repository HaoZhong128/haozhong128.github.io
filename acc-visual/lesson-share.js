import {normalizeRoute,DEFAULT_PLAYBACK_SPEED} from './state.js';
import {lessonDuration,STEP_DURATION} from './learning.js';
import {cleanCameraPose} from './principle-camera-state.js';
import {captureModelView,resetModelView} from './principle-model-view.js';
import {cleanTomographySettings} from './tomography-settings.js';
import {tourShareMarkup,mountTourShare} from './tour-share.js';
import {readPrincipleDeviceOrigin} from './principle-device-links.js';

const routes=['linac','booster','storage','beamlines','endstations'];
const defaults={beam:true,labels:true,equipment:true,building:false},keys=Object.keys(defaults);
const numeric=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v));
const bounded=(v,min,max,fallback)=>numeric(v)?Math.max(min,Math.min(max,Number(v))):fallback;
function clean(value){
 const device=value.device;if(!routes.includes(device))return null;
 let variant=device==='storage'&&['lattice','heps','injection'].includes(value.variant)?value.variant:'ring';
 let time=bounded(value.time,0,lessonDuration(device,variant),0);
 // The focusing excerpt continues at the corresponding step in the full ring.
 if(device==='storage'&&variant==='lattice'&&time>=STEP_DURATION){variant='ring';time+=STEP_DURATION;}
 let camera=cleanCameraPose(value.camera);
 if(camera&&Math.hypot(...camera.position.map((v,i)=>v-camera.target[i]))>1800.001)camera=null;
 return {device,time,variant,speed:[.5,1,1.5,2].includes(Number(value.speed))?Number(value.speed):DEFAULT_PLAYBACK_SPEED,
  focus:value.focus===true,camera,layers:Object.fromEntries(keys.map(k=>[k,typeof value.layers?.[k]==='boolean'?value.layers[k]:defaults[k]])),
  selectedPart:typeof value.selectedPart==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(value.selectedPart)?value.selectedPart:null,exploded:value.exploded===true,
  cutaway:value.cutaway!==false,cutPosition:bounded(value.cutPosition,-24,68,68),photonEnergy:bounded(value.photonEnergy,5,25,12),
  manualScan:value.manualScan===true,scanAngle:bounded(value.scanAngle,0,180,0),tomography:cleanTomographySettings(value.tomography)};
}
export function readLessonPresentation(hash){
 const device=normalizeRoute(hash);if(!routes.includes(device)||String(hash).length>4096)return null;
 const q=new URLSearchParams(String(hash).split('?')[1]||'');if(!q.has('_t')||!numeric(q.get('_t')))return null;
 let camera=null;try{const raw=q.get('_camera');if(raw&&raw.length<512)camera=JSON.parse(raw);}catch{}
 const bits=q.get('_layers'),layers=/^[01]{4}$/.test(bits)?Object.fromEntries(keys.map((k,i)=>[k,bits[i]==='1'])):defaults;
 return clean({device,time:q.get('_t'),variant:q.get('_view'),speed:q.get('_speed'),focus:q.get('_focus')==='1',camera,layers,
  selectedPart:q.get('_part'),exploded:q.get('_exploded')==='1',cutaway:q.get('_shell')!=='1',cutPosition:q.get('_cut'),photonEnergy:q.get('_energy'),
  manualScan:q.get('_manual')==='1',scanAngle:q.get('_scan'),tomography:{sliceY:q.get('_slice'),angles:q.get('_angles')}});
}
export function lessonShareURL(href,snapshot){
 const p=clean(snapshot);if(!p)return null;
 const q=new URLSearchParams({_t:String(p.time),_speed:String(p.speed),_layers:keys.map(k=>p.layers[k]?'1':'0').join('')});
 if(p.focus)q.set('_focus','1');if(p.camera)q.set('_camera',JSON.stringify(p.camera));if(p.selectedPart)q.set('_part',p.selectedPart);if(p.exploded)q.set('_exploded','1');
 if(p.device==='storage')q.set('_view',p.variant);
 if(p.device==='linac'){q.set('_cut',String(p.cutPosition));if(!p.cutaway)q.set('_shell','1');}
 if(p.device==='beamlines')q.set('_energy',String(p.photonEnergy));
 if(p.device==='endstations'){q.set('_slice',String(p.tomography.sliceY));q.set('_angles',String(p.tomography.angles));if(p.manualScan){q.set('_manual','1');q.set('_scan',String(p.scanAngle));}}
 const url=new URL(href),origin=readPrincipleDeviceOrigin(url.hash);
 if(origin?.device===p.device)q.set('_from',origin.id);
 const language=url.searchParams.get('lang');url.search=language==='en'||language==='zh'?'?lang='+language:'';url.hash='/'+p.device+'?'+q;return url.href;
}
export function captureLessonPresentation(scene,state,tomography){
 if(!scene?.camera||!scene.controls||scene.disposed||scene.route!==state.route||!routes.includes(scene.route))return null;
 return clean({device:state.route,time:state.lessonTime,speed:state.speed,focus:state.focus,layers:state.layers,variant:state.storageDetail,
  camera:captureModelView(scene.camera,scene.controls),selectedPart:scene.selectedPart,exploded:scene.exploded,
  cutaway:state.cutaway,cutPosition:state.cutPosition,photonEnergy:state.photonEnergy,manualScan:state.manualScan,scanAngle:state.scanAngle,tomography});
}
export function applyLessonPresentationState(state,presentation){
 if(!presentation||state.route!==presentation.device)return false;const p=clean(presentation);if(!p)return false;
 Object.assign(state,{lessonTime:p.time,playing:false,speed:p.speed,focus:p.focus,layers:{...p.layers}});
 if(p.device==='storage')state.storageDetail=p.variant;
 if(p.device==='linac'){state.cutaway=p.cutaway;state.cutPosition=p.cutPosition;}
 if(p.device==='beamlines')state.photonEnergy=p.photonEnergy;
 if(p.device==='endstations'){state.manualScan=p.manualScan;state.scanAngle=p.scanAngle;}
 return true;
}
export function restoreLessonPresentation(scene,presentation){
 if(!presentation||scene?.route!==presentation.device||!scene.camera||!scene.controls||scene.disposed)return false;
 const p=clean(presentation);if(!p)return false;
 if(p.exploded)scene.setExploded(true);
 if(p.selectedPart&&scene.parts?.some(part=>part.id===p.selectedPart))scene.selectPart(p.selectedPart);
 if(p.camera){resetModelView(scene.camera,scene.controls,p.camera);scene.goalPosition=null;scene.goalTarget=null;scene.returnView=null;}
 for(const [key,value] of Object.entries(p.layers))scene.setLayer(key,value);
 scene.needsRender=true;return true;
}
export const lessonShareMarkup=()=>tourShareMarkup({prefix:'lesson',context:'装置演示',description:'包含演示时刻、速度、视角、部件、图层和当前参数。打开后暂停，可接着播放或调整。'});
export const mountLessonShare=(host,options)=>mountTourShare(host,{...options,prefix:'lesson',makeURL:lessonShareURL});
