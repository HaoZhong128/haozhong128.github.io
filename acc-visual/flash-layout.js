import {chapter,add,sub,mul,yaw,unit,clamp} from './flash-time.js';
import {injectorState} from './flash-injector.js';
import {branchState,arcDir,arcWorld,arcAngle} from './flash-branch.js';
import {seedState} from './flash-seed.js';
import {forwardState} from './flash-forward.js';
import {saseState,exit} from './flash-sase.js';
import {fl20State,fl20End,fl20Angle} from './flash-fl20.js';
import {remiState,remiEntry} from './flash-remi.js';
export const photonWorld=p=>arcWorld(add(exit,p));
export const remiAngle=arcAngle+fl20Angle-Math.PI/2;
export const remiDir=p=>yaw(remiAngle,p);
export const gasTarget=sub(photonWorld(fl20End),remiDir(remiEntry));
export const remiWorld=p=>add(gasTarget,remiDir(p));
const states={injector:injectorState,branch:branchState,seed:seedState,forward:forwardState,sase:saseState,optics:fl20State,experiment:remiState};
const points={forward:arcWorld,sase:arcWorld,optics:photonWorld,experiment:remiWorld};
const directions={forward:arcDir,sase:arcDir,optics:arcDir,experiment:remiDir};
export function flashState(stage,local){
 const c=chapter[stage];
 if(!c)return {stage:'overview',system:'overview',f:0,focus:[165,0,11],direction:unit([.19,1,.55]),distance:355};
 const delay=stage==='burst'?2.6:0,hold=stage==='background'?1.4:0;
 const f=clamp((local-delay)/(c.duration-delay-hold));
 return {...states[c.system](stage,f),stage,local,system:c.system,f};
}
export function flashCamera(stage,local,aspect=1.5,current){
 const s=current||flashState(stage,local),map=points[s.system],rotate=directions[s.system];
 const direction=rotate?rotate(s.direction):s.direction,target=map?map(s.focus):s.focus;
 const distance=stage==='overview'?Math.max(282,466/Math.max(.5,aspect)+26):s.distance*Math.max(1,1.31/Math.max(.5,aspect));
 return {stage,local,target,distance,position:add(target,mul(unit(direction),distance))};
}
