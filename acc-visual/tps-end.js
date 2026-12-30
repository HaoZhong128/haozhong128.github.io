// TPS 19A1 · powder diffraction, two interleaved MYTHEN positions and calibrated profile analysis.
import {TAU,rad,unit,add,sub,mix,mul,ease,lerp,clamp,pose} from './tps-time.js';
export const dot=(a,b)=>a.reduce((v,x,j)=>v+x*b[j],0);
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
export const angle=(a,b,q)=>add(mul(a,Math.cos(q)),mul(b,Math.sin(q)));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],mirrors=[];
const energy=16,lambda=12.39841984/energy,theta=Math.asin(lambda/(2*5.43102/Math.sqrt(3))),offset=.025;
function mirror(id,x,d1){
 const m=mirrors.at(-1),d=m?.out||X,p=add(m?.p||[0,0,0],mul(d,(x-(m?.x||0))/d[0]));
 const t=unit(add(d,d1)),n=unit(sub(d1,d)),v={id,x,p,d,t,n,out:d1};
 mirrors.push(v);return v;
}
const c1=mirror('Si-1',25,angle(X,Y,2*theta)),c2=mirror('Si-2',25+offset/Math.tan(2*theta),X);
// NSRRC Fig. 2.30. Downstream HCM is inboard (local +z in the clockwise TPS ring).
const hc=mirror('HCM',28.05,angle(X,Z,.005)),hf=mirror('HFM',28.95,X);
const stations={mask:21.6,collimator:22.07,filters:22.6,window:22.8,s1:23.12,scr1:23.55,dcm:25,shield:26.16,s2:26.7,scr2:27.115,hcm:28.05,hfm:28.95,s3:31,scr3:31.415,shutter:32.05};
const C=46,D=hf.out,H=unit(cross(D,Y)),V=cross(H,D);
const previous=x=>{for(let j=3;j>=0;j--)if(x>=mirrors[j].x)return mirrors[j];};
export function endPort(x){
 const m=previous(x);return m?add(m.p,mul(m.out,(x-m.x)/m.out[0])):[x,0,0];
}
export const endPath={at:endPort,dir:x=>previous(x)?.out||X,C,end:C+1,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
const P=endPort(C),card=add(add(add(P,mul(D,.57)),mul(V,.423)),mul(H,.355));
const ref=4.156826,calibration=.016,base=6.708,pitch=.00005,channels=1280,L=.7615,sep=5,modules=18;
export const TPS={X,Y,Z,D,H,V,C,P,energy,lambda,theta,offset,c1,c2,hc,hf,stations,mirrors,card,ref,calibration,base,pitch,channels,L,sep,modules};
export const scattering=(b,phi=0)=>angle(D,angle(V,H,phi),b*rad);
export const point=(b,r=L,phi=0)=>add(P,mul(scattering(b,phi),r));
export const center=(j,p=0)=>base+sep*(j+p/2);
export const strip=(j,k,p=0)=>center(j,p)+Math.atan(pitch*(k-(channels-1)/2)/L)/rad;
export const position=(j,k,p=0)=>{
 const q=center(j,p)-calibration;
 return add(point(q),mul(angle(V,mul(D,-1),q*rad),(k-(channels-1)/2)*pitch));
};
export const spacing=(a,h)=>a/Math.hypot(...h);
export const bragg=(a,h)=>2*Math.asin(lambda/(2*spacing(a,h)))/rad;
const reference=['100','110','111','200','210','211','220','300','310','311','222','321','400','410','411','420','422','510'];
const sample=['111','220','311','400','331','422','511','440','531','620','533','444','711','642'];
const config={a:5.432,Lnm:68,strain:.00068,K:.9,zero:calibration};
export const PW={reference,sample,config};
export const inst=b=>Math.hypot(.0194,.018*Math.tan(.5*b*rad));
export function width(b,config){
 const {K,Lnm,strain}=config,t=b*rad/2;
 return Math.hypot(inst(b),K*lambda/(10*Lnm*Math.cos(t)*rad),4*strain*Math.tan(t)/rad);
}
export function profile(isRef=false,settings=config){
 const {a,zero}=settings;
 const lines=(isRef?reference:sample).map((s,j)=>{
  const h=s.split('').map(Number),theta=bragg(isRef?ref:a,h),b=theta+zero;
  const w=isRef?inst(theta):width(theta,settings),peak=13000*(.61+.39*Math.cos(j*2.34)**2)/(1+j*.18);
  return {h,key:s,b,w,peak};
 });
 const frames=[0,1].map(p=>{
  const frame=[];
  for(let j=0;j<modules;j++)for(let k=0;k<channels;k++){
   const x=strip(j,k,p);
   let signal=0;
   for(const m of lines)if(Math.abs(x-m.b)<m.w*3)signal+=m.peak*Math.exp(-4*Math.LN2*((x-m.b)/m.w)**2);
   const n=Math.round(83+signal+.74*Math.sqrt(signal+83)*Math.cos(k*7.731+j*4.127+p*1.673));
   frame.push({p,j,k,x,n});
  }
  return frame;
 });
 return {frames,lines};
}
function linear(points){
 const n=points.length,s=points.reduce((m,[x,y])=>[m[0]+x,m[1]+y,m[2]+x*x,m[3]+x*y],[0,0,0,0]);
 const [x,y,xx,xy]=s,m=(n*xy-x*y)/(n*xx-x*x);
 return {m,b:(y-m*x)/n};
}
export function peak(frame,b){
 const q=frame.filter(p=>Math.abs(p.x-b)<.44),max=q.reduce((m,p)=>m.n>p.n?m:p);
 const rows=q.filter(p=>p.n>83+(max.n-83)*.117);
 // Least squares in log intensity after subtraction of the simulated dark level.
 let x1=0,x2=0,x3=0,x4=0,s0=0,s1=0,s2=0;
 for(const p of rows){
  const u=p.x-max.x,v=Math.log(p.n-83);
  x1+=u;x2+=u*u;x3+=u**3;x4+=u**4;s0+=v;s1+=u*v;s2+=u*u*v;
 }
 const n=rows.length,A=x2-x1*x1/n,B=x3-x2*x1/n,C=x4-x2*x2/n,E=s1-x1*s0/n,F=s2-x2*s0/n;
 const d=A*C-B*B,t=(E*C-F*B)/d,m=(F*A-E*B)/d;
 return {x:max.x-t/(2*m),w:Math.sqrt(-4*Math.LN2/m),height:Math.exp((s0-x1*t-x2*m)/n-t*t/(4*m)),top:max,trace:q.sort((a,b)=>a.x-b.x)};
}
export function calibrate(run){
 const merged=run.frames.flat();
 const peaks=reference.map(s=>{
  const h=s.split('').map(Number),b=bragg(ref,h),p=peak(merged,b);
  return {...p,h,key:s,b,delta:p.x-b};
 });
 const zero=peaks.reduce((m,p)=>m+p.delta,0)/peaks.length;
 const correction=linear(peaks.map(p=>[Math.tan(p.b*rad*.5)**2,p.w*p.w]));
 return {peaks,zero,correction};
}
export function infer(run,cal){
 const merged=run.frames.flat(),{zero,correction}=cal;
 const peaks=sample.map(s=>{
  const h=s.split('').map(Number),q=bragg(5.431,h),p=peak(merged,q);
  const b=p.x-zero,theta=b*rad*.5,d=lambda/(2*Math.sin(theta)),a=d*Math.hypot(...h);
  const instrument=Math.sqrt(correction.b+correction.m*Math.tan(theta)**2);
  const net=Math.sqrt(Math.max(0,p.w**2-instrument**2))*rad;
  return {...p,key:s,h,b,d,a,instrument,net,X:(4*Math.sin(theta))**2,Y:(net*Math.cos(theta))**2};
 });
 const used=peaks.slice(0,-2),check=peaks.slice(-2);
 const a=used.reduce((v,q)=>v+q.a,0)/used.length,fit=linear(used.map(q=>[q.X,q.Y]));
 const Lnm=.9*lambda/(10*Math.sqrt(fit.b)),strain=Math.sqrt(fit.m);
 const predict=p=>Math.hypot(p.instrument,Math.sqrt(fit.b+fit.m*p.X)/(Math.cos(.5*p.b*rad)*rad));
 const rms=Math.sqrt(check.reduce((sum,p)=>sum+(predict(p)-p.w)**2,0)/check.length);
 return {peaks,used,check,a,fit,Lnm,strain,predict,rms};
}
let cache;
export function result(){
 if(!cache){const cal=calibrate(profile(true)),sample=profile();cache={cal,...infer(sample,cal)};}
 return cache;
}

export const endStages=["pdSource","pdAperture","pdFilter","pdWindow","pdS1","pdDCM","pdOffset","pdS2","pdHCM","pdHFM","pdTravel","pdCircle","pdReference","pdSpin","pdGrains","pdBragg","pdCone","pdStrip","pdCoverage","pdReferenceFit","pdZero","pdResolution","pdSwap","pdSilicon","pdMissing","pdShift","pdMerge","pdProfile","pdPeak","pdSpacing","pdLattice","pdDomain","pdStrain","pdRemove","pdLinear","pdSize","pdSlope","pdValidate","pdClose"];
const up=unit([-.26,.79,1]),side=unit([-.19,.18,1]),over=unit([-.12,1,.18]),open=unit([-.67,.123,1]);
const mid=point(43,.365),gap=point(bragg(config.a,[1,1,1])),tip=point(bragg(ref,[1,0,0]));
const rails=[
 [4,2.2,up],[21.249,1.97,up],[22.348,1.128,side],[22.703,.518,side],[22.934,.554,side],[24.68,1.15,side],
 [25.05,.344,Z],[25.478,.918,side],[27.499,1.72,up],[28.5,1.53,over],[29.409,1.36,over],
 [mid,2.35,up],[P,.53,side],[P,.094,side],[P,.021,H],[P,.0095,H],[P,.021,H],
 [point(10.7,.45),1.01,open],[tip,.125,side],[mid,1.96,H],[card,.479,Z],[card,.451,Z],[card,.483,Z],
 [P,.513,side],[point(14.19,.41),1.068,side],[gap,.165,open],[gap,.184,open],[card,.482,Z],
 [card,.483,Z],[card,.48,Z],[card,.469,Z],[card,.455,Z],[card,.482,Z],[card,.464,Z],[card,.467,Z],
 [card,.47,Z],[card,.486,Z],[card,.486,Z],[card,.473,Z],[mid,2.36,up]
];
const vias={
 0:[[.51,12.4,12.51],[.805,19.71,5.27]],1:[[.39,21.60,.745],[.745,22.07,.89]],2:[[.49,22.6,.425]],3:[[.49,22.8,.463]],
 4:[[.29,23.12,.711],[.61,23.55,1.232]],5:[[.55,25,.26]],6:[[.49,c2.p,.428]],7:[[.31,26.16,1.621],[.62,26.7,.711],[.81,27.115,.98]],8:[[.46,28.05,1.073,over]],
 9:[[.55,28.95,1.079,over]],10:[[.128,31,2.37],[.261,32.05,3.46],[.57,38,13,up],[.84,44.3,5.17,up]],
 11:[[.54,mid,2.38]],12:[[.45,P,.197]],13:[[.53,P,.039]],16:[[.24,P,.16],[.72,point(10.7,.303),1.03]],
 17:[[.53,tip,.452]],18:[[.46,point(28,.661),1.11]],19:[[.43,mix(mid,card,.53),1.123]],
 22:[[.41,mid,1.87]],23:[[.32,P,.148]],24:[[.46,gap,.336]],26:[[.43,mix(gap,card,.38),.759]],
 38:[[.53,mix(card,mid,.59),1.22]]
};
export const endEntry={focus:endPort(4),distance:2.2,direction:up};
export const endEnd={focus:mid,distance:2.36,direction:up};
function camera(i,f){
 const a=rails[i],b=rails[i+1];
 const keys=[[0,...a],...(vias[i]||[]),[1,...b]].map(([u,x,d,t])=>[u,typeof x==='number'?endPort(x):x,Math.log(d),t||unit(mix(a[2],b[2],u))]);
 const q=pose(f,keys),focus=q.focus,s=focus[0];
 return {s,focus,point:focus,direction:q.direction,distance:Math.exp(q.distance)};
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),data=result(),cam=camera(i,f);
 const std=i<22||i===22&&t<.5,A=std?data.cal.peaks:data.peaks;
 const j=i===19||i===20||i===21||i===27?Math.round(t*(A.length-1)):
         i===30||i===33||i===34?Math.round(t*11):i===32?Math.round(t*13):i===37?12+Math.round(t):0;
 const peak=A[j];
 const step=i<18?0:i===18?ease(f,.15,.86):i<22?1:i===22?1-ease(f,.1,.89):i<25?0:i===25?ease(f,.15,.86):1;
 const swapping=i===22,moving=step>0&&step<1;
 const exposure=swapping||moving?'hold':step===1?'B':'A';
 return {stage,i,f,t,...cam,data,std,j,peak,step,exposure,swapping,moving};
}

