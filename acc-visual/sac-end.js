// SACLA BL3 EH5. Local SI coordinates from the last undulator exit.
// Lengths in the target detail are labelled in µm, crystal spacings in Å.
import {TAU,rad,unit,sub,add,mul,mix,clamp,ease,lerp,pose} from './sac-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],shift=(p,d,h)=>add(p,mul(d,h));
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
const turn=(v,w,a)=>add(mul(v,Math.cos(a)),mul(w,Math.sin(a)));
const E=10.01,lambda=12.39841984/E,mirrors=[];
function optic(label,s,out){
 const m=mirrors.at(-1),v=m?.out||X;
 const p=shift(m?.p||[0,0,0],v,s-(m?.s||0));
 const n=unit(sub(out,v)),t=unit(add(out,v)),b=cross(t,n);
 const q={label,p,s,d:v,out,n,t,b};mirrors.push(q);return q;
}
const a=optic('M1',57.6,turn(X,Y,.004));
const b=optic('M2b',a.s+.020/Math.sin(.004),X);
const v=optic('KB-V',260,turn(X,Y,-.008));
const h=optic('KB-H',260.4,turn(v.out,Z,.0074));
const D=h.out,V=cross(Z,v.out),H=cross(D,V),N=unit(add(D,H)),T=unit(sub(D,H));
const C=261.2,R=.189,end=C+R;
function previous(s){for(let i=3;i>=0;i--)if(s>=mirrors[i].s)return mirrors[i];}
export function endPort(s){
 const m=previous(s);
 return m?shift(m.p,m.out,s-m.s):[s,0,0];
}
export const endPath={C,end,at:endPort,dir:s=>previous(s)?.out||X,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
const P=endPort(C),angle=43*rad,B=turn(D,V,angle),U=turn(V,D,-angle);
const S=shift(P,B,R),width=.217,height=2*R*Math.tan(29*rad);
export const panel=(x,y)=>shift(shift(S,H,x),U,y);
export const along=s=>s<=C?endPort(s):shift(P,B,s-C);
export const layer=(u,t,z)=>shift(shift(shift(P,N,u*1e-6),T,t*1e-6),V,z*1e-6);
export const pulse=17,pressure=joule=>11.8*joule**.77;
export const sensitivities=[2.874,1.077];
export const speed=t=>7.18*ease(t,-.062,.062)*(1-.18*ease(t,.54,1.7));
export const phase=(u,j)=>u/sensitivities[j]-Math.floor(u/sensitivities[j]);
export const fringe=(u,j,x)=>.53+.40*Math.cos(TAU*(x-phase(u,j)));
export function decode(row){
 const z=Math.atan2(row[1]-row[3],row[0]-row[2])/TAU;
 return z-Math.floor(z);
}
export function estimate(u){
 const [a,b]=[0,1].map(j=>decode([0,.25,.5,.75].map(z=>fringe(u,j,z))));
 // Resolve the unknown number of complete fringes with a second sensitivity.
 return Array.from({length:4},(_,j)=>{
  const x=(j+a)*sensitivities[0],f=x/sensitivities[1]-b;
  return {x,integer:j,error:Math.abs(Math.round(f)-f)};
 }).sort((a,b)=>a.error-b.error)[0];
}
// A horizontal cut through the two synthetic streak-camera records.
// Recover fractional shifts from all spatial pixels. No velocity is
// passed from the signal generator to the two-channel inverse problem.
export const traceStart=-.24,traceEnd=.62;
export function sampleVisar(u,j,index=0){
 return Array.from({length:64},(_,k)=>fringe(u,j,k/16)+.003*Math.sin(k*2.776+j*2.68+index*1.573));
}
export function fringeShift(samples){
 let a=0,b=0;
 samples.forEach((v,k)=>{const t=TAU*k/16;a+=v*Math.cos(t);b+=v*Math.sin(t);});
 const z=Math.atan2(b,a)/TAU;
 // At rest tiny negative phase noise can otherwise wrap to nearly 1.
 return Math.abs(z)<.00008?0:z-Math.floor(z);
}
export function invertVisar(rows){
 const shifts=rows.map(fringeShift),[a,b]=shifts;
 // Restrict the illustrative first-channel ambiguity to 0, 1 or 2.
 // The nearby 8:3 alias should not be described as a unique solution.
 const candidates=[0,1,2].map(integer=>{
  const x=(integer+a)*sensitivities[0],residual=x/sensitivities[1]-b;
  return {x,integer,error:Math.abs(residual-Math.round(residual))};
 });
 const best=candidates.reduce((left,right)=>left.error<right.error?left:right);
 return {...best,candidates,shifts};
}
export const streak=Array.from({length:241},(_,k)=>{
 const time=lerp(traceStart,traceEnd,k/240),rows=[0,1].map(j=>sampleVisar(speed(time),j,k));
 return {time,rows,...invertVisar(rows)};
});
export const probeAt=fs=>({fs,offset:.299792458*fs,weight:Math.exp(-4*Math.LN2*(fs/7)**2)});
export const edge=3.386,molar=40.078+28.085+3*15.999;
export const density=a=>molar/(.602214076*a**3);
export const degrees=(h2,a=edge)=>2*Math.asin(lambda*Math.sqrt(h2)/(2*a))/rad;
export const powder=[[1,1,0],[1,1,1],[2,0,0],[2,1,1],[2,2,0],[3,1,0]].map(([h,k,l],j)=>{
 const m=h*h+k*k+l*l;
 return {id:[h,k,l].join(''),m,q:degrees(m),weight:[.94,.41,.77,.55,.34,.17][j]};
});
export const scatter=(q,phi=0)=>turn(D,turn(V,H,phi*rad),q*rad);
export function hit(q,phi=0){
 const dir=scatter(q,phi),length=R/dot(dir,B);
 return {x:length*dot(dir,H),y:length*dot(dir,U),p:shift(P,dir,length)};
}
export const thetaAt=(x,y)=>Math.acos((R*Math.cos(angle)-y*Math.sin(angle))/Math.hypot(x,y,R))/rad;
export const phiAt=(x,y)=>Math.atan2(x,R*Math.sin(angle)+y*Math.cos(angle))/rad;
const w=(x,s)=>Math.exp(-.5*(x/s)**2);
export function intensity(q,phi,crystal=1){
 const diffuse=18+(.18+1-crystal)*(74*w(q-31,4.5)+34*w(q-54,6.1));
 const radial=powder.reduce((v,p)=>v+p.weight*w(q-p.q,.274),0);
 const fluct=1+.19*Math.sin(.87*phi+q*.21)+.09*Math.cos(phi*1.48);
 const signal=diffuse+850*crystal*radial*fluct;
 return Math.max(0,Math.round(signal+Math.sqrt(signal)*.92*Math.sin(phi*9.27+q*47.61)));
}
const bins=581,rows=240,cols=280;
export function integrate(amount=1){
 // Accumulate flat-panel pixel intensities in 0.1 degree scattering-angle bins.
 const line=Array.from({length:bins},(_,j)=>({q:14+j*.1,I:0,n:0}));
 const frame=new Uint16Array(rows*cols);
 for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++,k++){
  const x=width*((i+.5)/cols-.5),y=height*((j+.5)/rows-.5);
  const q=thetaAt(x,y),p=phiAt(x,y);if(q<14||q>72)continue;
  const peak=intensity(q,p,amount),cell=line[Math.round((q-14)*10)];
  cell.n++;cell.I+=peak;frame[k]=peak;
 }
 for(const a of line)if(a.n)a.I/=a.n;
 return {line,frame};
}
let cached;
export function recover(){
 if(cached)return cached;
 const ordered=integrate(1),glass=integrate(0),{line}=ordered,candidates=[];
 for(let j=1;j<line.length-1;j++)if(line[j].I>122&&line[j].I>line[j-1].I&&line[j].I>=line[j+1].I)candidates.push(j);
 const accepted=[];
 for(const j of candidates.sort((a,b)=>line[b].I-line[a].I)){
  if(!accepted.some(i=>Math.abs(i-j)<17))accepted.push(j);
 }
 // The selected cubic indexing is a hypothesis. Peak centres are measured
 // from the frame rather than taken from the generating lattice parameter.
 const peaks=accepted.sort((a,b)=>a-b).map((j,i)=>{
  let weight=0,total=0;
  const region=line.slice(j-9,j+10),floor=Math.min(...region.map(p=>p.I));
  for(const {q,I}of region){const a=I-floor;weight+=a;total+=a*q;}
  const q=total/weight,d=lambda/(2*Math.sin(q*rad/2)),{m,id}=powder[i];
  return {q,d,id,m,a:d*Math.sqrt(m),I:line[j].I};
 });
 const A=peaks.reduce((v,p)=>v+p.m*p.m,0),B=peaks.reduce((v,p)=>v+p.m/(p.d*p.d),0);
 const a=Math.sqrt(A/B);
 return cached={ordered,glass,peaks,a,rho:density(a)};
}
export const SA={E,lambda,X,Y,Z,D,H,V,N,T,U,B,P,S,C,end,R,width,height,a,b,v,h,mirrors,rows,cols};
export const endStages=["saPulse","saFront","saWindow","saMirror","saBypass","saReturn","saSlit","saMonitor","saAttenuate","saHall","saBridge","saFocusV","saFocusH","saChamber","saStack","saDrive","saAblate","saWave","saReturnLight","saFringes","saVelocity","saTime","saAmorphous","saOrder","saCell","saProbe","saPlanes","saCone","saPanel","saCalibrate","saCollect","saIndex","saEdge","saDensity","saCompare","saRelease"];

