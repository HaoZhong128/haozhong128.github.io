import {add,sub,mul,unit,chapter,clamp} from './cls-time.js';
import {SR,portS} from './cls-track.js';
import {injectorState} from './cls-injector.js';
import {ringState} from './cls-rings.js';
import {lightState,sample} from './cls-light.js';
import {ctState} from './cls-ct.js';
export {portS};
const origin=SR.at(portS),t=SR.dir(portS);
export const portAngle=Math.atan2(t[0],t[2]);
export const lightDir=([x,y,z])=>[t[2]*x+t[0]*z,y,-t[0]*x+t[2]*z];
export const lightWorld=p=>add(origin,lightDir(p));
export const experimentWorld=p=>lightWorld(add(sample,p));
export function orbitLocal(z){
 const [x,y,w]=sub(SR.at(portS+z),origin);
 return [t[2]*x-t[0]*w,y,t[0]*x+t[2]*w];
}
const lead={gun:2.48,spb:.62,fbu:.55,acc1:.72,sled:2.1,linac:.92,diagnose:1.65,ecs:.85,rotate:.86,rise:1.7,capture:1.3,
 lattice:.74,doris:2.12,rampBR:2.18,bump:2.56,extract:.88,halo:1.2,scrape:.85,bts:1.14,clock:2.28,kickers:2.15,inject:.79,damp:.95,current:1.95,gradient:2.18,rf:2.2,tune:2.12,feedback:.91};
const hold=new Set(['gun','diagnose','capture','rampBR','bump','extract','clock','damp','current','feedback','laue','calibrate','sinogram','reconstruct','stack']);
export function clsState(stage,local){
 const c=chapter[stage];
 if(!c)return {stage:'overview',system:'overview',f:0,focus:[3,0,-3],direction:unit([-.12,1,.66]),distance:109};
 const {system,duration}=c,delay=lead[stage]||0;
 const f=clamp((local-delay)/(duration-delay-(hold.has(stage)?.84:0)));
 let s;
 if(system==='injector')s=injectorState(stage,f);
 else if(system==='rings')s=ringState(stage,f);
 else{
  const light=system==='optics',v=light?lightState(stage,f):ctState(stage,f);
  s={...v,focus:(light?lightWorld:experimentWorld)(v.focus),direction:lightDir(v.direction)};
 }
 return {...s,f,system,stage,local};
}
export function clsCamera(stage,local,aspect=1.5,current){
 const s=current||clsState(stage,local),target=s.focus;
 const distance=s.distance*Math.max(1,(stage==='overview'?1.54:1.34)/Math.max(.5,aspect));
 return {stage,local,target,distance,position:add(target,mul(unit(s.direction),distance))};
}
