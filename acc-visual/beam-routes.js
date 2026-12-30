import {Vector3,CubicBezierCurve3,Curve,CurvePath} from 'three';
import {linac,booster,storage,storageTrackPoint,ringDirection,transportAngles as A,boosterPlacement,storageInjectionPlacement} from './layout.js';
import {transformPoint,transformVector} from './placement.js';
import {boosterInjectionPoint,boosterExtractionPoint} from './booster-state.js';
import {storageFacilityInjectionPath as storageInjectionPath} from './storage-injection.js';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),V=p=>new Vector3(...p),array=p=>[p.x,p.y,p.z];
export const axisHeight=4.8;
export const ringAt=(ring,angle)=>ring===storage?V(storageTrackPoint(angle)):new Vector3(ring.x+Math.cos(angle)*ring.r,axisHeight,ring.z+Math.sin(angle)*ring.r);
const tangent=a=>V(ringDirection(a));
export function bridge(a,b,da,db){const d=a.distanceTo(b)*.34;return new CubicBezierCurve3(a,a.clone().addScaledVector(da,d),b.clone().addScaledVector(db,-d),b);}
class MappedSection extends Curve{
 constructor(fn,placement){super();this.fn=fn;this.placement=placement;this.arcLengthDivisions=300;}
 getPoint(t,target=new Vector3()){const p=this.fn(t).position;return target.fromArray(transformPoint(this.placement,Array.isArray(p)?p:array(p)));}
}
const bPoint=(fn,u)=>V(transformPoint(boosterPlacement,array(fn(u).position)));
const bDirection=(fn,u)=>V(transformVector(boosterPlacement,array(fn(u).tangent))).normalize();
const liEnd=new Vector3(linac.end[0],axisHeight,linac.end[1]),liDirection=new Vector3(linac.end[0]-linac.start[0],0,linac.end[1]-linac.start[1]).normalize();
const srStart=storageInjectionPath(2.2);
export const connectorCurves={
 lb:bridge(liEnd,bPoint(boosterInjectionPoint,0),liDirection,bDirection(boosterInjectionPoint,0)),
 br:bridge(bPoint(boosterExtractionPoint,1),V(transformPoint(storageInjectionPlacement,srStart.position)),bDirection(boosterExtractionPoint,1),V(transformVector(storageInjectionPlacement,srStart.direction)).normalize()),
 rb:bridge(ringAt(storage,A.storageOut),ringAt(booster,A.boosterReturn),tangent(A.storageOut),tangent(A.boosterReturn))
};
export const transferSections={
 boosterInjection:new MappedSection(boosterInjectionPoint,boosterPlacement),
 boosterExtraction:new MappedSection(boosterExtractionPoint,boosterPlacement),
 storageInjection:new MappedSection(u=>storageInjectionPath(2.2+9.8*u),storageInjectionPlacement)
};
const chain=(...curves)=>{const path=new CurvePath();curves.forEach(c=>path.add(c));return path;};
export const transferCurves=[chain(connectorCurves.lb,transferSections.boosterInjection),chain(transferSections.boosterExtraction,connectorCurves.br,transferSections.storageInjection),connectorCurves.rb];
export const transferNames=['LB · 500 MeV 注入','BR · 6 GeV 送束','RB · 储存环 → 增强器'];
const advance=(from,to,u,laps=0)=>from-(((from-to)%TAU+TAU)%TAU+TAU*laps)*u;
// All overview paths use the same junctions and direction as the close tour.
export function overviewBoosterFrame(time){
 const t=clamp(time,0,36),s=clamp(t-8,0,20),rotation=4*TAU+Math.PI,acceleration=(rotation-.35*20)/200;
 const inRing=t>=8&&t<28,kind=t<8?'in':inRing?'ring':t<34?'out':'empty';
 const position=t<8?transferCurves[0].getPoint(t/8):t<28?ringAt(booster,A.boosterIn-.35*s-.5*acceleration*s*s):transferCurves[1].getPoint(clamp((t-28)/6,0,1));
 return {kind,position,inRing,count:kind==='empty'?0:1,angularSpeed:.35+acceleration*s};
}
export function injectionFrame(time){
 const t=clamp(time,0,36),cycle=Math.min(2,Math.floor(t/12)),u=t-cycle*12;
 let position,phase,stored=false;
 if(u<2){position=ringAt(storage,advance(A.storageIn,A.storageOut,u/2));phase='同一束团 B01 在环中循环';stored=true;}
 else if(u<4){position=transferCurves[2].getPoint((u-2)/2);phase='抽出旧束团，沿回收线进入增强器';}
 else if(u<8){
  // Both populations share a high-energy bucket at the RB junction.
  const p=(u-4)/4,angle=advance(A.boosterReturn,A.boosterOut,p,1);
  position=ringAt(booster,angle);
  if(u<6)position.y+=2.6*Math.exp(-1.65*(u-4))*Math.sin(3*Math.PI*(u-4));
  phase=u<6?'高能偏轴回注，同桶内振荡逐渐衰减':'新旧束团合并，等待同步引出';
 }
 else if(u<10){position=transferCurves[1].getPoint((u-8)/2);phase='沿 HEBT 送回原来的 B01 桶位';}
 else{position=ringAt(storage,A.storageIn-TAU*(u-10)/2);phase='回注完成，B01 携带更多电子继续循环';stored=true;}
 const bucketPosition=stored?position.clone():ringAt(storage,advance(A.storageOut,A.storageIn,(u-2)/8,1));
 const charge=1+(cycle+(u>=6?1:0))*.25;
 const freshPosition=u<4?ringAt(booster,A.boosterReturn+(4-u)*TAU/4):u<6?ringAt(booster,advance(A.boosterReturn,A.boosterOut,(u-4)/4,1)):null;
 if(freshPosition&&u>3.4)freshPosition.y-=2.4*Math.max(0,1-Math.abs(u-4)/.6);
 return {position,bucketPosition,freshPosition,charge,stored,phase,cycle:cycle+1,completed:cycle+(u>=10?1:0),bucket:'B01',particleCount:4+(cycle+(u>=6?1:0))*2};
}
