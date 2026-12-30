// SPEAR3 · BL4-1. Transmission EXAFS with a variable-exit Si(220) DCM.
import {TAU,unit,add,sub,mix,mul,ease,lerp,clamp,pose} from './ssrl-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],slope=-.004,D=unit([1,0,slope]),H=unit([-slope,0,1]);
export const shift=(p,d,s)=>add(p,mul(d,s)),dot=(a,b)=>a.reduce((v,q,j)=>v+q*b[j],0);
export const base=x=>[x,0,slope*x];
const E0=8979,minE=8840,c=3.80998212,d220=5.43102/Math.sqrt(8),hc=12398.41984;
const slit=19.12,mono=19.32,gap=.0116,inlet=19.715,C=20,outlet=20.264,screen=20.459;
export const energy=k=>E0+c*k*k,wave=e=>Math.sqrt(Math.max(0,e-E0)/c);
const maxE=energy(14);
export function crystal(E){
 const theta=Math.asin(hc/(2*d220*E)),A=base(mono);
 const t=add(mul(D,Math.cos(theta)),mul(Y,Math.sin(theta)));
 const n=add(mul(D,-Math.sin(theta)),mul(Y,Math.cos(theta)));
 const out=add(mul(D,Math.cos(2*theta)),mul(Y,Math.sin(2*theta)));
 const B=shift(A,out,gap/Math.sin(theta));
 return {theta,A,B,t,n,out,height:B[1],dx:B[0]-mono,E};
}
const mid=crystal(E0);
export function endPort(x,e=E0){
 const a=e===E0?mid:crystal(e);
 return x<=mono?base(x):shift(base(x),Y,a.height*Math.min(1,(x-mono)/a.dx));
}
const P=endPort(C),readout=add(P,[.308,.261,.166]);
export const endPath={C,end:screen,at:endPort,dir:(x,e=E0)=>{const a=crystal(e);return x>mono&&x<a.B[0]?a.out:D;}};
export const endWorld=p=>[...p],endDirection=p=>[...p];
export const BL={X,Y,Z,D,H,P,E0,minE,maxE,slit,mono,gap,mid,inlet,C,outlet,screen,readout,d220,hc,c};
const R=2.556,N=12,sigma2=.0072,kmin=3,kmax=14,dk=.05,dr=.005;
export const CU={R,N,sigma2,kmin,kmax,dk,dr};
export const shell=[];
for(let j=0;j<3;j++)for(const i of [-1,1])for(const k of [-1,1]){
 const p=[i,k];p.splice(j,0,0);shell.push(unit(p));
}
// Analytic teaching model of a single scattering shell. R in Å and k in reciprocal Å.
export const phase=k=>.72-.694*k+.28*Math.exp(-k*.25);
export const damping=(k,s2=sigma2)=>Math.exp(-2*s2*k*k);
export const envelope=(k,r=R,s2=sigma2)=>N*.83*(.97+.19*Math.cos(.43*k))*Math.exp(-2*r/(6+.45*k))*damping(k,s2)/(Math.max(1,k)*r*r);
export const signal=(k,r=R)=>envelope(k,r)*Math.sin(2*k*r+phase(k))*ease(k,1,2.9);
export function model(e,r=R){
 const k=wave(e),edge=.53+.004*(e-E0)/100;
 const jump=1.02/(1+Math.exp(-(e-E0)/1.39))/(1+Math.max(0,e-E0)/4000)**1.8;
 const bg=edge+jump,chi=signal(k,r);
 return {k,e,bg,jump,chi,mu:bg+jump*chi};
}
// Counts alone enter the calibration. Neither the input shell radius nor
// the generated chi is used when recovering the oscillation or its peak.
export function calibrate(e,I0,I1){
 const ratio=(I1-143)/(.864*(I0-237)),mu=-Math.log(ratio);
 const edge=.53+.004*(e-E0)/100;
 const jump=1.02/(1+Math.exp(-(e-E0)/1.39))/(1+Math.max(0,e-E0)/4000)**1.8;
 const bg=edge+jump,chi=jump>.001?(mu-bg)/jump:0,k=wave(e);
 return {k,e,I0,I1,bg,jump,ratio,mu,chi,weighted:chi*k*k};
}
export function acquire(e,r=R,j=0){
 const a=model(e,r),u=(e-minE)/(maxE-minE),gain=.864;
 const flux=1860000*(.91+.08*Math.sin(37*u)+.036*Math.cos(4.23*j));
 const I0=Math.round(flux+237+Math.sqrt(flux)*Math.cos(7.3*j+u)*.47);
 const I1=Math.round(flux*gain*Math.exp(-a.mu)+143+Math.sqrt(flux*gain*Math.exp(-a.mu))*.51*Math.sin(23*j-u));
 return calibrate(e,I0,I1);
}
export const windowK=k=>.5-.5*Math.cos(TAU*(k-kmin)/(kmax-kmin));
// One hybrid scan: coarse pre-edge, dense near-edge, then equal k steps.
export function scanEnergy(i){
 if(i<64)return lerp(minE,E0-16,i/64);
 if(i<224)return lerp(E0-16,energy(kmin),(i-64)/160);
 return energy(kmin+dk*(i-224));
}
export function scanIndex(e){
 const i=e<E0-16?64*(e-minE)/(E0-16-minE):e<energy(kmin)?
  64+160*(e-E0+16)/(energy(kmin)-E0+16):224+(wave(e)-kmin)/dk;
 return clamp(Math.round(i),0,444);
}
export const scanFoil=(r=R)=>Array.from({length:445},(_,i)=>acquire(scanEnergy(i),r,i));
export function extract(raw){
 return raw.slice(224).map(({e,I0,I1})=>{
   const q=calibrate(e,I0,I1);
   return {...q,v:q.weighted*windowK(q.k)};
 });
}
export const spectrum=(r=R)=>extract(scanFoil(r));
// Twelve representative deviations, normalized to the specified RMS.
// They illustrate the angular spread. The analytic Gaussian average still
// sets the coherent amplitude of the modeled spectrum.
const positions=[-1.7317,-1.1503,-.8122,-.5485,-.3186,-.1046,.1046,.3186,.5485,.8122,1.1503,1.7317];
const rms=Math.sqrt(positions.reduce((n,x)=>n+x*x,0)/positions.length);
export function disorder(k){
 const dr=positions.map(x=>x*Math.sqrt(sigma2)/rms);
 const angles=dr.map(x=>2*k*x);
 return {dr,angles,mean:angles.reduce((n,x)=>n+Math.cos(x),0)/angles.length,coherent:damping(k)};
}
export function transform(data,r,correct=true){
 let re=0,im=0;
 for(const {k,v} of data){
  const a=2*k*r+(correct?phase(k):0);
  re+=v*Math.cos(a);im-=v*Math.sin(a);
 }
 re*=dk;im*=dk;
 return {re,im,r,A:Math.hypot(re,im)};
}
export function scan(data,correct=true){
 const grid=Array.from({length:701},(_,i)=>transform(data,1+i*dr,correct));
 const best=grid.reduce((a,b)=>a.A>b.A?a:b),j=grid.indexOf(best);
 const a=grid[j-1]?.A||0,b=best.A,c=grid[j+1]?.A||0;
 const peak=best.r+dr*.5*(a-c)/(a+c-2*b);
 return {grid,best,peak};
}
export function synthetic(r=R){
 const raw=scanFoil(r);
 const data=extract(raw),naive=scan(data,false),cal=scan(data,true);
 const k0=data.find(q=>q.k>4&&Math.sin(2*q.k*r+phase(q.k))>.993).k;
 const k1=data.find(q=>q.k>k0&&Math.sin(2*q.k*r+phase(q.k))<-.99).k;
 const err=Math.sqrt(data.reduce((v,m)=>v+(signal(m.k,cal.peak)-m.chi)**2,0)/data.length);
 return {raw,data,naive,cal,k0,k1,err};
}
let cache;
export function result(){return cache||=synthetic();}
export const endStages=["cuFan","cuBranch","cuStop","cuAperture","cuSlit","cuCold","cuFirst","cuSecond","cuScan","cuBeam","cuMonitor","cuIon","cuStage","cuThreshold","cuHole","cuElectron","cuFCC","cuOut","cuReturn","cuPhase","cuMax","cuMin","cuDisorder","cuEscape","cuTrans","cuCurrent","cuLog","cuDrift","cuSpectrum","cuSmooth","cuK","cuWeight","cuWindow","cuFourier","cuBias","cuCorrect","cuShell","cuClosure"];

