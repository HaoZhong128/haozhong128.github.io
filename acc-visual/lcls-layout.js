import {clamp,ease,unit,add,mul,sub,mix,lerp} from './lcls-time.js';
import {chapter} from './lcls-clock.js';
import {cuState,cuEnd} from './lcls-cu.js';
import {hxr,sxr,photonLine,localToWorld,vectorToWorld} from './lcls-orbit.js';
import {lineState} from './lcls-radiator.js';
import {dumpState} from './lcls-dump.js';
import {cxiState,cxiEnd} from './lcls-cxi.js';
import {tmoState} from './lcls-tmo.js';
function axis(path){
 const p=photonLine(path);
 return {at:q=>localToWorld(path,p.origin,q),dir:q=>vectorToWorld(path,p.origin,q),...p.frame(0)};
}
export const photonAxes={cxi:axis(hxr),tmo:axis(sxr)};
const last=photonAxes.cxi.at(cxiEnd.focus),previous=photonAxes.cxi.dir(cxiEnd.direction);
const switchView=(_,f)=>{
 const d=ease(f,.18,.82),u=ease(f,0,.5),v=ease(f,.5,1);
 const direction=unit(mix(mix(previous,[.09,1,.79],u),cuEnd.direction,v));
 const distance=Math.exp(lerp(Math.log(cxiEnd.distance),Math.log(cuEnd.distance),d))+1050*Math.sin(Math.PI*ease(f))**2;
 return {focus:mix(last,cuEnd.focus,d),direction,distance,u:d};
};
const bySystem={cu:cuState,ht:lineState,hu:lineState,hd:dumpState,cxi:cxiState,switch:switchView,st:lineState,su:lineState,sd:dumpState,tmo:tmoState};
export function lclsState(stage,local=0){
 const c=chapter[stage];
 if(!c)return {stage:'overview',system:'overview',focus:[1230,36,12],direction:unit([.505,1,.87]),distance:2190,f:0,local:0};
 const start=stage==='cu-uv'?2.7:0,hold=stage==='tmoRecover'?1.75:0;
 const f=clamp((local-start)/(c.duration-start-hold));
 return {...bySystem[c.system](stage,f),system:c.system,stage,local,f};
}
export function lclsCamera(stage,local,aspect=1.5,current){
 const s=current||lclsState(stage,local),axis=photonAxes[s.system],overview=s.system==='overview';
 const dir=axis?axis.dir(s.direction):s.direction;
 const target=axis?axis.at(s.focus):s.focus;
 const distance=overview?Math.min(3420,Math.max(1780,3250/Math.max(.6,aspect))):s.distance*Math.max(1,1.285/Math.max(.6,aspect));
 return {stage,local,position:add(target,mul(dir,distance)),distance,target};
}
