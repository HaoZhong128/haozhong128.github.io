// TL2 branch downstream of its second bend. Coordinates are in metres.
// +x is the incoming tangent. +z points down on the plan, so a negative
// turn is counterclockwise. S1, S3 and S4 are fixed by EPAC 2000.
import {openLine,periodicRing} from './facility-orbits.js';
import {TAU,rad,add,sub,mul,unit,clamp,lerp,ease,pose,yaw} from './indus-time.js';

const pi=Math.PI,energy=450,rest=.51099895,gamma=1+energy/rest,speed=.299792458;
const brho=Math.sqrt(energy*(energy+2*rest))/299.792458;
const C=18.96,cell=C/4,spacing=C/2,rfHz=speed*1e9/spacing,field=1.5;
const rho=brho/field,arcL=rho*pi/2,alpha=18.3*rad,sepL=brho*alpha/.8377,drift=4;
const beta=alpha+.0025,offset=.024,blade=.019,qx=1.55,k=TAU*qx/C;
const theta=.013,kicker=C/2,rf=3*cell,tau=120,rise=1200;
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const line=openLine([0,0,0],0,drift+sepL,[[drift+sepL/2,sepL,alpha]]);
export const smallLine={...line,quads:[{s:1.49,sign:1,L:.212},{s:2.31,sign:-1,L:.212}]};
const shape=periodicRing([0,0,0],-pi/2,C,4,[[cell/2,arcL,pi/2]]);
const flip=([x,y,z])=>yaw(beta,[x,y,-z]);
const centre=sub(line.at(line.C),flip([0,0,-shape.radius-offset]));
export const smallRing={C,centre,radius:shape.radius,at:s=>add(centre,flip(shape.at(s))),dir:s=>flip(shape.dir(s))};
const bends=arr(4,i=>({s:cell*(i+.5),L:arcL,i}));
const quads=arr(4,i=>[-1.39,-.81,.81,1.39].map((t,j)=>({s:i*cell+t,L:.176,sign:[-1,1,1,-1][j]}))).flat();
const sexts=arr(4,i=>[-1.09,1.09].map(t=>({s:i*cell+t,L:.108}))).flat();
const source=cell/2-arcL/2+rho*50*rad,p=smallRing.at(source),d=smallRing.dir(source);
export const smallPort={s:source,p,d,L:4.55,at:r=>add(p,mul(d,r))};
const critical=.665*(energy/1000)**2*field*1000,photonEV=1239.841984/150;
const loss=88.46*((energy+rest)/1000)**4/rho;
export const smallGeometry={energy,C,spacing,rfHz,gamma,speed,field,brho,rho,drift,sepL,alpha,beta,offset,blade,kicker,theta,tau,rise,rf,bends,quads,sexts,source,critical,photonEV,loss,stops:[1.13,4.39],halfGap:6.5};
export const smallStages=['smallMatch','smallSeptum','smallArrival','smallKicker','smallDecay','smallRF','smallStore','smallTangent','smallVUV'];
const straight=s=>[s,0,0];
export function smallEnvelope(s,plane=1){
 function map(x,v){
  let t=0;
  for(const q of smallLine.quads){
   if(s<q.s)break;
   x+=(q.s-t)*v;v-=plane*.46*q.sign*x;t=q.s;
  }
  return x+(s-t)*v;
 }
 return Math.hypot(map(1.29,0),map(0,.31));
}
// APAC04, Fig. 1. t=0 is the first bunch passage in S3, at the crest.
// RRCAT specifies 1.2 µs rise, then 120 ns exponential decay.
export const smallPulse=t=>t<0?Math.sin(pi*.5*clamp((t+rise)/rise)):Math.exp(-t/tau);
export function smallShift(s,j=0){
 // Linear constant-beta example, outward positive. Subsequent passes
 // sample the remaining field independently, including the trailing bunch.
 let x=offset*Math.cos(k*s)-.0025/k*Math.sin(k*s);
 for(let u=kicker;u<=s;u+=C){
  const t=(u-kicker+j*spacing)/speed;
  x-=theta/k*smallPulse(t)*Math.sin(k*(s-u));
 }
 return x;
}
export function smallOffset(s,x){
 const [dx,,dz]=smallRing.dir(s);
 return add(smallRing.at(s),[-dz*x,0,dx*x]);
}
export function smallAt(u,j=0,upstream=straight,cooled=0){
 if(u<0)return upstream(u);
 if(u<line.C)return line.at(u);
 const s=u-line.C;
 return smallOffset(s,cooled===1?0:smallShift(s,j)*(1-cooled));
}
const front=[-.24,.93,.51],over=[-.09,1,.27],near=[.17,.88,.66],end=[.27,.86,.74],side=[-.49,.75,.51];
const view=(focus,distance,direction=over)=>[focus,distance,direction],whole=view(centre,11.24);
const A=(s,D,v)=>view(smallRing.at(s),D,v);
const tip=line.at(line.C),K=smallRing.at(kicker),port=smallPort;
const cameras=[view([0,0,0],2.65,front),view(line.at(3.57),1.85,near),view(tip,.59,near),
 view(K,3.39,over),view(K,1.68,over),A(rf,1.97,side),A(rf,1.97,side),whole,
 view(port.at(.63),2.69,near),view(port.at(port.L),2.38,end)];
