import {colliderEntries} from './principles-collider.js';
import {beamLoadingEntries} from './principles-beam-loading.js';
import {transverseEntries} from './principles-transverse.js';
import {longitudinalEntries} from './principles-longitudinal.js';
import {technologyEntries} from './principles-technology.js';
import {dynamicsEntries} from './principles-dynamics.js';
import {radiationEntries} from './principles-radiation.js';
import {spaceChargeEntries} from './principles-space-charge.js';
import {solenoidEntries} from './principles-solenoid.js';
import {slitDiffractionEntries} from './principles-slit-diffraction.js';
import {chicaneEntries} from './principles-chicane.js';
import {slipEntries} from './principles-slip.js';
import {couplingEntries} from './principles-coupling.js';
import {achromatEntries} from './principles-achromat.js';
import {radiationExcitationEntries} from './principles-radiation-excitation.js';
import {radiationFieldEntries} from './principles-radiation-field.js';
import {advanceTime,DEFAULT_PLAYBACK_SPEED} from './state.js';
import {searchPrinciples} from './principle-discovery.js';
import {cleanCameraPose} from './principle-camera-state.js';

export const groups=[
 {id:'basics',title:'束流与磁场',en:'BEAM & FIELD'},
 {id:'magnets',title:'磁铁与聚焦',en:'MAGNETS'},
 {id:'transverse',title:'横向运动与相空间',en:'TRANSVERSE'},
 {id:'longitudinal',title:'纵向运动与射频',en:'LONGITUDINAL'},
 {id:'injection',title:'注入与引出',en:'INJECTION'},
 {id:'radiation',title:'同步辐射',en:'RADIATION'},
 {id:'beamline-optics',title:'光束线光学',en:'BEAMLINE OPTICS'},
 {id:'diagnostics',title:'束流诊断',en:'DIAGNOSTICS'},
 {id:'engineering',title:'加速器技术',en:'TECHNOLOGY'},
 {id:'collisions',title:'对撞与探测',en:'COLLISIONS & DETECTION'},
 {id:'collective',title:'集体效应与反馈',en:'COLLECTIVE'}
];
const unsorted=[...colliderEntries,...beamLoadingEntries,...transverseEntries,...couplingEntries,...achromatEntries,...dynamicsEntries,...longitudinalEntries,...slipEntries,...chicaneEntries,...technologyEntries,...radiationFieldEntries,...radiationEntries,...radiationExcitationEntries,...spaceChargeEntries,...solenoidEntries,...slitDiffractionEntries];
export const entries=groups.flatMap(g=>unsorted.filter(e=>e.group===g.id));
export function getEntry(id){return entries.find(e=>e.id===id)||entries.find(e=>e.id==='magnet');}
export function cleanParams(entry,values={}){
 const params={};
 for(const c of entry.controls){const raw=values?.[c.key];const numeric=typeof raw==='number'||typeof raw==='string';const n=!numeric||raw===''?NaN:Number(raw);params[c.key]=Number.isFinite(n)?Math.min(c.max,Math.max(c.min,n)):c.value;}
 return entry.compute(params).params;
}
export function readPrincipleRoute(hash){
 const query=new URLSearchParams(String(hash).split('?')[1]||'');
 const entry=getEntry(query.get('view'));
 const record=key=>{try{const text=query.get(key);return text&&text.length<=4096?JSON.parse(text):null;}catch{return null;}};
 const loop=(query.get('_loop')||'').split(',');
 const presentation=query.has('_t')?cleanPresentation(entry,{time:query.get('_t'),speed:query.get('_speed'),layout:query.get('_layout'),focus:query.get('_focus')==='1',trails:query.get('_trails')!=='0',hiddenLayers:(query.get('_hide')||'').split(','),comparison:{mode:query.get('_mode'),a:record('_a'),b:record('_b')},loop:loop.length===2||loop.length===3?{start:loop[0],end:loop[1],basis:loop[2]}:null,camera:record('_camera')}):null;
 return {entry,params:cleanParams(entry,Object.fromEntries(query)),presentation};
}
function cleanPresentation(entry,value={}){
 const safeId=id=>typeof id==='string'&&/^[a-z0-9-]{1,40}$/.test(id);
 const record=raw=>{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const params=cleanParams(entry,raw);return Object.fromEntries(entry.controls.map(c=>[c.key,params[c.key]]));
 };
 const a=record(value.comparison?.a),b=record(value.comparison?.b),requested=value.comparison?.mode;
 const mode=requested==='ab'&&a&&b?'ab':requested==='a'&&a?'a':requested==='b'&&b?'b':'current';
 const t=Number(value.time),speed=Number(value.speed),loop=value.loop,camera=cleanCameraPose(value.camera);
 return {time:Number.isFinite(t)?Math.max(0,Math.min(24,t)):0,speed:[.5,1,1.5,2].includes(speed)?speed:DEFAULT_PLAYBACK_SPEED,
  layout:['both','model','chart'].includes(value.layout)?value.layout:'both',focus:value.focus===true,trails:value.trails!==false,
  hiddenLayers:[...new Set((Array.isArray(value.hiddenLayers)?value.hiddenLayers:[]).filter(safeId))].slice(0,24).sort(),
  comparison:{mode,a,b},loop:loop&&safeId(loop.start)&&safeId(loop.end)&&loop.start!==loop.end?{start:loop.start,end:loop.end,...(mode==='ab'&&loop.basis==='b'?{basis:'b'}:{})}:null,...(camera?{camera}:{})};
}
export function principleHash(id,values={},presentation=null){
 const entry=getEntry(id),params=cleanParams(entry,values),query=new URLSearchParams({view:entry.id});
 for(const c of entry.controls)query.set(c.key,String(params[c.key]));
 if(presentation){
  const p=cleanPresentation(entry,presentation);
  query.set('_t',String(Number(p.time.toFixed(3))));query.set('_speed',String(p.speed));
  if(p.layout!=='both')query.set('_layout',p.layout);
  if(p.focus)query.set('_focus','1');if(!p.trails)query.set('_trails','0');
  if(p.hiddenLayers.length)query.set('_hide',p.hiddenLayers.join(','));
  if(p.comparison.mode!=='current')query.set('_mode',p.comparison.mode);
  for(const key of ['a','b'])if(p.comparison[key])query.set('_'+key,JSON.stringify(p.comparison[key]));
  if(p.loop)query.set('_loop',p.loop.start+','+p.loop.end+(p.loop.basis==='b'?',b':''));
  if(p.camera)query.set('_camera',JSON.stringify(p.camera));
 }
 return '#/lab?'+query.toString();
}
export function searchEntries(text){
 return searchPrinciples(entries,groups,text);
}
export function stepPrincipleTime(time,dt,playing,speed=DEFAULT_PLAYBACK_SPEED){return playing?advanceTime(time,dt,true,speed)%24:time;}