const up=unit([-.26,.79,1]),side=unit([-.16,.26,1]),corner=unit([.54,.44,1]),steep=unit([.1,.98,.14]),
 flat=unit([-.04,.023,1]),rear=unit([-.8,.56,.43]),angleView=unit([-.44,.53,.89]),
 targetLook=unit(add(V,mul(T,.38))),cellLook=unit(add(V,add(mul(T,.63),mul(N,-.44)))),face=mul(B,-1);
const rails=[
 [4,2.2,up],[26,5,side],[38,.712,corner],[56,2.5,side],
 [58.46,1.36,flat],[61.66,1.16,corner],[64.15,1.35,flat],
 [69.5,.58,angleView],[77,.92,side],[88,2.4,corner],
 [160,9.68,up],[258.68,2.04,side],[260.173,.749,side],[260.61,.863,steep],
 [C,.722,angleView],[C,.00042,targetLook],[C,.00037,targetLook],[C,.000177,targetLook],
 [C,.000129,targetLook],[C,.00026,cellLook],[C,.000285,targetLook],[C,.00027,targetLook],
 [C,.000127,targetLook],[C,.00000152,cellLook],[C,.00000143,cellLook],[C,.00000049,cellLook],
 [C,.000135,targetLook],[C,.000267,angleView],[C+.082,.312,side],[end,.442,face],
 [end,.424,face],[end,.424,face],[end,.419,face],[end,.419,face],[end,.436,face],
 [end,.453,face],[end,.546,face]
];
const vias={
 0:[[.25,10,5.37],[.6,17,12.55]],
 1:[[.47,34,6.47],[.74,37,1.89]],
 2:[[.15,39.5,.334],[.44,45,8.71],[.77,53,5.67]],
 3:[[.51,a.s,1.25,flat]],4:[[.49,60.1,2.23]],5:[[.26,b.s,1.56,flat]],
 6:[[.45,66.6,3.51],[.77,69.45,.39]],7:[[.26,71.65,3.69],[.55,75.3,2.24]],
 8:[[.27,81,4.63],[.61,85,1.29]],
 9:[[.23,98,7.21],[.55,126,26],[.77,148,16]],
 10:[[.26,181,25],[.56,225,44],[.76,249,16]],
 11:[[.49,v.s,.74,flat]],12:[[.57,h.s,.684,steep]],
 13:[[.3,C-.185,.712,corner],[.69,C,.841,rear]],
 14:[[.35,C,.09,steep],[.67,C,.0032,targetLook]],
 18:[[.47,C,.00042,cellLook]],
 19:[[.56,C,.000249,targetLook]],21:[[.53,C,.000061,cellLook]],
 22:[[.49,C,.000011,cellLook]],25:[[.26,C,.000003,cellLook],[.66,C,.000028,steep]],
 27:[[.22,C+.00034,.00162],[.47,C+.003,.014],[.72,C+.023,.078]],
 28:[[.36,C+.15,.36,angleView],[.71,end,.501,rear]]
};
export const endEntry={focus:endPort(4),direction:up,distance:2.2};
export const endEnd={focus:S,direction:face,distance:.546};
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),A=rails[i],B=rails[i+1];
 const keys=[[0,...A],...(vias[i]||[]),[1,...B]].map(([w,x,d,u])=>[w,[x,0,0],Math.log(d),u||unit(mix(A[2],B[2],w))]);
 const cam=pose(f,keys),s=cam.focus[0],distance=Math.exp(cam.distance),focus=shift(along(s),N,.000034*ease(i+f,18,19)*(1-ease(i+f,21,21.44)));
 const probe=probeAt(i===21?lerp(-36,36,t):0),acquired=i===19||i===20;
 const cursor=(i===19?0:120)+Math.round(t*120);
 const time=i<16?-5:i===16?-5+3.4*t:i===17?-1.6+1.6*t:acquired?streak[cursor].time:probe.fs*1e-6;
 const record=acquired?streak[cursor]:estimate(speed(time)),velocity=record.x;
 const energy=i===22?8.8:i===23?lerp(8.8,pulse,t):pulse;
 const order=Math.min(5,Math.floor(f*6)),q=i===29?14+t*58:i===30?powder[3].q:powder[order].q;
 const crystal=i<23?0:i===23?t:i===34?ease(t,.2,.84):i===35?1-ease(t,.15,.78):1;
 return {stage,i,f,t,s,distance,focus,point:focus,direction:cam.direction,time,velocity,record,probe,
  energy,pressure:pressure(energy),order,q,crystal,front:time<0?lerp(-35.5,7.7,(time+5)/5):7.7};
}
