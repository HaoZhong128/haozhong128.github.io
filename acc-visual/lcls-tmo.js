// Local x runs east along the SXR exit tangent, y up and −z north.
// SLAC NEH 1.1 layout, Walter et al. (2022), figs 2–4, Li et al.
// (2018), figs 3 and 6. Non-optical FEE positions are illustrative.
import {TAU,unit,add,sub,mul,clamp,ease,mix,lerp,pose} from './lcls-time.js';
export const tmoStages=['tmoMonitor','tmoAttenuate','tmoRatio','tmoTurn','tmoSlit','tmoVacuum','tmoKBH','tmoKBV',
 'tmoWaist','tmoBore','tmoStack','tmoJet','tmoIonize','tmoShell','tmoExtract','tmoLens','tmoConverge','tmoMcp',
 'tmoPhosphor','tmoCamera','tmoAccumulate','tmoProject','tmoCalibrate','tmoRecover'];
const axis=[1,0,0],up=[0,1,0],north=[0,0,-1],mirrors=[];
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const atX=(p,d,x)=>add(p,mul(d,(x-p[0])/d[0]));
function bend(id,x,angle,side,L){
 const prev=mirrors.at(-1),d=prev?.out||axis,p=atX(prev?.p||[0,0,0],d,x);
 const h=unit(cross(d,up)),v=unit(cross(h,d)),plane=side==='N'?mul(h,-1):side==='U'?v:mul(v,-1);
 const out=add(mul(d,Math.cos(angle*2)),mul(plane,Math.sin(angle*2)));
 mirrors.push({id,x,angle,L,p,d,out,n:unit(sub(out,d)),t:unit(add(d,out)),side});
}
bend('M1K4',89.6,.012,'N',.75);
bend('M2K4',103.4,.014,'N',.6);bend('M3K4',104,.014,'U',.6);
bend('M4K4',110.1,.021,'D',.36);bend('M5K4',110.7,.021,'N',.36);
function previous(x){for(let i=4;i>=0;i--)if(x>=mirrors[i].x)return mirrors[i];}
export function tmoPort(x){const m=previous(x);return m?atX(m.p,m.out,x):[x,0,0];}
export const tmoPath={at:tmoPort,dir:x=>previous(x)?.out||axis,C:113.6,mirrors};
export const tmoExit=tmoPort(tmoPath.C);
const ip=105.8,ip2=111.5,centre=tmoPort(ip),out=mirrors[2].out,H=unit(cross(out,up)),V=unit(cross(H,out));
// In the spectrometer, use mm in the beam basis. Photon propagation +a.
export const local=(a,h=0,v=0)=>add(centre,mul(add(mul(out,a),add(mul(H,h),mul(V,v))),.001));
const silver=local(-168),sensor=local(-55.75),screen=local(-62),camera=local(-168,202);
const holes=[4,4,4,35,40,45,50,55,60,65,70,75,75,75];
const photon=480,binding=21.56454,E=photon-binding,lambda=1239.841984/photon;
const beta=1.3,scale=500/38**2,rim=Math.sqrt(E/scale),p0=Math.sqrt(E/13.605693);
export const radiusToE=r=>scale*r*r;
export function spot(x,j){
 const m=mirrors[1+j].x,w=.004;
 return Math.hypot(.000020,w*(x<=m?1:(ip-x)/(ip-m)));
}
export const gasDepth=x=>1.25*clamp((x-71)/6);
export const pass=x=>Math.exp(-gasDepth(x));
// Orthographic projection of a thin dipole shell. The synthetic response
// broadens the energy scale by 10% FWHM. A physical blind bore is applied.
let seed=331701;
function random(){seed=seed*16807%2147483647;return seed/2147483647;}
const gaussian=()=>Math.sqrt(-2*Math.log(random()))*Math.cos(TAU*random());
function sample(u,phi,blur=1){
 const a=Math.sqrt(1-u*u),r=rim*a*blur,h=r*Math.cos(phi),v=r*Math.sin(phi);
 return {u,phi,r,h,v,transverse:radiusToE(r),hit:local(-55.75,h,v),flash:local(-62,h,v)};
}
const reference=sample(.45,.52);
export const frames=[];
while(frames.length<2400){
 const u=random()*2-1,phi=random()*TAU,cos2=(1-u*u)*Math.cos(phi)**2;
 if(random()*(1+beta)>1+beta*(3*cos2-1)/2)continue;
 const q=sample(u,phi,Math.sqrt(Math.max(.01,1+gaussian()*.10/2.35482)));
 if(q.r>=3&&q.r<40)frames.push(q);
}
export const eventAt=i=>i===0?reference:frames[(i-1)%frames.length];
// Kinematic interpolation to a first-order velocity focus. A short forward
// excursion turns the electron around before the repeller. No voltage fit.
export function flightAt(q,t,offset=0){
 const w=clamp(t),u=q.u,turn=1.25*rim*u*w*(1-w)**5;
 const x=offset*1000*(1-w)**2+turn-55.75*w*w*(1.5-.5*w);
 const r=w*(1.25-.25*w);
 return local(x,q.h*r,q.v*r);
}
const norm=arr=>{const sum=arr.reduce((a,b)=>a+b,0);return arr.map(x=>x/(sum||1));};
export function histogram(n){
 const a=Array(37).fill(0);
 for(let i=0;i<n;i++)a[Math.floor(frames[i].r)-3]++;
 return a;
}
// Integrate the azimuthally averaged dipole law over the two longitudinal
// branches. Fold in the same resolution kernel, binning and bore as the data.
export function projectedBins(energy){
 const cdf=u=>(1+beta/4)*u-beta/4*u**3,counts=Array(37).fill(0);
 for(let k=-32;k<=32;k++){
  const z=k/8,R2=energy*(1+z*.10/2.35482)/scale,g=Math.exp(-z*z/2);
  let prev=cdf(Math.sqrt(Math.max(0,1-9/R2)));
  for(let j=0;j<37;j++){
   const next=cdf(Math.sqrt(Math.max(0,1-(4+j)**2/R2)));
   counts[j]+=g*(prev-next);prev=next;
  }
 }
 return norm(counts);
}
const models=Array.from({length:141},(_,i)=>projectedBins(360+i));
export function fit(counts){
 const obs=norm(counts);
 const scores=models.map(model=>model.reduce((e,x,j)=>e+(Math.sqrt(x)-Math.sqrt(obs[j]))**2,0));
 const at=scores.indexOf(Math.min(...scores));return {E:360+at,scores,obs,model:models[at]};
}
const recovered=fit(histogram(frames.length));
const electrodes=holes.map((diameter,i)=>({diameter,a:17.5-5*i}));
// The image of a side-view lens in the tilted silver mirror lies on
// axis at −300 mm. Reflect the object ray at a+h=−168 mm.
const lens=local(-168,132),fraction=(106+reference.h)/(238+reference.h);
const readout=[reference.flash,mix(reference.flash,local(-300),fraction),lens,
 local(-168+reference.h*70/238,202,-reference.v*70/238)];
