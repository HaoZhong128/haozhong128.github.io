import {add,sub,mul,clamp,chapter,unit} from './aps-time.js';
import {injectorState} from './aps-injector.js';
import {SR,storageState} from './aps-storage.js';
import {lightState,sample} from './aps-light.js';
import {xpcsState} from './aps-xpcs.js';
export const portS=9*SR.C/40;
const origin=SR.at(portS),t=SR.dir(portS);
export const portAngle=Math.atan2(t[0],t[2]);
export const lightDir=([x,y,z])=>[t[2]*x+t[0]*z,y,-t[0]*x+t[2]*z];
export const lightWorld=p=>add(origin,lightDir(p)),experimentWorld=p=>lightWorld(add(sample,p));
export function orbitLocal(z){
 const [x,y,w]=sub(SR.at(portS+z),origin);
 return [t[2]*x-t[0]*w,y,t[0]*x+t[2]*w];
}
const arrivals={alpha:.85,linac:1.05,chicane:.83,parStack:1.62,boRamp:1.9,boSync:2.65,bts:1.25,exchange:1.3,select:2.6,decohere:2.1,septum:2.65,swap:1.01,absorber:.9,pickups:1.14,stored:1.9,lattice:2.36,rf:2.65,lengthen:2.65,undulator:2.65,coherence:.8,tangent:1.33,slits:2.15,mirrors:1.25,bragg:1.64,sample:.74,brownian:1.25,speckle:2.65};
export function apsState(stage,local){
 const c=chapter[stage];if(!c)return {stage:'overview',system:'overview',focus:[-11,0,36],direction:unit([.028,1,.81]),distance:505,f:0};
 const {duration,system}=c,lead=arrivals[stage]||0;
 const hold=['parStack','parRF','boRamp','boSync','swap','pickups','rf','coherence','mirrors','lenses','diffusion'].includes(stage)?1:0;
 const f=clamp((local-lead)/(duration-lead-hold));
 let s;
 if(system==='injector')s=injectorState(stage,f);
 if(system==='storage')s=storageState(stage,f);
 if(system==='optics'||system==='experiment'){
  const isLight=system==='optics',localState=isLight?lightState(stage,f):xpcsState(stage,f);
  s={...localState,focus:(isLight?lightWorld:experimentWorld)(localState.focus),direction:lightDir(localState.direction)};
  if(stage==='tangent')s.stored=orbitLocal;
 }
 return {...s,stage,system,f,local};
}
export function apsCamera(stage,local,aspect=1.5,current){
 const s=current||apsState(stage,local),target=s.focus;
 const k=Math.max(1,(s.distance>100?1.2:1.34)/Math.max(.5,aspect)),distance=s.distance*k;
 return {stage,local,target,distance,position:add(target,mul(unit(s.direction),distance))};
}
