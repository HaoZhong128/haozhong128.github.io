import {add,mul,sub,rad,unit,clamp,lerp,ease} from './swiss-time.js';
import {swissSurvey} from './swiss-feed-survey.js';
const {sin,cos,tan,asin,atan}=Math;
// Stations in the PSI list use the intersection of entry and exit tangents
// for each dipole. Use these vertices directly, including the nonzero
// horizontal entry angles of the Athos dogleg.
export const SWITCH=264.58, gunPort=[0,0,0],softPort=[419.48521946,0,-3.759443366],hardPort=[506.7485,0,0];
const devices=swissSurvey.map(([id,s,x,y,z,L,ref,type,roll,deg])=>({id,name:id,s,x,y,z,L,ref,type,roll,deg,kind:id.slice(8,12),sec:id.slice(0,7)}));
const families=(...names)=>devices.filter(v=>v.kind==='MBND'&&names.includes(v.sec)&&!v.roll);
const softB=families('S20SY02','SATSY01','SATCL01','SATMA01','SATUN05');
const commonB=families('SINLH02','SINBC02','S10BC02');
const hardB=families('SARCL02');
const skew=x=>{
 const rise=ease(x,265.36,274.08);
 const a=307.141915314,b=312.42173794,t=.060,mid=Math.max(a+t,Math.min(x,b-t));
 const f=x<a-t?0:x<a+t?(x-a+t)**2/(4*t):x<b-t?mid-a:x<b+t?b-a-(b+t-x)**2/(4*t):b-a;
 return .01*(rise-f/(b-a));
};
const axis=(w,h,[x,y,z])=>{
 const u=x*cos(h)-y*sin(h);
 return [u*cos(w)-z*sin(w),x*sin(h)+y*cos(h),u*sin(w)+z*cos(w)];
};
function orbit(name,lo,hi,vertices,yAt=()=>0){
 let w=0;
 const bends=vertices.map(m=>{
  const turn=-m.deg*rad,w1=w+turn,offset=m.L/(1+cos(turn));
  const a=m.x-offset*cos(w),b=m.x+offset*cos(w1);
  const r={...m,a,b,L:b-a,s:(a+b)*.5,z0:m.z-offset*sin(w),w,w1,turn};
  w=w1;return r;
 });
 function frame(x){
  for(const m of bends){
   if(x>m.b)continue;
   const u=clamp((x-m.a)/m.L);
   const h=asin(lerp(sin(m.w),sin(m.w1),u));
   return [m.z0+(x-m.a)*tan(.5*(m.w+h)),h];
  }
  const m=bends.at(-1);
  return [m.z+(x-m.x)*tan(m.w1),m.w1];
 }
 const tilt=x=>atan((yAt(x+.0001)-yAt(x-.0001))*5000*cos(frame(x)[1]));
 const v=(x,c)=>axis(frame(x)[1],tilt(x),c),at=x=>[x,yAt(x),frame(x)[0]];
 return {name,lo,hi,C:hi-lo,at,dir:x=>v(x,[1,0,0]),heading:x=>frame(x)[1],tilt,axis:v,
  local:(x,z=0,y=0)=>add(at(x),v(x,[0,y,z])),bends,mag:bends};
}
export const feedLine=orbit('SwissFEL',0,SWITCH,commonB),softLine=orbit('Athos',SWITCH,softPort[0],softB,skew),
 hardLine=orbit('Aramis',SWITCH,hardPort[0],hardB);
function off(name,section,L){
 const v=families(section)[0],p=orbit(name,v.x,L,[v]);p.lo=p.bends[0].a;p.C=L-p.lo;return p;
}
export const gunDump=off('SINBD01','SINEG01',4.073),lowDump=off('S10BD01','S10DI01',119.54);
const path=m=>m.sec==='SINBD01'?gunDump:m.sec==='S10BD01'?lowDump:
 m.sec.startsWith('SAT')?m.sec<'SATUN06'&&m.x<softLine.hi?softLine:null:
 m.sec.startsWith('SAR')?m.sec<'SARUN03'&&m.x<hardLine.hi?hardLine:null:
 m.sec==='S20SY02'?feedLine:m.x>=SWITCH?hardLine:feedLine;
export const equipment=devices.flatMap(m=>{
 const p=path(m);if(!p)return [];
 const x=m.x+(m.ref===0?m.L*.5*cos(p.heading(m.x)):0);
 return [{...m,x,p}];
});
export const modules=equipment.filter(m=>m.kind==='RACC');
export const maps={common:feedLine,soft:softLine,hard:hardLine};
const chicane=(p,section,r56)=>{
 const bends=p.bends.filter(k=>k.sec===section);
 const xs=bends.map(m=>m.x);
 return {section,p,bends,a:bends[0].a,b:bends[3].b,xs,mid:(xs[1]+xs[2])*.5,r56};
};
export const heater=chicane(feedLine,'SINLH02',0),BC1=chicane(feedLine,'SINBC02',-54.9),BC2=chicane(feedLine,'S10BC02',-20.6),
 collimator=chicane(hardLine,'SARCL02',-3.4),athosChicane=chicane(softLine,'SATMA01',-12.2),modDelay=chicane(softLine,'SATUN05',-.007);
export const compressors=[BC1,BC2];
const cam=focus=>({focus,distance:2.2,direction:unit([-.27,.75,1])});
export const feedEnd=cam([SWITCH,0,0]),switchEntry=feedEnd,softFeedEnd=cam(softPort),hardFeedEnd=cam(hardPort);
