// The detail source follows the overview topology; the facility uses only its
// magnified terminal approach, with no second source ring.
import {storage as facilityStorage,booster as facilityBooster,circulation,transportAngles} from './layout.js';
import {STORAGE_GEOMETRY} from './storage-orbit.js';
const TAU=Math.PI*2;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=value=>Number.isFinite(value)?value:0;
const unit=values=>{const size=Math.hypot(...values)||1;return values.map(v=>v/size);};
const scale=STORAGE_GEOMETRY.radius/facilityStorage.r;
const booster={center:[(facilityBooster.x-facilityStorage.x)*scale,14,(facilityBooster.z-facilityStorage.z)*scale],radius:facilityBooster.r*scale,releaseTime:2.2,releaseAngle:transportAngles.boosterOut,circulation};
const terminalSegments=[
 {start:6.8,end:9.2,stage:'septum-turn',points:[[-48,14,80],[-41,14,80],[-36,11.2,80],[-30,9.4,80]]},
 {start:9.2,end:11.25,stage:'kicker-onaxis',points:[[-30,9.4,80],[-26,8.2,80],[-22,8,80],[-18,8,80]]},
 {start:11.25,end:12,stage:'captured',points:[[-18,8,80],[-17.333333333333332,8,80],[-16.666666666666668,8,80],[-16,8,80]]},
];

/** Geometry, beam and hardware all consume this same continuous path. */
function createGeometry(source,approach){
 const segments=[{start:2.2,end:6.8,stage:'hebt-transport',points:approach},...terminalSegments];
 const path=seconds=>{
  const time=clamp(finite(seconds),source?0:2.2,12);
  if(source&&time<source.releaseTime){
   const angle=source.releaseAngle-source.circulation*TAU*.82*(1-time/source.releaseTime);
   return {time,stage:'booster-release',position:[source.center[0]+source.radius*Math.cos(angle),source.center[1],source.center[2]+source.radius*Math.sin(angle)],direction:[-source.circulation*Math.sin(angle),0,source.circulation*Math.cos(angle)]};
  }
  const segment=segments.find(s=>time<s.end)??segments.at(-1),u=clamp((time-segment.start)/(segment.end-segment.start),0,1),v=1-u,[a,b,c,d]=segment.points;
  const position=a.map((value,i)=>v*v*v*value+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i]);
  const direction=unit(a.map((value,i)=>3*v*v*(b[i]-value)+6*v*u*(c[i]-b[i])+3*u*u*(d[i]-c[i])));
  return {time,stage:segment.stage,position,direction};
 };
 const device=(id,time,length,extra={})=>{const p=path(time);return {id,time,length,position:p.position,direction:p.direction,...extra};};
 return Object.freeze({booster:source,segments,path,boundaries:[...(source?[0]:[]),2.2,6.8,9.2,11.25,12],
  focusers:[device('storage-hebt-focus-1',3.25,3),device('storage-hebt-focus-2',5.25,3)],
  bend:device('storage-hebt-bend',4.3,4.2),
  // One rolled Lambertson followed by five sections in a single vacuum vessel.
  // Schematic path distances are enlarged. Physical apertures are in mm.
  septa:[device('storage-injection-septum-1',7.91,8.1,{lengthM:1.6,separationMm:5.2,bendMrad:79.95})],
  kickers:Array.from({length:5},(_,i)=>{
   // Equal electrode lengths in x, despite the changing presentation velocity.
   const x=-28.8+i*2.02;
   let lo=9.2,hi=11.25;
   for(let j=0;j<28;j++){const mid=(lo+hi)/2;if(path(mid).position[0]<x)lo=mid;else hi=mid;}
   const time=(lo+hi)/2;
   return device('storage-injection-kicker-'+(i+1),time,1.97,{module:1,section:i+1,plateLengthMm:300,gapMm:8,spacingMm:6,totalKickMrad:1.6108,arrival:[time-.24,time+.24]});
  }),
 });
}
const a=booster.releaseAngle;
const release=[booster.center[0]+booster.radius*Math.cos(a),booster.center[1],booster.center[2]+booster.radius*Math.sin(a)];
export const STORAGE_INJECTION_GEOMETRY=createGeometry(booster,[release,[release[0]+Math.sin(a)*38,14,release[2]-Math.cos(a)*38],[-71,14,80],[-48,14,80]]);
// Placed onto the actual BR line: its source is the facility's existing BOOSTER.
export const STORAGE_FACILITY_APPROACH=createGeometry(null,[[-92,14,116],[-72,14,116],[-66,14,80],[-48,14,80]]);
export const storageInjectionPath=STORAGE_INJECTION_GEOMETRY.path;
export const storageFacilityInjectionPath=STORAGE_FACILITY_APPROACH.path;

export function storageInjectionStatus(seconds,active=true,geometry=STORAGE_INJECTION_GEOMETRY){
 const time=clamp(finite(seconds),0,12),path=geometry.path(time);
 const kickers=geometry.kickers.map(device=>{
  const [start,end]=device.arrival,crossing=active&&time>start&&time<end;
  return {...device,crossing,pulse:crossing?Math.sin(Math.PI*(time-start)/(end-start)):0};
 });
 return {stage:path.stage,captured:time>=12,source:'BOOSTER',transport:'HEBT',energyGeV:6,kickers,
  targetBucket:{id:'prepared-empty-rf-bucket',occupied:false,prepared:true},
  note:'示意一个已准备好的空 RF 桶接收来束；HEPS 的实际同轴交换注入先移出旧束团，完整时序另见注入专题。',
 };
}
