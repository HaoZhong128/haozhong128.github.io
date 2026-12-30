import {add,sub,mul,mix,unit,fraction,clamp,smooth,chapter} from './alba-time.js';
import {PLAYBACK_BASE_RATE} from './state.js';
import {BO,SR,ringState} from './alba-rings.js';
import {makeInjector,injectorState} from './alba-source.js';
import {sample,exitDirection,opticsState} from './alba-light.js';
import {diffractionState} from './alba-diffraction.js';
export const source=makeInjector(BO.at(63.2));
const port=SR.at(33.6),tangent=SR.dir(33.6);
export const portAngle=Math.atan2(tangent[0],tangent[2]);
export const lightDir=([x,y,z])=>[tangent[2]*x+tangent[0]*z,y,-tangent[0]*x+tangent[2]*z];
export const lightWorld=local=>add(port,lightDir(local));
// Right-handed transverse frame, y axis as close as possible to vertical.
const right=unit([exitDirection[2],0,-exitDirection[0]]);
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const up=cross(exitDirection,right);
export const experimentBasis=[right,up,exitDirection];
export const experimentLocal=([x,y,z])=>add(mul(right,x),add(mul(up,y),mul(exitDirection,z)));
export const experimentWorld=local=>lightWorld(add(sample,experimentLocal(local)));
const fromAngles=(az,el)=>[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)];
export function albaState(stage,local){
 const step=chapter[stage];if(!step)return {system:'overview',stage:'overview',focus:[4,0,-1.7],direction:unit([.04,1,.48]),distance:143,f:0};
 const {system,duration}=step;
 // Hold completed readouts long enough to see them before the chapter switches.
 const hold=['bunch','linac','power','boRamp','topup','rf','focus','refine'].includes(stage)?.047:0;
 // Leave the electron just upstream until the camera arrives from S08.
 const lead=stage==='wiggler'?2.55:0;
 const f=clamp((local-lead)/(duration*(1-hold)-lead));
 let s;
 if(system==='linac'){
  s=injectorState(source,stage,f);const d=source.dir(s.s),az=-Math.atan2(d[2],d[0]);
  s.direction=fromAngles(az+(stage==='power'?.16:.085),({power:.89,gun:.39,prebunch:.66,bunch:.72,linac:.67,ltb:1.04,dispersion:1.19,septum:1.22})[stage]);
 }else if(system==='rings'){
  s=ringState(stage,f);s.direction=fromAngles(s.azimuth,s.elevation);
 }else if(system==='optics'){
  s=opticsState(stage,f);s.focus=lightWorld(s.focus);
  const el=({wiggler:1.17,fan:1.28,aperture:.62,mirror:.32,monochromator:.21,focus:.59})[stage];
  const turn=stage==='focus'?smooth((f-.62)/.38):0;
  s.direction=lightDir(fromAngles(-1.78-turn*2.35,el-.19*turn));
 }else{
  s=diffractionState(stage,f);s.focus=experimentWorld(s.focus);
  const side=[1,.28,-.38],panel=[.28,.14,-1],a=({anvil:side,powder:[1,.34,-.72],pixels:panel,integration:panel,compression:mix(side,panel,smooth((f-.27)/.32)),refine:[.16,.14,-1]})[stage];
  s.direction=lightDir(experimentLocal(unit(a)));
 }
 s.system=system;return s;
}
export function albaCamera(stage,local,aspect=1.5,current){
 const s=current||albaState(stage,local),target=s.focus;
 const k=Math.max(1,(s.distance>100?1.18:1.36)/Math.max(.5,aspect)),distance=s.distance*k;
 return {stage,local,target,distance,position:add(target,mul(s.direction,distance))};
}
export function moveAlbaCamera(camera,target,next,dt){
 const previous=camera.userData.albaView;
 const dtSafe=clamp(dt,.001,.11);
 const separation=Math.hypot(...sub(target.toArray(),next.target));
 if(previous&&previous.stage!==next.stage){
  const before=camera.position.distanceTo(target);
  camera.userData.albaFlight=separation>Math.max(6,1.6*before,1.6*next.distance)?
   {start:target.toArray(),direction:unit(sub(camera.position.toArray(),target.toArray())),before,separation,elapsed:0}:null;
 }
 const trip=camera.userData.albaFlight;
 if(trip){
  // When moving between distant close-ups, lift over the actual ring instead
  // of flying under its hardware. The destination may itself be moving.
  const rate=previous.stage===next.stage?clamp((next.local-previous.local)/(dtSafe*PLAYBACK_BASE_RATE),1,2):1;
  trip.elapsed+=dtSafe*rate;
  const u=clamp(trip.elapsed/1.26),swing=smooth((u-.14)/.72),lift=Math.sin(Math.PI*u)**2;
  const end=unit(sub(next.position,next.target)),direction=unit(mix(mix(trip.direction,end,swing),[.04,1,.28],lift*.91));
  const d=trip.before+(next.distance-trip.before)*swing+trip.separation*1.14*lift;
  target.fromArray(mix(trip.start,next.target,swing));camera.position.fromArray(add(target.toArray(),mul(direction,d)));
  camera.userData.albaView=next;if(u===1)camera.userData.albaFlight=null;return;
 }
 if(previous?.stage===next.stage&&Math.abs(previous.local-next.local)<.6){
  const shift=sub(next.target,previous.target);
  camera.position.fromArray(add(camera.position.toArray(),shift));target.fromArray(add(target.toArray(),shift));
 }
 camera.userData.albaView=next;
 const w=1-Math.exp(-Math.max(.001,Math.min(.11,dt))*5.9);
 const offset=sub(camera.position.toArray(),target.toArray()),dest=sub(next.position,next.target);
 const dist=Math.hypot(...offset),end=Math.hypot(...dest);
 const dir=unit(mix(unit(offset),unit(dest),w));
 target.fromArray(mix(target.toArray(),next.target,w));
 // Stay outside the assembly as the camera crosses between opposite sides.
 camera.position.fromArray(add(target.toArray(),mul(dir,dist+(end-dist)*w)));
}