const asView=([focus,distance,direction])=>({focus,distance,direction:unit(direction)});
export const smallEntry=asView(cameras[0]),smallEnd=asView(cameras.at(-1));
const rfStart=rf+6*C-.68,origin=source+8*C;
const distances=[0,3.57,...[0,kicker-.69,kicker+spacing+.45,rfStart,rfStart+spacing+1.36,origin-.27,origin+.81,origin+port.L].map(v=>line.C+v)];
export function smallState(stage,f,upstream=straight){
 const i=smallStages.indexOf(stage);f=clamp(f);
 // The end of the decay chapter dissolves into the later damped orbit.
 // This is a time skip, separate from the ns-scale kicker response.
 const cooled=i<4?0:i===4?ease(f,.79,.96):1;
 const travel=i===4?ease(f,0,.79):ease(f);
 const u=lerp(distances[i],distances[i+1],travel),s=u-line.C;
 const at=(w,j=0)=>smallAt(w,j,upstream,cooled);
 const bunches=[0,1].map(j=>({j,u:u-j*spacing,p:at(u-j*spacing,j)}));
 const lead=bunches[0].p,t=(s-kicker)/speed;
 const lightDistance=s-origin,photon=lightDistance>=0?port.at(lightDistance):null;
 let keys=[];
 if(i<2){
  const D=i?.68:1.72;
  keys=[[.23,...view(lead,D,near)],[.72,...view(lead,D,over)]];
 }else if(i===2){
  const both=mul(add(lead,bunches[1].p),.5);
  keys=[[.12,...view(lead,2.57,over)],[.32,...view(lead,6.95,over)],
   [.49,...view(both,13.43,over)],[.775,...view(both,12.07,over)],[.962,...view(K,4.36,over)]];
 }
 else if(i===3)keys=[[.12,...view(K,1.74,near)],[.4,...view(K,1.3,near)],[.75,...view(K,1.35,near)]];
 else if(i===4)keys=[[.16,...A(kicker,4.45)],[.33,...whole],[.72,...whole],[.82,...whole],[.93,...A(rf,4.42,side)]];
 else if(i===5)keys=[[.11,...A(rf,1.47,side)],[.7,...A(rf,1.47,side)]];
 else if(i===6)keys=[[.14,...A(rf,5.35)],[.27,...whole],[.85,...whole]];
 else if(i===7)keys=[[.21,...view(p,3.96,near)],[.41,...view(p,1.97,near)],[.69,...view(port.at(.24),1.46,near)]];
 else keys=[[.23,...view(photon,1.87,near)],[.78,...view(photon,1.98,end)]];
 const v=pose(f,[[0,...cameras[i]],...keys,[1,...cameras[i+1]]]);
 if(i<2)v.focus=lead;
 return {stage,f,i,s,u,...v,cooled,at,bunches,t,kick:smallPulse(t),rfTime:(s-rfStart)/speed,rfVoltage:Math.cos(TAU*(s-rf)/spacing),photon,lightDistance};
}
