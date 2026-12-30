// Station s = 0 at the linac exit BPM. Bend locations are digitized estimates.
// Beam directions are in the x,z plane. The terminal 1.89° is left to the BO kicker.
import {add,sub,mul,fraction,smooth,clamp,lerp} from './alba-time.js';
const deg=Math.PI/180,vec=a=>[Math.cos(a),0,Math.sin(a)];
export const bank={peakMW:23,drives:['PB2','BU','AS1','AS2'],standby:'KA2',sectionsMW:[5.1,8,7]};
export const gunS=-11.32,exitS=15.85;
export const sourceGeometry={pb1:-10.21,pb2:-9.29,bu:[-8.99,-7.77],sections:[[-7.46,-4.26],[-3.4,-.2]]};
export function makeInjector(kicker){
 const bends=[{s:2.4,length:.56,angle:8.75},{s:8.45,length:.55,angle:3.58},{s:14.3,length:.64,angle:12.78}];
 const seg=[];let a=63*deg,p=[0,0,0],cursor=gunS;
 function part(end,angle){
  const k=angle/(end-cursor),start=cursor,origin=p,theta=a;
  const dir=s=>vec(theta+k*(s-start));
  function at(s){
   const t=s-start,r=.5*k*t;
   return add(origin,mul(vec(theta+r),t*(r?Math.sin(r)/r:1)));
  }
  seg.push({start,end,at,dir});p=at(end);a+=angle;cursor=end;
 }
 for(const b of bends){part(b.s-b.length/2,0);part(b.s+b.length/2,b.angle*deg);}
 part(exitS,0);
 const delta=sub(kicker,p),leg=s=>seg.find(g=>s<=g.end)||seg.at(-1),at=s=>add(leg(s).at(s),delta),dir=s=>leg(s).dir(s);
 const branch=vec((63+30)*deg),dump={at:t=>add(at(2.4),mul(branch,t)),dir:()=>branch};
 return {at,dir,bends,dump,kicker,quads:[.39,.83,1.27,3.54,4.27,5.04,9.55,10.48,11.42],steerers:[1.57,5.58,9.07,12.01],screens:[1.94,7.53,12.76],bpms:[0,1.79,7.22,12.52]};
}
const {pb1,pb2,bu,sections}=sourceGeometry;
const interval=(s,range)=>fraction(s,...range);
export function pulseTrain(s){
 // A longitudinal thin-gap illustration. Each bucket carries the same particles.
 // Positive arrival error means late. Those electrons gain more energy and catch up.
 const drive=smooth((s-pb1+.12)/.24),drift=fraction(s,pb1,pb2),trim=fraction(s,pb2,bu[0]),capture=interval(s,bu);
 const particles=[];let m2=0;
 for(let i=0;i<144;i++){
  const bucket=Math.floor(i/48)-1,dt=((i%48+.5)/48-.5)*760;
  const phase=2*Math.PI*dt/2000,kick=drive*Math.sin(phase),t1=dt-274*drift*kick;
  const t2=t1-52*trim*Math.sin(2*Math.PI*t1/(1000/3));
  const relativePS=t2*(1-.83*capture);
  m2+=relativePS**2;particles.push({tauPS:bucket*2000+relativePS,relativePS,dt,kick,bucket});
 }
 return {particles,rmsPS:Math.sqrt(m2/particles.length),cells:Math.floor(22*capture+1e-8)};
}
const route={gun:[gunS,-10.65],prebunch:[-10.65,pb2],bunch:[pb2,bu[1]],power:[bu[1],bu[1]],linac:[bu[1],0],ltb:[0,5.87],dispersion:[5.87,9.09],septum:[9.09,exitS]};
// Convert a time coordinate into longitudinal displacement. Use the speed at
// 90 keV in the drift. At the AS sections 2 ns span 18 cells, six full periods.
export const gunDrift=.000299792458*Math.sqrt(1-(1+.09/.51099895)**-2);
export const fastDrift=(sections[0][1]-sections[0][0])/96*18/2000;
export function packetS(state,i){
 const p=state.particles[i];
 if(state.stage==='gun'){
  const u=smooth((state.f-.28*i/144)/.72);
  return gunS+u*(.67-gunDrift*p.tauPS);
 }
 const v=lerp(gunDrift,fastDrift,smooth(interval(state.s,bu)));
 return state.s-p.tauPS*v;
}
export const cellForce=(s,start,dz,index)=>Math.cos(2*Math.PI/3*(index+.5-(s-start)/dz));
export function injectorState(path,stage,progress){
 const f=clamp(progress),[a,b]=route[stage],s=lerp(a,b,f),beam=path.at(s),gain=(Math.sqrt(8)*interval(s,sections[0])+Math.sqrt(7)*interval(s,sections[1]))/(Math.sqrt(8)+Math.sqrt(7));
 const energyMeV=stage==='gun'?.09*smooth(.67*smooth((f-.14)/.72)/.33):s<pb1?.09:s<-.2?null:80;
 const pulse=pulseTrain(s),power=stage==='power'?f:s>=bu[1]?1:0;
 const loads=[.39,.48,.66,.97].map(v=>power>=v);
 const separation=stage==='dispersion'?2.8*smooth((s-5.87)/1.35)*(1-smooth((s-7.63)/1.46)):0;
 const angle=12.78*fraction(s,13.98,14.62);
 const look={gun:[-11.04,1.47],prebunch:[s,2.38],bunch:[s,2.3],power:[-6.02,13.7],linac:[s,3.85],ltb:[s,5.3],dispersion:[s,3.57],septum:[s,4.2-1.6*smooth((f-.52)/.4)]}[stage];
 const focus=add(path.at(look[0]),stage==='power'?[-.3,.52,.11]:[0,0,0]);
 return {stage,f,focus,distance:look[1],beam,s,gain,energyMeV,loads,power,angle,separation,diagnostic:false,...pulse};
}