export const TMO={ip,ip2,centre,H,V,out,sensor,screen,camera,silver,holes,photon,lambda,binding,E,beta,scale,rim,p0,recovered,
 electrodes,readout,lens,gmd1:69,gas:[71,77],gmd2:79.5,slit:93.55,pass:pass(80),rate:60,group:100};
const onset=[-.27,.75,1],oblique=[-.38,.43,1],top=[-.25,1,-.56],side=[-.25,.23,1],diagonal=[-.76,.38,.65],face=mul(out,-1);
const look=(focus,distance,direction=side)=>[focus,distance,direction];
const xRef=[65,69.55,77.45,80.45,90.8,94.35,102.78,103.72,104.40,105.555,105.723,105.7988];
const views=[
 [8,onset],[2.12,oblique],[4.08,oblique],[2.15,oblique],[2.54,top],[1.22,top],[1.93,oblique],[.91,top],[1.08,side],[.46,side],[.193,oblique],[.085,side]
].map(([d,v],i)=>look(tmoPort(xRef[i]),d,v));
views.push(look(centre,.068,side),look(centre,.017,oblique),look(centre,.038,diagonal),look(local(-6),.060,side),
 look(local(-27),.139,side),look(local(-40),.129,oblique),look(reference.hit,.013,side),look(reference.flash,.022,diagonal),
 look(local(-138,66),.395,oblique),look(screen,.143,face),look(screen,.140,face),look(screen,.146,face),look(screen,.151,face));