const up=unit([-.26,.79,1]),side=unit([-.14,.25,1]),over=unit([.12,1,.27]),slopeView=unit([-.56,.41,1]),head=unit([-.89,.316,.519]),view=unit([.43,.3,1]);
const rails=[
 [4,2.2,up],[10,4.5,up],[13.3,1.4,over],[16.1,3.2,up],[18.89,1.38,side],[slit,.177,slopeView],
 [mono,.149,side],[mono+.009,.064,Z],[mono+.024,.085,Z],[mono+.016,.103,side],
 [19.57,.486,view],[inlet,.292,side],[19.889,.322,slopeView],[P,.086,slopeView],
 [P,.038,side],[P,.0082,side],[P,.0136,up],[P,.0163,up],[P,.0154,side],[P,.0154,side],
 [P,.016,side],[P,.0171,side],[P,.016,side],[P,.026,up],[20.094,.374,side],[outlet,.29,view],
 [outlet,.313,side],[readout,.551,side],[readout,.467,Z],[readout,.466,Z],[readout,.478,Z],
 [readout,.468,Z],[readout,.478,Z],[readout,.474,Z],[readout,.461,Z],[readout,.471,Z],[readout,.464,Z],[readout,.476,Z],[P,1.85,up]
];
const vias={0:[[.47,7.1,5.9]],1:[[.56,11.93,2.7]],2:[[.43,14.53,.636]],3:[[.42,17.8,3.11]],
 4:[[.48,19.12,.516]],5:[[.57,19.23,.496]],6:[[.47,19.32,.064]],
 7:[[.63,19.344,.069]],9:[[.32,19.4,.198]],10:[[.42,19.669,.433]],
 12:[[.39,19.944,.362]],14:[[.36,P,.019]],23:[[.42,P,.089],[.78,20.056,.269]],
 26:[[.51,mix(endPort(outlet),readout,.53),.71]],37:[[.31,readout,.633,Z],[.58,shift(readout,X,-.204),1.081,Z],[.81,P,1.492,side]]};
