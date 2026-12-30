import {chapter,add,sub,mul,unit,clamp,ease} from './hls-time.js';
import {linacState} from './hls-linac.js';
import {transferState,ringWorld} from './hls-transfer.js';
import {injectionState} from './hls-injection.js';
import {ringState} from './hls-ring.js';
import {lightState} from './hls-light.js';
import {ring,half} from './hls-orbit.js';
import {vuvState,vuvPath} from './hls-vuv.js';
import {tofState,tofEntry} from './hls-tof.js';
export const source=ringWorld(ring.at(half));
export const experimentDir=([x,y,z])=>[-z,y,x];
export const photonWorld=p=>add(source,experimentDir(p));
export const target=sub(photonWorld(vuvPath.at(vuvPath.C)),experimentDir(tofEntry.focus));
export const experimentWorld=p=>add(target,experimentDir(p));
const states={linac:linacState,transfer:transferState,injection:injectionState,ring:ringState,light:lightState,optics:vuvState,experiment:tofState};
const points={ring:ringWorld,injection:ringWorld,light:ringWorld,optics:photonWorld,experiment:experimentWorld};
const directions={optics:experimentDir,experiment:experimentDir};
export function hlsState(stage,local){
 const c=chapter[stage];
 if(!c)return {stage:'overview',system:'overview',f:0,focus:[66,1,21],direction:unit([-.38,1,.83]),distance:140};
 const delay=stage==='hotCathode'?2.6:0,hold=stage==='tofPIE'?1.4:0;
 const f=clamp((local-delay)/(c.duration-delay-hold));
 return {...states[c.system](stage,f),stage,local,system:c.system,f};
}
export function hlsCamera(stage,local,aspect=1.5,current){
 const s=current||hlsState(stage,local),map=points[s.system],rotate=directions[s.system];
 const direction=rotate?rotate(s.direction):s.direction,focus=map?map(s.focus):s.focus;
 // Leave the readout clear of the upper-left arc while all 45 slots rotate.
 const margin=s.system==='injection'||s.system==='ring'?ease(s.distance,25,39):0;
 const target=add(focus,mul([-3.43,0,.49],margin));
 const distance=stage==='overview'?Math.max(119,219/Math.max(.5,aspect)+8):s.distance*Math.max(1,1.31/Math.max(.5,aspect));
 return {stage,local,target,distance,position:add(target,mul(unit(direction),distance))};
}
