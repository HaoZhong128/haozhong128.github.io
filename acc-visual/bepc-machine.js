import {sourceSnapshot,fitTrack,fittedTrackPoint,MUON_MASS_GEV,TAU} from './bepc-physics.js';
import {ringPoint,ringTangent,rfLocations,aperture,injectionAxis,flightPoint,idAt,sourcePoint,RING_PLAN_LENGTH as L} from './bepc-layout.js';
const {sqrt,sin,cos,hypot,PI}=Math;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const lerp=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
export const frac=x=>x-Math.floor(x),unit=v=>v.map(x=>x/(hypot(...v)||1));
export const ease=(t,a=0,b=1)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
export function interp(keys,x,smooth=false){
 let j=1;while(j<keys.length-1&&keys[j][0]<x)j++;
 const [a,u]=keys[j-1],[b,v]=keys[j];
 return lerp(u,v,smooth?ease(x,a,b):clamp((x-a)/(b-a)));
}
export const U=Object.freeze({GeV:2.35,circumference:237.53,MHz:499.8,linacMHz:2856,h:396,N:120,
 betaY:.0135,totalMV:3.3,beamA:.900,designSRkW:250,peak:1.124,half:.011,pulse:450,bump:.085,separation:.075});
export const periodNs=1e3/U.MHz,turnNs=periodNs*U.h,filled=Array.from({length:U.N},(_,i)=>i*3);
export const lossKeV=U.designSRkW/U.beamA;
export const rfPhase=Math.PI-Math.asin(lossKeV/(U.totalMV*1e3));
export const gunBeta=E=>sqrt(1-(.51099895/(E+.51099895))**2);
export const earlyKick=t=>.15+.0123*sin(TAU*t*U.linacMHz/1000);
export const arrive=(t,x)=>t+clamp((312.49-x)/.345)*.345/.299792458*(1/gunBeta(earlyKick(t))-1/gunBeta(.15));
export const sourceArc=(time,mode)=>{
 const s=sourceSnapshot(time,mode),q=s.mode==='electron'?-1:1;
 const v=s.positronsVisible?s.positronX:s.photonsVisible?s.photonX:s.electronX,point=sourcePoint(v);
 return {...s,q,v,point};
};
export function sourceEnergy(s){
 const z=s.point[2];if(s.photonsVisible&&!s.positronsVisible)return null;
 if(s.positronsVisible)return interp([[112,U.GeV*1000],[255.7,90],[263.72,4],[263.96,2]],z);
 return interp([[112,U.GeV*1000],[264.04,240],[310,4],[312.5,.15],[313.12,.15],[313.75,0]],z);
}
export const bump=s=>Math.abs(s)>=5.9?0:U.bump*cos(PI*s/11.8);
export const pulse=t=>t<=0||t>=U.pulse?0:sin(PI*t/U.pulse);
export function injectionFrame(q,t){
 const v=clamp(t),a=interp([[0,0],[.16,.25],[.37,.51],[.53,.772],[.66,.943],[.735,.999],[.74,1],[1,1]],v,true);
 const time=interp([[0,-80],[.49,0],[.607,200],[.74,225],[.873,225+5.9/.299792458],[.93,225+7.18/.299792458],[.97,473],[1,turnNs]],v);
 const s=clamp((time-225)*.299792458,-6,7.18);
 const flight=11.8/.299792458;
 const first=pulse(time+flight*.5),last=pulse(time-flight*.5);
 // Static time slice of a travelling horizontal bump, with the second pulse
 // delayed by the distance between kickers divided by c.
 const amplitude=x=>pulse(time-x/.299792458);
 const stored=x=>injectionAxis(q,x,bump(x)*amplitude(x));
 const incoming=x=>injectionAxis(q,x,bump(x)+U.separation*cos(x*PI/11.8));
 const point=v<.74?flightPoint(q,a):incoming(s);
 return {v,q,a,s,time,first,last,stored,incoming,point};
}
export const storagePhase=t=>interp([[0,.75+7.18/L],[.255,1.25],[.372,1.5-3.6/L],[.496,1.5],[.58,1.5+3.6/L],[.662,1.5+7/L],[.75,1.5+10.51/L],[.835,1.708],[.95,3-6.6/L],[1,3-3.1/L]],clamp(t),true);
export const sectorLoss=x=>{let n=frac(x)*4;return lossKeV*(Math.floor(n)+clamp((frac(n)*L/4-(Math.floor(n)%2?7.25:13.25))/(Math.PI*24.75/2)))/4;};
export function balance(x){
 const gain=rfLocations(1).reduce((sum,u)=>sum+.5*lossKeV*ease(frac(x),u-.22/L,u+.22/L),0);
 return {gain,loss:sectorLoss(x),net:gain-sectorLoss(x)};
}
export const ringPulse=(q,t,b=0)=>ringPoint(q,q*(storagePhase(t)-b/U.h));
export const sigmaY=d=>Math.sqrt(152e-9*.0035*(U.betaY+d*d/U.betaY));
export const waist=d=>Math.sqrt(1+(d/U.betaY)**2);
// Transverse dimuon example in the LAB. Preserve the horizontal boost
// induced by ±11 mrad crossing. Detector axis +X. B points along +X.
const c=.299792458,m=MUON_MASS_GEV,beam=Math.sqrt(U.GeV**2-.00051099895**2);
const p=sqrt(U.GeV**2-m*m),pz=beam*sin(U.half),py=sqrt(p*p-pz*pz),rho=p/c;
export const eventTruth=Object.freeze({p,pz,py,rho,sqrtS:2*Math.sqrt(U.GeV**2-pz*pz)});
export const shape=[
 ['CGEM',.09],['CGEM',.1325],['CGEM',.175],
 ...Array.from({length:12},(_,i)=>['MDC',.201+i*.051]),
 ['TOF',.835],['TOF',.891],['EMC',1.032],['MUC',1.691],['MUC',1.861],['MUC',1.969]
].map(([id,r],layer)=>({id,r,layer}));
export const windingR=1.5,insideLimit=2*rho*Math.asin(windingR/(2*rho));
export function pathPoint(q,l){
 const a=Math.min(l,insideLimit)/rho,co=cos(a),si=sin(a),drift=Math.max(0,l-insideLimit);
 return [0,q*(py*si+pz*(1-co))/c+q*(py*co+pz*si)*drift/p,(pz*si-py*(1-co))/c+(pz*co-py*si)*drift/p];
}
export function pathLength(q,r){
 if(r<=windingR)return 2*rho*Math.asin(r/(2*rho));
 let a=insideLimit,b=r+.8;
 for(let j=0;j<32;j++){let x=(a+b)/2;if(hypot(...pathPoint(q,x))<r)a=x;else b=x;}
 return (a+b)/2;
}
const makeRecord=({id,r,layer},q)=>{
 const s=pathLength(q,r),[,y,z]=pathPoint(q,s);
 const jitter=.000031*sin(layer*17.29+1.25*q);
 const angle=Math.atan2(z,y)+jitter/r;
 const ticks=frac(angle/TAU)*256;
 const channel=(layer+1)*256+Math.floor(ticks);
 const timeNs=s*U.GeV/(c*p),adc=Math.round(168+29*cos(1.67*layer+q)+6*sin(ticks));
 const deposit=id==='EMC'?Math.round(204+18*cos(1.13*q+1)):null;
 return {id,r,layer,channel,s,eventId:'SIM-0001',timeNs,adc,deposit,measured:[0,r*cos(angle),r*sin(angle)]};
};
const hits=[-1,1].flatMap(q=>shape.map(m=>makeRecord(m,q))).sort((a,b)=>a.s-b.s);
export function reconstruct(records){
 // Two angular sectors suffice for the chosen non-overlapping two-prong event.
 // Group and order by measured coordinates only. The charge is an output.
 const inner=records.filter(r=>r.id==='CGEM'||r.id==='MDC');
 return [-1,1].map(k=>{
  const sample=inner.filter(r=>Math.sign(r.measured[1])===k).sort((a,b)=>hypot(...a.measured)-hypot(...b.measured));
  const fit=fitTrack(sample,1);
  if(!fit)return null;
  const start=Math.atan2(-fit.center[1],-fit.center[0]);
  return {...fit,startAngle:start};
 }).filter(Boolean).sort((a,b)=>a.charge-b.charge);
}
export const traceFit=(fit,s)=>fittedTrackPoint(fit,s);
export function resolveRecords(measured,stage){
 const counts={CGEM:0,MDC:0,TOF:0,EMC:0,MUC:0};
 for(const h of measured)counts[h.id]++;
 const matched=[-1,1].every(q=>{
  const slot=measured.filter(h=>q*h.measured[1]>0);
  return slot.filter(h=>h.id==='MDC').length>=6&&slot.some(h=>h.id==='TOF');
 });
 const accepted=stage>=4&&matched,read=stage>=5&&accepted,stored=stage>=6&&read;
 const records=read?measured.map(({id,channel,eventId,adc,timeNs,deposit,measured})=>({id,channel,eventId,adc,timeNs,deposit,measured})): [];
 const fits=stage>=7&&stored?reconstruct(records):[];
 return {accepted,read,stored,records,counts,fits};
}
export function eventAt(local){
 const t=clamp(local,0,24),stage=[0,3,4.5,9,12,14,17,20].findLastIndex(v=>v<=t);
 const travel=interp([[0,0],[3.27,0],[4.5,.07],[5.8,.18],[7.15,.79],[7.84,1.12],[9,2.13],[24,2.13]],t);
 const measured=hits.filter(h=>h.s<=travel);
 const distance=interp([[0,3.1],[2,.67],[3,0],[3.4,-.62],[4,-2.53],[4.5,-4]],t);
 return {stage,t,distance,travel,hits:measured,product:t>=3.27&&t<9,fitProgress:ease(t,20,23.1),...resolveRecords(measured,stage)};
}
