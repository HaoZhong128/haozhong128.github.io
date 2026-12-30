import {TAU,C,MACHINE,PION_MASS,pionEvent,trackPoint,trackRadius,clamp,invariantMass} from './vepp2000-physics.js';
// Detector dimensions, calibration constants and synthetic electronics. The
// hexagonal wire placement is an illustrative packing, not a survey of the DC.
export const CMD3={fieldT:1.3,dcInner:.02,dcOuter:.30,dcHalfZ:.40,cellSide:.009,
 driftMPerNS:.00005,t0NS:10,tdcBinNS:.1,electronicsNS:20,
 lxeRadius:.44,tofRadius:.53,csiRadius:.62,adcPedestal:100,adcGeVPerCount:.00025};
const wires=[];
for(let q=-25;q<=25;q++)for(let r=-25;r<=25;r++){
 const x=Math.sqrt(3)*CMD3.cellSide*(q+r/2),y=1.5*CMD3.cellSide*r,d=Math.hypot(x,y);
 if(d>CMD3.dcInner&&d<CMD3.dcOuter)wires.push({x,y,radius:d});
}
export const WIRES=wires.sort((a,b)=>a.radius-b.radius||Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x)).slice(0,1218).map((w,id)=>({...w,id}));
const distance2=(a,w)=>(a[0]-w.x)**2+(a[1]-w.y)**2;
const quantize=(n,step)=>Math.round(n/step)*step;
const flightNS=(tr,s)=>s*Math.hypot(...tr.momentum)/Math.hypot(...tr.momentum.slice(0,2))/(tr.pGeV/tr.energyGeV*C)*1e9;
function closestS(tr,w,lo,hi){for(let i=0;i<36;i++){const a=(2*lo+hi)/3,b=(lo+2*hi)/3;if(distance2(trackPoint(tr,a),w)<distance2(trackPoint(tr,b),w))hi=b;else lo=a;}return (lo+hi)/2;}
function radialS(track,radius){return 2*trackRadius(track)*Math.asin(Math.min(1,radius/(2*trackRadius(track))));}
function detectorChannel(kind,p){
 const phi=((Math.atan2(p[1],p[0])/TAU)%1+1)%1;
 if(kind==='lxe')return Math.floor(phi*33)*8+clamp(Math.floor((p[2]+.4)/.8*8),0,7);
 if(kind==='csi')return Math.floor(phi*96)*12+clamp(Math.floor((p[2]+.4)/.8*12),0,11);
 return Math.floor(phi*168);
}
export function channelPosition(kind,id){
 const az=kind==='lxe'?33:kind==='csi'?96:168,nz=kind==='lxe'?8:kind==='csi'?12:1;
 const phi=(Math.floor(id/nz)+.5)/az*TAU,z=kind==='tof'?0:((id%nz+.5)/nz-.5)*.8,r=CMD3[kind+'Radius'];
 return [r*Math.cos(phi),r*Math.sin(phi),z];
}
export function createDetectorEvent(){
 const event=pionEvent(),hits=[],calorimeter=[],records=[];
 for(const tr of event.tracks){
  const candidate=new Map();
  for(let s=.023;s<=.291;s+=.0015){
   const p=trackPoint(tr,s);let best=null,bestD=Infinity;
   for(const w of WIRES){const d=distance2(p,w);if(d<bestD){bestD=d;best=w;}}
   if(best&&!candidate.has(best.id))candidate.set(best.id,{wire:best,s});
  }
  for(const {wire:w,s:approx}of candidate.values()){
   const s=closestS(tr,w,Math.max(.01,approx-.02),Math.min(.30,approx+.02)),point=trackPoint(tr,s),driftM=Math.sqrt(distance2(point,w));
   if(driftM>.0105)continue;
   const ionNS=flightNS(tr,s),driftNS=driftM/CMD3.driftMPerNS,readyNS=ionNS+driftNS+CMD3.electronicsNS;
   const tdcNS=quantize(CMD3.t0NS+ionNS+driftNS+.8*Math.sin(w.id*1.71),CMD3.tdcBinNS);
   const z=point[2],adcA=Math.round(1000*(1+z/CMD3.dcHalfZ)),adcB=Math.round(1000*(1-z/CMD3.dcHalfZ));
   hits.push({trackId:tr.id,wireId:w.id,sM:s,truePoint:point,flightNS:ionNS,driftM,driftNS,readoutNS:readyNS});
   records.push({kind:'dc',wireId:w.id,tdcNS,adcA,adcB,readyNS});
  }
  for(const [kind,radius,energyMeV]of [['lxe',CMD3.lxeRadius,51+tr.id*2],['tof',CMD3.tofRadius,2],['csi',CMD3.csiRadius,88-tr.id*2]]){
   const s=radialS(tr,radius),point=trackPoint(tr,s),ionNS=flightNS(tr,s),delay=kind==='lxe'?220:kind==='csi'?90:12;
   const channelId=detectorChannel(kind,point),readyNS=ionNS+delay;
   calorimeter.push({kind,trackId:tr.id,channelId,truePoint:point,sM:s,flightNS:ionNS,readoutNS:readyNS,energyMeV});
   records.push({kind,channelId,adc:CMD3.adcPedestal+Math.round(energyMeV/1000/CMD3.adcGeVPerCount),
    timeNS:quantize(ionNS,.1),readyNS});
  }
 }
 return {...event,hits:hits.sort((a,b)=>a.sM-b.sM),calorimeter,records:records.sort((a,b)=>a.readyNS-b.readyNS)};
}
export function driftElectron(hit,f){const w=WIRES[hit.wireId],u=clamp(f);return [hit.truePoint[0]+(w.x-hit.truePoint[0])*u,hit.truePoint[1]+(w.y-hit.truePoint[1])*u,hit.truePoint[2]];}
export function acquisitionState(timeNS,event){
 const t=Math.max(0,timeNS);
 return {timeNS:t,records:event.records.filter(r=>r.readyNS<=t).map(r=>({...r})),
  ionized:event.hits.filter(h=>h.flightNS<=t),avalanches:event.hits.filter(h=>h.flightNS+h.driftNS<=t),
  deposits:event.calorimeter.filter(h=>h.flightNS<=t)};
}
export function decodeDrift(record){
 const w=WIRES[record.wireId];if(!w||record.adcA+record.adcB<=0)return null;
 // First-order flight correction uses wire radius and c, not a truth hit.
 const driftM=Math.max(0,(record.tdcNS-CMD3.t0NS-w.radius/C*1e9)*CMD3.driftMPerNS);
 return {...w,driftM,z:CMD3.dcHalfZ*(record.adcA-record.adcB)/(record.adcA+record.adcB)};
}
function circleLoss(points,cx,cy){const r=Math.hypot(cx,cy);return points.reduce((s,p)=>s+(Math.abs(Math.hypot(p.x-cx,p.y-cy)-r)-p.driftM)**2,0);}
export function fitDriftTrack(records){
 const points=records.map(decodeDrift).filter(Boolean);if(points.length<8)return null;
 const mean=points.reduce((a,p)=>[a[0]+p.x,a[1]+p.y],[0,0]),phi=Math.atan2(mean[1],mean[0]);
 let best={loss:Infinity,cx:0,cy:0};
 // Both curvature signs and drift-circle ambiguities are fitted. No truth
 // momentum, charge, track assignment or left/right bit enters this function.
 for(const sign of [-1,1])for(let r=.22;r<7;r*=1.045)for(let a=phi-.18;a<=phi+.18;a+=.008){
  const cx=sign*r*Math.sin(a),cy=-sign*r*Math.cos(a),loss=circleLoss(points,cx,cy);
  if(loss<best.loss)best={cx,cy,loss};
 }
 let {cx,cy}=best;
 for(let iteration=0;iteration<40;iteration++){
  const radius=Math.hypot(cx,cy);let xx=1e-15,xy=0,yy=1e-15,bx=0,by=0;
  for(const p of points){
   const d=Math.hypot(p.x-cx,p.y-cy),sign=Math.sign(d-radius)||1,res=Math.abs(d-radius)-p.driftM;
   const jx=sign*((cx-p.x)/d-cx/radius),jy=sign*((cy-p.y)/d-cy/radius);
   xx+=jx*jx;xy+=jx*jy;yy+=jy*jy;bx+=jx*res;by+=jy*res;
  }
  const det=xx*yy-xy*xy;if(Math.abs(det)<1e-22)break;
  let dx=-(yy*bx-xy*by)/det,dy=-(-xy*bx+xx*by)/det;
  const maxStep=radius*.2,scale=Math.min(1,maxStep/(Math.hypot(dx,dy)||1));dx*=scale;dy*=scale;
  let accepted=false;
  for(let a=1;a>.001;a*=.5){const nx=cx+a*dx,ny=cy+a*dy,l=circleLoss(points,nx,ny);if(l<best.loss){cx=nx;cy=ny;best={cx,cy,loss:l};accepted=true;break;}}
  if(!accepted||Math.hypot(dx,dy)<1e-9)break;
 }
 const radius=Math.hypot(cx,cy),charge=Math.sign(cx*mean[1]-cy*mean[0])||1,initial=[-charge*cy/radius,charge*cx/radius];
 const coordinates=points.map(p=>{
  const d=Math.hypot(p.x-cx,p.y-cy),x=cx+(p.x-cx)*radius/d,y=cy+(p.y-cy)*radius/d;
  const a=Math.atan2((-cx)*(y-cy)-(-cy)*(x-cx),(-cx)*(x-cx)+(-cy)*(y-cy));
  return {x,y,z:p.z,s:Math.abs(a)*radius,wireId:p.id};
 }).sort((a,b)=>a.s-b.s);
 const n=coordinates.length,sx=coordinates.reduce((s,p)=>s+p.s,0),sy=coordinates.reduce((s,p)=>s+p.z,0);
 const sxx=coordinates.reduce((s,p)=>s+p.s*p.s,0),sxy=coordinates.reduce((s,p)=>s+p.s*p.z,0);
 const slope=(n*sxy-sx*sy)/(n*sxx-sx*sx),z0=(sy-slope*sx)/n;
 const pTGeV=.299792458*CMD3.fieldT*radius,pZGeV=pTGeV*slope,momentum=[pTGeV*initial[0],pTGeV*initial[1],pZGeV];
 return {charge,radius,center:[cx,cy],pTGeV,pZGeV,momentum,
  energyGeV:Math.sqrt(pTGeV*pTGeV+pZGeV*pZGeV+PION_MASS*PION_MASS),
  massGeV:PION_MASS,residualM:Math.sqrt(best.loss/n),z0,coordinates};
}
export function reconstructEvent(records){
 const dc=records.filter(r=>r.kind==='dc'&&WIRES[r.wireId]);
 if(dc.length<16)return {ready:false,tracks:[],clusters:[]};
 let xx=0,xy=0,yy=0;for(const r of dc){const w=WIRES[r.wireId];xx+=w.x*w.x;xy+=w.x*w.y;yy+=w.y*w.y;}
 const phi=.5*Math.atan2(2*xy,xx-yy),axis=[Math.cos(phi),Math.sin(phi)];
 const groups=[[],[]];for(const r of dc){const w=WIRES[r.wireId];groups[w.x*axis[0]+w.y*axis[1]>=0?0:1].push(r);}
 const tracks=groups.map(fitDriftTrack);if(tracks.some(t=>!t))return {ready:false,tracks:[],clusters:[]};
 const clusters=[{energyGeV:0,channels:[]},{energyGeV:0,channels:[]}];
 for(const r of records.filter(r=>['lxe','csi'].includes(r.kind))){
  const p=channelPosition(r.kind,r.channelId),i=p[0]*axis[0]+p[1]*axis[1]>=0?0:1;
  clusters[i].energyGeV+=(r.adc-CMD3.adcPedestal)*CMD3.adcGeVPerCount;clusters[i].channels.push({...r,position:p});
 }
 return {ready:true,tracks,clusters,massGeV:invariantMass(tracks),vertexZ:tracks.reduce((s,t)=>s+t.z0,0)/2};
}
export const SND={layers:3,polar:20,azimuth:28,cosMax:.9,radii:[.28,.38,.48],gainGeV:.0005,pedestal:50};
export function sndDirection(polar,azimuth){
 const z=SND.cosMax*(1-2*(polar+.5)/SND.polar),a=(azimuth+.5)/SND.azimuth*TAU,r=Math.sqrt(1-z*z);
 return [r*Math.cos(a),r*Math.sin(a),z];
}
export function sndEvent(){
 return {synthetic:true,photons:[{polar:8,azimuth:3},{polar:11,azimuth:17}].map((p,id)=>({...p,id,direction:sndDirection(p.polar,p.azimuth),energyGeV:.5}))};
}
export function sndState(progress,event=sndEvent()){
 const f=clamp(progress),records=[];
 for(const p of event.photons)for(let layer=0;layer<3;layer++){
  if(f<.36+layer*.18)continue;
  const e=p.energyGeV*[.2,.45,.35][layer],channelId=layer*560+p.polar*28+p.azimuth;
  records.push({channelId,adc:SND.pedestal+Math.round(e/SND.gainGeV),layer});
 }
 const clusters=[];
 for(const r of records){
  const local=r.channelId%560,polar=Math.floor(local/28),azimuth=local%28,key=polar+':'+azimuth;
  let c=clusters.find(c=>c.key===key);if(!c){c={key,energyGeV:0,direction:sndDirection(polar,azimuth),channels:[]};clusters.push(c);}
  c.energyGeV+=(r.adc-SND.pedestal)*SND.gainGeV;c.channels.push(r.channelId);
 }
 const tracks=clusters.map(c=>({energyGeV:c.energyGeV,momentum:c.direction.map(v=>v*c.energyGeV)}));
 return {records,clusters,massGeV:clusters.length===2?invariantMass(tracks):null};
}