export const endEntry={focus:endPort(4),distance:2.2,direction:up};
export const endEnd={focus:P,distance:1.85,direction:up};
function camera(i,f){
 const A=rails[i],B=rails[i+1];
 const k=[[0,...A],...(vias[i]||[]),[1,...B]].map(([u,x,d,t])=>[u,typeof x==='number'?endPort(x):x,Math.log(d),t||unit(mix(A[2],B[2],u))]);
 const a=pose(f,k),focus=a.focus,s=focus[0];
 return {s,focus,point:focus,direction:a.direction,distance:Math.exp(a.distance)};
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),data=result(),cam=camera(i,f);
 const k=i===15?lerp(Math.sqrt(14/c),3,t):i===19?lerp(3,data.k0,t):i===21?lerp(data.k0,data.k1,t):i===22?lerp(data.k1,13,t):i>=15&&i<=18?3:data.k0;
 const e=i===8||i===28||i===29?lerp(minE,maxE,t):i===13?lerp(E0-22,E0+14,t):i===14?E0+14:i<13?E0:energy(k);
 const index=i>=26&&i<=29?scanIndex(lerp(minE,maxE,t)):scanIndex(e);
 const m=i>=30&&i<=32?data.data[Math.round(t*220)]:i>=26&&i<=29?data.raw[index]:acquire(e);
 const corrected=i>=35,curve=corrected?data.cal:data.naive;
 const trial=i===33||i===35?curve.grid[Math.round(t*(curve.grid.length-1))]:curve.best;
 return {stage,i,f,t,index,spread:i===22?disorder(m.k):null,...cam,data,m,cr:crystal(m.e),corrected,curve,trial,phase:phase(m.k),delta:2*m.k*R+phase(m.k)};
}