const cameraView=([focus,distance,direction])=>({focus,distance,direction:unit(direction)});
export const tmoEntry=cameraView(views[0]),tmoEnd=cameraView(views.at(-1));
export function tmoState(stage,f){
 const i=tmoStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);
 const t=ease(f),a=views[i],b=views[i+1];
 const progress=(j,start=0,end=1)=>i<j?0:i===j?ease(f,start,end):1;
 let x=ip,cam;
 if(i<11){
  const knots=i===0?[[.46,68.28,2.86],[.79,69.08,1.09]]:i===1?[[.25,70.93,3.18],[.56,73.92,7.63],[.9,76.84,3.49]]:
   i===2?[[.61,79.43,1.15]]:i===3?[[.34,87.87,5.2],[.65,89.46,1.56],[.79,89.87,.96]]:
   i===4?[[.63,93.46,.81]]:i===5?[[.31,98,6.23],[.64,101.52,2.76],[.82,102.16,1.12]]:
   i===6?[[.53,103.38,.71]]:i===7?[[.39,103.95,.74],[.65,104.14,.72]]:
   i===8?[[.44,105.12,1.05],[.78,105.43,.51]]:i===9?[[.44,105.632,.108],[.78,105.713,.14]]:
   [[.24,105.740,.095],[.5,105.752,.073],[.82,105.785,.071]];
  const k=[[0,xRef[i],a[1],a[2]],...knots.map(([u,r,d])=>[u,r,d,i===3||i===6?unit(top):unit(mix(a[2],b[2],u))]),[1,xRef[i+1],b[1],b[2]]];
  cam=pose(f,k.map(([u,r,d,dir])=>[u,[r,0,0],d,dir]));
  x=cam.focus[0];cam.focus=tmoPort(x);
 }else{
  x=i===11?lerp(xRef[11],ip,t):ip;
  let key=[];
  if(i===11)key=[[.36,...look(local(0,0,12),.129,oblique)]];
  if(i===14)key=[[.46,...look(centre,.027,side)]];
  if(i===16)key=[.22,.52,.8].map((u,j)=>[u,...look(flightAt(reference,ease(u)),[.028,.048,.032][j],j===0?side:oblique)]);
  if(i===17)key=[[.38,...look(mix(local(-39),reference.hit,.8),.092,oblique)],[.77,...look(reference.hit,.024,side)]];
  if(i===19)key=[[.21,...look(local(-94,17),.184,side)],[.46,...look(silver,.212,oblique)],[.79,...look(local(-168,169),.175,diagonal)]];
  if(i===20)key=[[.3,...look(local(-121,30),.316,diagonal)],[.63,...look(screen,.152,face)]];
  cam=pose(f,[[0,...a],...key,[1,...b]]);
 }
 const flight=i<14?0:i===14?.28*t:i===15?.28+.72*t:1;
 const converge=progress(16),gain=progress(17,.47,.99),light=progress(18,.1,.9),read=progress(19,.04,.88);
 const written=i<20?0:i===20?Math.min(frames.length,Math.floor(progress(20,.13,.96)*24)*100):frames.length;
 const tilt=progress(21)*Math.PI*.49,projected=sample(Math.sin(tilt),.52);
 const radius=i===22?lerp(3,rim,t):projected.r;
 const trial=i===23?Math.round(376+(recovered.E-376)*progress(23,.05,.85)):recovered.E;
 const point=i<=12?tmoPort(x):i<=15?flightAt(reference,flight):i===16?flightAt(reference,converge):i===17?reference.hit:i<=19?reference.flash:screen;
 return {stage,i,f,t,x,...cam,point,flight,converge,gain,light,read,written,projected,radius,trial,model:models[trial-360],
  target:reference,bins:histogram(written),transmission:pass(x),depth:gasDepth(x),ion:progress(12,.27,.55),
  shell:progress(13,.04,.86),aperture:lerp(8,4,progress(4,.1,.62)),width:spot(x,0),height:spot(x,1)};
}
