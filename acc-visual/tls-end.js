// TLS 09A2 · U5-SGM with an illustrative visiting Fe 3s Mott spectrometer.
import {TAU,rad,unit,add,sub,mix,mul,ease,lerp,clamp,pose} from './tls-time.js';
export const dot=(a,b)=>a.reduce((v,x,j)=>v+x*b[j],0);
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
export const angle=(a,b,q)=>add(mul(a,Math.cos(q)),mul(b,Math.sin(q)));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],mirrors=[];
const energy=265,hc=1239.841984,spacing=1e6/400,dev=6*rad;
const alpha=dev/2-Math.asin(hc/energy/spacing/(2*Math.sin(dev/2))),beta=dev-alpha;
function mirror(id,x,d1,inc=null){
 const m=mirrors.at(-1),d=m?.out||X,p=add(m?.p||[0,0,0],mul(d,(x-(m?.x||0))/d[0]));
 const t=inc?angle(X,Y,-3*rad+inc):unit(add(d,d1)),n=inc?cross(Z,t):unit(sub(d1,d));
 const v={id,x,p,d,t,n,out:d1};mirrors.push(v);return v;
}
const vfm=mirror('VFM',12.5,angle(X,Y,-3*rad)),sgm=mirror('SGM',15.7156,angle(X,Y,3*rad),alpha);
const vr=mirror('VRFM',24.2838,angle(X,Y,-rad)),hr=mirror('HRFM',24.8837,angle(angle(X,Z,-4*rad),Y,-rad));
const entrance=13.9979,exit=20.2094,C=31.1828;
const D=hr.out,H=unit(cross(D,Y)),V=cross(H,D);
const previous=x=>{for(let j=3;j>=0;j--)if(x>=mirrors[j].x)return mirrors[j];};
export function endPort(x){
 const m=previous(x);return m?add(m.p,mul(m.out,(x-m.x)/m.out[0])):[x,0,0];
}
export const endPath={at:endPort,dir:x=>previous(x)?.out||X,C,end:C,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
export function spread(E,x=exit){
 const a=-3*rad+alpha+Math.acos(Math.cos(alpha)-hc/E/spacing);
 return add(sgm.p,[x-sgm.x,Math.tan(a)*(x-sgm.x),0]);
}
const P=endPort(C),N=angle(mul(D,-1),V,60*rad),T=angle(V,D,60*rad);
const R=.15,pass=20,fa=add(P,mul(N,.287)),O=add(fa,mul(T,R)),fb=add(O,mul(T,R));
const Au=add(fb,mul(N,-.31)),incoming=mul(N,-1);
const branches=[T,mul(T,-1),H,mul(H,-1)].map(b=>angle(incoming,b,120*rad));
const counters=branches.map(d=>add(Au,mul(d,.126))),card=add(add(Au,mul(H,.194)),mul(T,.174));
export const U5={X,Y,Z,D,H,V,energy,spacing,hc,mirrors,vfm,sgm,vr,hr,alpha,beta,dev,entrance,exit,C,P,N,T,R,pass,fa,O,fb,Au,incoming,branches,counters,card};
// Ideal spherical capacitor field. δ is the deviation from the retarded central pass energy.
export function analyzer(u,delta=0){
 const q=Math.PI*u,r=R*(1+delta/pass)/(1+delta*Math.cos(q)/pass);
 return add(O,mul(angle(mul(T,-1),N,q),r));
}
const S=.13,work=4.5,gL=.94,gR=.778;
const gauss=(x,a,w)=>Math.exp(-.5*((x-a)/w)**2);
export function components(e,shift=0){
 const plus=.038+.785*gauss(e,91+shift,.461)+.52*gauss(e,95+shift,.708);
 const minus=.038+.911*gauss(e,90.4+shift,.422);
 const total=plus+minus,pol=(plus-minus)/total;
 return {plus,minus,total,pol};
}
export function decode(Lp,Rp,Lm,Rm,s=S){
 const a=Math.sqrt(Lp*Rm),b=Math.sqrt(Lm*Rp);
 return {asym:(a-b)/(a+b),p:(a-b)/(a+b)/s};
}
export function events(e,j=0,shift=0,left=gL,right=gR){
 const c=components(e,shift),total=c.total;
 const flux=[1+.18*Math.cos(.173*j+.44),.767+.1*Math.sin(.14*j)];
 const noise=(q,t)=>Math.max(1,Math.round(q+.54*Math.sqrt(q)*Math.sin(35.53*j+1.86*t)));
 const [Lp,Rp,Lm,Rm]=[1,-1,-1,1].map((v,i)=>noise(247000*total*flux[i>>1]*(i%2?right:left)*(1+v*S*c.pol),i));
 const {asym,p}=decode(Lp,Rp,Lm,Rm);
 // The independent spin-integrated exit array fixes the overall scale.
 const I=noise(1130000*total,4)/1130000;
 return {e,Lp,Rp,Lm,Rm,I,p,asym,raw:(Lp-Rp)/(Lp+Rp),plus:.5*I*(1+p),minus:.5*I*(1-p),kin:energy-work-e};
}
function peak(data,key,lo,hi){
 const p=data.filter(m=>m.e>=lo&&m.e<=hi).reduce((a,b)=>a[key]>b[key]?a:b);
 const j=data.indexOf(p),l=data[j-1][key],r=data[j+1][key],b=p[key];
 return p.e+.025*(l-r)/(l+r-2*b);
}
export function run(shift=0,left=gL,right=gR){
 const rows=Array.from({length:201},(_,j)=>events(88+.05*j,j,shift,left,right));
 const high=peak(rows,'plus',89,92.5),low=peak(rows,'plus',93.5,96.5),minor=peak(rows,'minus',89,92.5);
 return {rows,high,low,minor,diff:low-high,separation:high-minor};
}
export const MOTT={work,S,gL,gR,acceleration:23000,window:700};
export function retard(loss,u){
 // One-dimensional constant deceleration. The target voltage and energy
 // loss window set the barrier. The length and travel time are illustrative.
 const initial=MOTT.acceleration-loss,barrier=MOTT.acceleration-MOTT.window;
 const pass=initial>=barrier,turn=initial/barrier;
 const tau=1.55*clamp(u),arrival=pass?Math.sqrt(turn)-Math.sqrt(turn-1):Infinity;
 const t=Math.min(tau,arrival),r=clamp(2*t*Math.sqrt(turn)-t*t);
 return {loss,initial,barrier,pass,r,kinetic:Math.max(0,initial-barrier*r),returning:!pass&&t>Math.sqrt(turn),detected:tau>=arrival};
}
export function collect(m,mag){
 const [l,r]=mag<0?[m.Lm,m.Rm]:[m.Lp,m.Rp];
 const scale=137/Math.max(m.Lp,m.Rp,m.Lm,m.Rm);
 return {l,r,Nl:Math.round(l*scale),Nr:Math.round(r*scale),raw:(l-r)/(l+r)};
}
let cache;
export function result(){return cache||=run();}

export const endStages=["moU5","moVFM","moEntrance","moGrating","moDispersion","moExit","moVR","moHR","moUser","moFe","moMag","moPhoton","moHole","moEscape","moPass","moHemi","moDisperse","moArray","moSlot","moLens","moTarget","moScatter","moAxis","moLoss","moCounters","moEfficiency","moFlip","moSecond","moCross","moScale","moScan","moSum","moUp","moDown","moDouble","moFinal","moCheck","moClose"];
const up=unit([-.26,.79,1]),side=unit([-.12,.22,1]),direct=H,over=unit([-.17,1,.31]),front=unit([-.84,.23,.66]),tilt=unit([.41,.39,1]),line=unit([-.513,.43,1]);
const mid=mix(P,fa,.5),apo=mix(fb,Au,.56),eye=mix(counters[0],Au,.67),back=unit([.45,.08,1]);
const rails=[
 [4,2.2,up],[11.45,4.67,up],[13.43,2.64,side],[14.51,.978,line],[15.769,.446,Z],[18.36,3.92,side],[20.535,.681,side],
 [24.494,1.119,side],[25.251,.958,over],[P,.84,line],[P,.068,line],[P,.144,side],[P,.044,side],
 [P,.0121,direct],[mid,.475,side],[fa,.243,side],[analyzer(.56),.61,direct],[fb,.092,direct],[fb,.119,tilt],
 [fb,.036,side],[apo,.383,side],[Au,.072,direct],[Au,.368,direct],[Au,.415,tilt],[counters[0],.113,side],
 [eye,.399,side],[Au,.38,side],[P,.187,line],[Au,.368,side],[card,.466,Z],[card,.477,Z],[card,.498,Z],
 [card,.457,Z],[card,.456,Z],[card,.474,Z],[card,.463,Z],[card,.47,Z],[card,.459,Z],[mid,1.95,up]
];
const vias={
 0:[[.47,8,7.53]],1:[[.46,12.5,.873]],2:[[.5,entrance,.302]],3:[[.33,15.39,1.94],[.74,15.715,.338]],
 4:[[.45,16.33,1.97]],5:[[.56,exit,.323]],6:[[.42,22.1,4.24],[.83,24.28,.729]],
 7:[[.54,24.884,.744]],8:[[.49,28,6.44],[.79,30.55,2.23]],
 9:[[.5,P,.293]],12:[[.53,P,.021]],13:[[.32,P,.065],[.73,mix(P,fa,.22),.286]],
 15:[[.45,analyzer(.24),.519]],16:[[.41,analyzer(.835),.413],[.78,analyzer(.985),.144]],
 19:[[.39,mix(fb,Au,.136),.147]],20:[[.61,Au,.224]],23:[[.52,mix(Au,counters[0],.61),.273]],
 26:[[.47,mix(Au,P,.49),.732]],27:[[.55,mix(P,Au,.5),.879]],28:[[.48,mix(Au,card,.5),.725]],
 37:[[.41,add(card,[-.186,0,0]),.729,Z],[.71,mid,1.368,side]]
};
export const endEntry={focus:endPort(4),distance:2.2,direction:up};
export const endEnd={focus:mid,distance:1.95,direction:up};
function camera(i,f){
 const a=rails[i],b=rails[i+1];
 const keys=[[0,...a],...(vias[i]||[]),[1,...b]].map(([u,x,d,t])=>[u,typeof x==='number'?endPort(x):x,Math.log(d),t||unit(mix(a[2],b[2],u))]);
 const q=pose(f,keys),focus=q.focus,s=focus[0];
 return {s,focus,point:focus,direction:q.direction,distance:Math.exp(q.distance)};
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),data=result(),cam=camera(i,f);
 const j=i>=30&&i<=33?Math.round(200*t):i===34?Math.round(48+12*t):i===35?Math.round(60+80*t):140;
 const m=data.rows[j],mag=i===26?1-2*ease(f,.27,.77):i===27?-1:1;
 const E=i===4?lerp(242,288,t):energy;
 const filter=i===23?[retard(300,f),retard(3000,f)]:null;
 return {stage,i,f,t,...cam,data,m,j,mag,E,filter,counts:collect(m,mag)};
}
