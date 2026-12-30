import {add,sub,mul,unit,chapter,clamp} from './diamond-time.js';
import {SR,portS,portDir} from './diamond-track.js';
import {injectorState} from './diamond-injector.js';
import {ringState} from './diamond-rings.js';
import {lightState,sample,yaw,exitYaw} from './diamond-light.js';
import {rixsState} from './diamond-rixs.js';
export {portS};
const origin=SR.at(portS),t=SR.dir(portS);
export const portAngle=Math.atan2(t[0],t[2]);
export const lightDir=portDir;
export const lightWorld=p=>add(origin,lightDir(p));
export const experimentWorld=p=>lightWorld(add(sample,yaw(exitYaw,p)));
export function orbitLocal(z){
 const [x,y,w]=sub(SR.at(portS+z),origin);
 return [t[2]*x-t[0]*w,y,t[0]*x+t[2]*w];
}
const lead={gun:2.48,subharmonic:.68,satellites:.74,buncher:.64,first:.84,triplet:.86,second:.8,dispersionLTB:1.3,slitLTB:.89,match:.95,capture:.8,
 fodo:.82,petra:2.3,ramp:2.15,extract:2.32,septum:.66,transfer:.9,bump:.78,inject:.72,damp:.65,buckets:2.68,topUp:.45,dba:2.48,ddba:.56,vmxm:2.36,normal:3.1,srf:2.05,energy:2.38};
const hold=new Set(['gun','satellites','slitLTB','capture','ramp','extract','inject','damp','topUp','energy','slit','calibrate','spectrum','resolution']);
export function diamondState(stage,local){
 const c=chapter[stage];
 if(!c)return {stage:'overview',system:'overview',f:0,focus:[-13.8,0,12.8],direction:unit([-.12,1,.71]),distance:258};
 const {system,duration}=c,delay=lead[stage]||0;
 const f=clamp((local-delay)/(duration-delay-(hold.has(stage)?.84:0)));
 let s;
 if(system==='injector')s=injectorState(stage,f);
 else if(system==='rings')s=ringState(stage,f);
 else{
  const light=system==='optics',v=light?lightState(stage,f):rixsState(stage,f);
  s={...v,focus:(light?lightWorld:experimentWorld)(v.focus),direction:lightDir(light?v.direction:yaw(exitYaw,v.direction))};
 }
 return {...s,f,system,stage,local};
}
export function diamondCamera(stage,local,aspect=1.5,current){
 const s=current||diamondState(stage,local),target=s.focus;
 const distance=s.distance*Math.max(1,(stage==='overview'?1.275:1.29)/Math.max(.5,aspect));
 return {stage,local,target,distance,position:add(target,mul(unit(s.direction),distance))};
}
