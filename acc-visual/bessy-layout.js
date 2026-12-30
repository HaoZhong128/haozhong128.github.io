import {add,sub,mul,clamp,chapter,unit} from './bessy-time.js';
import {injectorState} from './bessy-injector.js';
import {SR} from './bessy-track.js';
import {ringState} from './bessy-rings.js';
import {lightState,sample,exitFrame} from './bessy-light.js';
import {speemState} from './bessy-speem.js';
export const portS=7*SR.C/16;
const origin=SR.at(portS),t=SR.dir(portS);
export const portAngle=Math.atan2(t[0],t[2]);
export const lightDir=([x,y,z])=>[t[2]*x+t[0]*z,y,-t[0]*x+t[2]*z];
export const lightWorld=p=>add(origin,lightDir(p));
const sampleDir=([x,y,z])=>add(mul(exitFrame[0],x),add(mul(exitFrame[1],y),mul(exitFrame[2],z)));
export const experimentWorld=p=>lightWorld(add(sample,sampleDir(p)));
export function orbitLocal(z){
 const [x,y,w]=sub(SR.at(portS+z),origin);
 return [t[2]*x-t[0]*w,y,t[0]*x+t[2]*w];
}
const arrivals={gun:2.16,pb1:.57,pb2:.65,standing:1,glazer:1.02,travelling:.82,junction:.92,achromat:.62,capture:.81,fodo:1.1,position:2.2,synchrotron:2.65,white:2.15,prebump:2.15,extract:1.22,transfer:1,collimate:.67,kickers:1.3,inject:.88,damp:.8,topUp:2.13,hybrid:.2,timing:2.14,beta:2.62,rf:2.65,apple:2.65,ellipse:.67,harmonic:.78,tangent:.82,select:1.15,grating:.75,disperse:.7,slit:.56,surface:.4,absorption:.72,cascade:.6,extractImage:1,electronLens:.3,pixels:.64,positive:.5};
export function bessyState(stage,local){
 const c=chapter[stage];if(!c)return {stage:'overview',system:'overview',focus:[1,0,16],direction:unit([-.13,1,.94]),distance:128,f:0};
 const {duration,system}=c,lead=arrivals[stage]||0;
 const hold=['capture','white','prebump','extract','kickers','inject','damp','topUp','hybrid','rf','harmonic','slit','refocus','positive','negative','normalize','dichroism','projection'].includes(stage)?.96:0;
 const f=clamp((local-lead)/(duration-lead-hold));
 let s;
 if(system==='injector')s=injectorState(stage,f);
 if(system==='rings')s=ringState(stage,f);
 if(system==='optics'||system==='experiment'){
  const isLight=system==='optics',localState=isLight?lightState(stage,f):speemState(stage,f);
  s={...localState,focus:(isLight?lightWorld:experimentWorld)(localState.focus),direction:lightDir(isLight?localState.direction:sampleDir(localState.direction))};
 }
 return {...s,stage,system,f,local};
}
export function bessyCamera(stage,local,aspect=1.5,current){
 const s=current||bessyState(stage,local),target=s.focus;
 const k=Math.max(1,(s.distance>50?1.42:1.34)/Math.max(.5,aspect)),distance=s.distance*k;
 return {stage,local,target,distance,position:add(target,mul(unit(s.direction),distance))};
}
