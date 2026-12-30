import * as L from './cryring-layout.js';
import {smooth} from './cryring-physics.js';
const full=[0,45,50],source=[1.6,2.1,3.3],injector=[-.6,3.5,2.6],rfq=[.62,1.57,2.32];
const cathode=[.52,.95,1.57],wide=[.65,4.8,8.1],drift=[.19,1.69,2.81],atom=[.21,1.25,2.43];
const split=[-.73,3.81,1.24],crystal=[1.98,1.54,-.26],pmt=[1.54,.85,-.63],daq=[3.09,3.11,1.65];
const center=[0,0,0],start=L.COOLER.center;
const zoom=(a,b,u)=>{
 const h=Math.hypot(...a),k=Math.hypot(...b),d=L.norm(L.lerp(L.norm(a),L.norm(b),u));
 return L.mul(d,h*(k/h)**u);
};
export function viewFor(s,aspect=1.5){
 const {stage,local,progress:f}=s;
 const q=(a,b)=>smooth((f-a)/(b-a)),along=(a,b,u)=>L.lerp(a,b,u);
 let target=s.focus,offset=full;
 switch(stage){
  case 'overview':target=[-8,0,-1];offset=[0,46,56];break;
  case 'source':offset=source;break;
  case 'extraction':offset=zoom(zoom(source,injector,q(0,.23)),rfq,q(.8,1));break;
  case 'rfq':offset=rfq;break;
  case 'injection':{
   const open=q(.283,.42);target=along(target,center,(16**open-1)/15);
   offset=zoom(zoom(rfq,injector,q(0,.17)),full,open);break;
  }
  case 'gun':{
   const u=q(0,.48);
   // Approach the gun from the circulating beam before the local shot.
   offset=zoom(full,cathode,u);target=along(center,target,1-(34**(1-u)-1)/33);break;
  }
  case 'expansion':offset=zoom(cathode,wide,q(.49,1));target=along(target,start,q(.49,1));break;
  case 'merge':offset=wide;break;
  case 'cooling':offset=zoom(wide,drift,q(0,.42));break;
  case 'detune':offset=drift;break;
  case 'recombination':offset=zoom(drift,atom,q(0,.27));break;
  case 'separation':offset=zoom(zoom(atom,split,q(0,.5)),crystal,q(.72,1));break;
  case 'scintillation':offset=zoom(crystal,pmt,q(0,1));break;
  case 'photomultiplier':offset=zoom(pmt,daq,q(.69,1));break;
  case 'records':{
   const u=q(0,.32);target=along(target,L.DETECTOR.cathode,u);
   offset=zoom(daq,[5.3,4.2,-1.5],u);break;
  }
  case 'spectrum':{
   // Reuse the same exposure and trace the target-length correction
   // back along the product beam towards the interaction region.
   const u=q(0,.36),y=zoom([5.3,4.2,-1.5],wide,q(0,.23));
   target=along(L.DETECTOR.cathode,start,u);
   offset=zoom(y,drift,q(.23,.52));break;
  }
 }
 const widen=Math.max(1,(stage==='overview'?1.65:1.3)/Math.max(.5,aspect));
 return {stage,local,target,position:L.add(target,L.mul(offset,widen))};
}
// Keep the central sightline clear in the close-up views. This affects
// only the current frame and restores any opacity inherited from a group.
export function sightline(kit){
 const T=kit.THREE,parts=[],restore=[],ray=new T.Raycaster();
 kit.equipment.updateWorldMatrix(true,true);
 kit.equipment.traverse(m=>{if(m.isMesh&&!m.material.transparent)parts.push([m,new T.Box3().setFromObject(m)]);});
 function reset(){
  for(const [m,alpha,transparent,depth]of restore)Object.assign(m,{opacity:alpha,transparent,depthWrite:depth});
  restore.length=0;
 }
 function cut(s,aspect){
  const {target,position}=viewFor(s,aspect);
  const eye=new T.Vector3(...position),dir=new T.Vector3(...target).sub(eye);
  if(dir.length()>13)return;
  ray.near=.000001;ray.far=dir.length()-.0001;ray.set(eye,dir.normalize());
  const list=[];
  for(const [m,b]of parts){
   if(m.visible&&!m.material.transparent&&b.distanceToPoint(eye)<ray.far&&ray.ray.intersectsBox(b))list.push(m);
  }
  for(const h of ray.intersectObjects(list,false)){
   const m=h.object.material;
   if(m.transparent)continue;
   restore.push([m,m.opacity,m.transparent,m.depthWrite]);
   Object.assign(m,{transparent:true,opacity:.18,depthWrite:false});
  }
 }
 return {cut,reset};
}
