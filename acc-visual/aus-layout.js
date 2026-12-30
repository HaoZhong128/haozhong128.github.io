import {add,sub,mul,clamp,chapter,unit} from './aus-time.js';
import {injectorState} from './aus-injector.js';
import {SR,ringState} from './aus-rings.js';
import {lightState,sample,exitFrame} from './aus-light.js';
import {maiaState} from './aus-maia.js';
export const portS=4*SR.C/14;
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
const arrivals={gun:2.25,subharmonic:.62,bunchers:.69,linac:1.1,triplet:1.01,analyser:.78,ltb:.95,capture:.82,combined:1.4,boRF:2.65,ramp:2.1,flatTop:2.16,bump:2.65,extract:1.06,bts:1.05,match:.81,srBump:2.1,inject:2.12,damp:1.12,topUp:2.09,achromat:2.08,rf:2.65,ivu:2.65,phasing:.88,front:.87,hfm:.62,mono:.86,ssa:.45,sample:.55,event:.6,raster:2.1};
export function ausState(stage,local){
 const c=chapter[stage];if(!c)return {stage:'overview',system:'overview',focus:[0,0,9],direction:unit([.07,1,.82]),distance:117,f:0};
 const {duration,system}=c,lead=arrivals[stage]||0;
 const hold=['capture','ramp','flatTop','bump','extract','srBump','inject','damp','topUp','rf','phasing','readBPM','ssa','kb','fluorescence','spectrum','raster','map'].includes(stage)?1:0;
 const f=clamp((local-lead)/(duration-lead-hold));
 let s;
 if(system==='injector')s=injectorState(stage,f);
 if(system==='rings')s=ringState(stage,f);
 if(system==='optics'||system==='experiment'){
  const isLight=system==='optics',localState=isLight?lightState(stage,f):maiaState(stage,f);
  s={...localState,focus:(isLight?lightWorld:experimentWorld)(localState.focus),direction:lightDir(isLight?localState.direction:sampleDir(localState.direction))};
 }
 return {...s,stage,system,f,local};
}
export function ausCamera(stage,local,aspect=1.5,current){
 const s=current||ausState(stage,local),target=s.focus;
 const k=Math.max(1,(s.distance>50?1.42:1.34)/Math.max(.5,aspect)),distance=s.distance*k;
 return {stage,local,target,distance,position:add(target,mul(unit(s.direction),distance))};
}
