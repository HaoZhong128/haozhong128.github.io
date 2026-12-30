import {longitudinalMap} from './flash-chicane.js';
import {unit,sub,add,mul,mix,ease,lerp,clamp,fraction,pose,TAU,rad,yaw} from './flash-time.js';
import {openLine} from './facility-orbits.js';
import {forwardEnd} from './flash-forward.js';
const many=(n,fn)=>Array.from({length:n},(_,j)=>fn(j));
const w=.37,g=1.62,base=4.26,L=5.6;
const delay=a=>4*w*(a/Math.sin(a)-1)+2*g*(1/Math.cos(a)-1);
const slope=a=>4*w*(a/Math.sin(a)-1/Math.cos(a))-2*g*Math.tan(a)**2/Math.cos(a);
let lo=.001,hi=.16;
for(let i=0;i<55;i++){const m=(lo+hi)/2;if(slope(m)<-.016)hi=m;else lo=m;}
const a=lo,l=w*a/Math.sin(a),sep=l+g/Math.cos(a),end=base+L+delay(a),p=base+l/2;
const bends=[[p,l,-a],[p+sep,l,a],[end-l/2-sep,l,a],[end-l/2,l,-a]];
const c= openLine([0,0,0],0,end,bends);
const inv=x=>{
 if(x<=base)return x;if(x>=base+L)return end+(x-base-L);
 let left=base,right=end;
 for(let i=0;i<26;i++){const m=(left+right)/2;if(c.at(m)[0]<x)left=m;else right=m;}
 return (left+right)/2;
};
export const compressor={a:base,b:base+L,angle:a,map:longitudinalMap(base,w,g,L,a),R56:slope(a),bends:bends.map(([s,L,turn])=>[c.at(s)[0],L,turn])};
export const saseLine={C:58.7,at:x=>x<base||x>base+L?[x,0,0]:c.at(inv(x)),dir:x=>c.dir(inv(x))};
export const modules=many(12,i=>({id:i===0?'noise':i<4?'micro':'saseGain',a:12.6+i*3.1,b:15.1+i*3.1,n:77,period:.0314}));
export const AB={a:50.52,b:53.02,period:.0175};
export const lambda=(E,period,K,helix=false)=>period*1e9*(1+K*K*(helix?1:.5))/(2*(E/.51099895)**2);
export const KL=(E,period,nm,helix=false)=>Math.sqrt((nm/lambda(E,period,0)-1)*(helix?1:2));
// A simple exponential gap interpolation anchored at the reported minimum.
export const gapK=mm=>2.81*Math.exp(-Math.PI*(mm-9)/31.4);
const k44=KL(700,.0314,1239.841984/44);
export const work={E:700,K:k44,gap:9+31.4/Math.PI*Math.log(2.81/k44),nm:1239.841984/44};
export const band={E:1350,K:KL(1350,.0314,4.5),nm:4.5,K3:KL(1350,.0175,1.5,true)};
export const slip=77*work.nm*1e6/299792458;
const bins=24,N=144,nstep=8,h=.069,nFreq=64;
const twiddle=many(nFreq,i=>many(bins,j=>[Math.cos(TAU*j*(i-nFreq/2)/nFreq),Math.sin(TAU*j*(i-nFreq/2)/nFreq)]));
export const detune=i=>(i-nFreq/2)*1000/(nFreq*slip);
// Dimensionless 1D FEL pendulum in 24 time slices. Independent initial
// electron phases seed the field. Light advances by one slice per module.
// The sign convention is dA/dz=<exp(-iθ)>, dp/dz=−2 Re[A exp(iθ)].
export function simulate(code){
 const random=()=>((code=Math.imul(code,1664525)+1013904223>>>0)+.5)/4294967296;
 const beam=many(bins,i=>({phase:Float64Array.from(many(N,()=>TAU*random())),energy:Float64Array.from(many(N,()=>.2*(random()-.5))),
  weight:Math.exp(-.45*((i-11.5)/10)**4)}));
 let light=many(bins,()=>[0,0]);
 const trace=[];
 for(let t=0;t<=12*nstep;t++){
  let bunching=0;const phaseBefore=Array.from(beam[11].phase),intensity=[],next=[];
  for(const [j,{phase,energy,weight}]of beam.entries()){
   const [x,y]=light[j];
   let bx=0,by=0;
   for(let k=0;k<N;k++){
    const u=Math.cos(phase[k]),v=Math.sin(phase[k]);bx+=u;by-=v;
    energy[k]-=2*h*(x*u-y*v);phase[k]+=h*energy[k];
   }
   bx/=N;by/=N;bunching+=Math.hypot(bx,by);
   next.push([x+h*bx*weight,y+h*by*weight]);intensity.push(x*x+y*y);
  }
  const spectrum=twiddle.map(coef=>{
   let re=0,im=0;
   for(let i=0;i<bins;i++){
    const [c,s]=coef[i],[x,y]=light[i];re+=x*c+y*s;im+=y*c-x*s;
   }
   return re*re+im*im;
  });
  trace.push({z:t/nstep,phase:phaseBefore,intensity,spectrum,power:intensity.reduce((a,b)=>a+b,0)/bins,bunching:bunching/bins});
  // Upwind propagation in retarded time. One bin is 77 radiation periods.
  light=next.map((p,i)=>p.map((x,j)=>lerp(x,next[i+1]?.[j]??0,1/nstep)));
 }
 return trace;
}
export const shots=[3201,51,947].map(simulate);
export const fieldAt=(z,shot=0)=>shots[shot][Math.round(clamp(z,0,12)*nstep)];
export const extrema=['intensity','spectrum','power','bunching'].map(k=>Math.max(...shots.flat().map(f=>Array.isArray(f[k])?Math.max(...f[k]):f[k])));
// Separate high-energy illustration. A narrow core and an unbunched
// background retain a third Fourier component at the afterburner entrance.
const harmonicBeam={
 phase:many(144,j=>j<108?Math.PI+.29*Math.sqrt(-2*Math.log((j+.5)/108))*Math.cos(2.399963*j):TAU*((j-108+.5)/36)),
 intensity:many(24,j=>Math.exp(-((j-11.5)**2)/48)),z:12
};
harmonicBeam.bunching=Math.hypot(...[Math.cos,Math.sin].map(fn=>harmonicBeam.phase.reduce((a,t)=>a+fn(t),0)))/harmonicBeam.phase.length;
harmonicBeam.power=harmonicBeam.intensity.reduce((a,v)=>a+v,0)/harmonicBeam.intensity.length;
export const tds=[55.64,56.75],separator=59.15;
const wm=TAU*11.988e-6;
export const streak=fs=>8/700*Math.sin(wm*fs);
export const spot=(fs,delta)=>[.336*delta,8.4*streak(fs)];
export const decodeStreak=(x,y)=>[Math.asin(y/8.4*700/8)/wm,x/.336];
export const packet=many(360,i=>{
 const fs=(i/359-.5)*166.67,delta=.0014*Math.sin(fs/39)+.00044*Math.cos(7.42*i)*Math.sin(i*9.12);
 return {fs,delta,uv:spot(fs,delta)};
});
const angle=-3.5*rad,tip=[separator-.45,0,0];
// Both trajectories originate at the separator centre. A single selected
// diagnostic bunch receives an extra vertical displacement to reach the screen.
export const extract=openLine(tip,0,.9,[[.45,.9,angle]]);
const start=extract.at(.9),drift=x=>add(start,yaw(angle,[x,0,0]));
export const diagnostic={C:5.5,at:t=>add(drift(t),[0,.102*fraction(t,.68,5.5),0])};
export const screen=diagnostic.at(diagnostic.C);
// The final dump magnet bends downward in the vertical plane.
const down=openLine([0,0,0],0,12.3,[[7.03,1.16,27*rad]]);
const downLocal=([x,,z])=>yaw(angle,[x,-z,0]);
export const newRoute={C:down.C,at:s=>add(start,downLocal(down.at(s))),dir:s=>downLocal(down.dir(s))};
export const foil=newRoute.at(newRoute.C-.18),monitor=newRoute.at(newRoute.C-2.18);
export const exit=[66.2,0,0];
const side=[-.18,.41,1],top=[-.13,1,.37],eye=[-.16,.95,.55],along=[-.51,.79,.56],above=[-.18,1,.06];
const at=(x,d,u=eye)=>[saseLine.at(x),d,u];
const first=at(0,6),BC=at(10.28,4.52),gap=at(12.82,.84,along),seed=at(14.74,.54,top),micro=at(38.10,.69,top);
const long=at(modules.at(-1).b,4.7,eye),wide=at(49.31,2.42,eye),fresh=at(50.32,1.77,top),circular=at(AB.b,.43,eye);
const before=at(54.77,3.2,side),after=at(57.67,2.84,side);
const face=[screen,.244,[-1,.24,.42]],bend=[newRoute.at(2.8),5.27,eye],pit=[foil,1.13,side],hit=[foil,.37,[-.91,.73,.37]];
const last=[exit,3.2,[-.25,.74,1]];
export const saseStages=['return2','bcFinal','gapSASE','noise','micro','saseGain','stochastic','shortWave','helix','withdraw','polariX','streakMap','peel2','pit2','luminesce','toFL20'];
const finish=[forwardEnd.focus,forwardEnd.distance,forwardEnd.direction];
const views=[finish,first,BC,gap,seed,micro,long,wide,fresh,circular,before,after,face,bend,pit,hit,last];
export function saseState(stage,f){
 const i=saseStages.indexOf(stage),from=views[i],to=views[i+1];f=clamp(f);
 let x=0,point=null,markers=[],screenFraction=0,dumpDistance=0;
 const E=i===7||i===8?1350:700,high=E===1350;
 const shot=i===6?Math.min(2,Math.floor(3*f)):i>6?2:0;
 const run=(a,b,t=f)=>lerp(a,b,ease(t)),v=(at,d,u)=>[at,d,u];
 if(i===0)markers=[[.29,[45,0,3],14,side],[.54,[25,0,2],63,top],[.81,[3,0,.15],16,eye]];
 if(i>0&&i<=5){
  x=run(from[0][0],to[0][0],i===2?fraction(f,0,.45):i===4?fraction(f,0,.825):f);point=saseLine.at(x);
  const mid=i===1?6.28:i===2?.76:i===3?.38:i===4?3.94:11.4;
  markers=[[.22,...v(point,mid,i===3?top:eye)],[.69,...v(point,mid,i===3?top:eye)]];
  if(i===4)markers=[[.12,...at(x,.46,top)],[.33,...at(x,6.84,eye)],[.61,...at(x,5.97,eye)],[.78,...at(x,.61,top)],[.93,...at(x,.55,top)]];
  if(i===2){
   const focus=point;
   x=lerp(12.55,12.82,ease(f,.9,1));
   point=f<.9?null:saseLine.at(x);
   markers=[[.24,...v(focus,2.42,side)],[.48,...v(focus,.84,along)]];
  }
 }
 if(i===6){
  x=run(modules.at(-1).b,49.31);point=saseLine.at(x);markers=[[.28,...at(x,1.64)],[.8,...at(x,1.64)]];
 }
 if(i===7||i===9){
  const t=ease(f,.1,.96);x=lerp(i===7?46.76:49.24,to[0][0],t);
  point=f<.1?null:saseLine.at(x);markers=[[.16,...at(x,5.6)],[.48,...at(x,i===7?2.54:4.47)],[.8,...at(x,2.78)]];
 }
 if(i===8||i===10){
  x=run(from[0][0],to[0][0]);point=saseLine.at(x);
  markers=[[.23,...at(x,i===8?.42:1.41,i===8?eye:side)],[.72,...at(x,i===8?.37:1.04,i===8?eye:side)]];
 }
 if(i===11||i===12){
  const diagnosticMode=i===11,t=diagnosticMode?ease(f,0,.67):ease(f,.36,1);
  const source=diagnosticMode?57.67:55.28,max=diagnosticMode?5.5:2.8;
  x=lerp(source,59.6+max,t);
  point=i===12&&f<.36?null:x<58.7?[x,0,0]:x<59.6?extract.at(x-58.7):(diagnosticMode?diagnostic:newRoute).at(x-59.6);
  const p=point||[source,0,0];
  if(diagnosticMode){
   screenFraction=ease(f,.64,.95);
   markers=[[.18,p,3.17,eye],[.48,p,3.56,top],[.62,p,.93,eye],[.78,...face]];
   if(f>.675)point=null;
  }else markers=[[.17,[61,0,-.09],11.5,eye],[.36,p,4.84,eye],[.63,p,3.24,top],[.83,p,4.11,top]];
 }
 if(i===13){
  dumpDistance=lerp(2.8,newRoute.C-.18,ease(f));point=newRoute.at(dumpDistance);
  markers=[[.2,point,4.07,side],[.52,point,4.32,side],[.78,point,3.52,side]];
 }
 if(i===14){
  dumpDistance=lerp(newRoute.C-.18,newRoute.C,ease(f,0,.22));point=f<.22?newRoute.at(dumpDistance):null;
  markers=[[.3,...hit],[.54,...hit],[.77,...hit]];
 }
 if(i===15){
  x=lerp(62.4,exit[0],ease(f,.53,1));markers=[[.25,newRoute.at(8.11),6.1,side],[.45,[65,0,-.26],12,eye],[.65,...at(x,5.6,eye)]];
 }
 const view=pose(f,[[0,...from],...markers,[1,...to]]);
 const n=i>6?12:modules.reduce((n,m)=>n+fraction(x,m.a,m.b),0),field=high?harmonicBeam:fieldAt(n,shot);
 const mm=i===2?lerp(16,work.gap,ease(f,.44,.9)):high?9+31.4/Math.PI*Math.log(2.81/band.K):work.gap;
 const K=gapK(mm),C=1/(1-.5*compressor.map.fraction(x)),pulse=high?band:work;
 return {stage,i,f,x,point,...view,E,mm,K,n,shot,field,C,lambda:lambda(E,.0314,K),pulse,screenFraction,dumpDistance,
  helix:high?fraction(x,AB.a,AB.b):0,rotation:i===8?Math.PI*ease(f,.42,.88):0,screenT:i===11?lerp(-83.335,83.335,screenFraction):0};
}
