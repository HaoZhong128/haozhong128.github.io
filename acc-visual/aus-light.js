import {add,sub,mul,mix,unit,clamp,smooth,fraction,lerp} from './aus-time.js';
const pi=Math.PI,TAU=2*pi;
export const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const period=.022,periods=90,gamma=3030/.51099895,energy=18.5,harmonic=9,lambda=1.239841984/energy;
const K=Math.sqrt(2*(2*gamma**2*harmonic*lambda*1e-9/period-1));
export const IVU={period,periods,energy,gamma,harmonic,K,lambda,zero:1e6*Math.sqrt((1+K*K/2)/harmonic/periods)/gamma};
export function orbit(z){
 const k=TAU/period,edge=.99-Math.abs(z),p=z+.99;
 if(edge<=0)return {x:0,angle:0};
 const ramp=clamp(edge/period),a=smooth(ramp),da=-Math.sign(z)*6*ramp*(1-ramp)/period;
 return {x:.0045*a*Math.sin(k*p),angle:K/gamma*(a*Math.cos(k*p)+da/k*Math.sin(k*p))};
}
// At one chosen odd harmonic, add the phases from successive periods
// of a single electron. Angle is measured in microradians from the axis.
// Complex field sum at a fixed photon energy. Keep the phase, since
// taking sqrt(intensity) alone loses the sign and the zero crossings.
export function phasor(n,angle){
 const step=TAU*harmonic*(gamma*angle*1e-6)**2/(1+K*K/2);
 let re=0,im=0;
 const points=[[0,0]];
 for(let j=0;j<n;j++){
  re+=Math.cos(j*step);
  im+=Math.sin(j*step);
  points.push([re,im]);
 }
 return {step,angle,re,im,points,intensity:re*re+im*im};
}
export const fieldAt=(ray,phase)=>ray.re*Math.sin(phase)-ray.im*Math.cos(phase);
export function interference(n,angle){
 const a=pi*harmonic*(gamma*angle*1e-6)**2/(1+K*K/2);
 return Math.abs(Math.sin(a))<1e-12?n*n:(Math.sin(n*a)/Math.sin(a))**2;
}
const bragg=Math.asin(lambda/(2*.31356));
export const Z={mask:8.6,slits:11.7,hfm:15.5,a:19.5,b:19.97,monitor:30.5,ssa:31,helium:33.18,cus:34.20,ion:34.40,v:34.83,h:35.14,focus:35.5};
// Local beamline coordinates use the S05 tangent as +z. Angular excursions
// of the three grazing mirrors are enlarged. Crystal angles remain physical.
const dir=t=>[Math.sin(t),0,Math.cos(t)],horizontal=t=>[Math.cos(t),0,-Math.sin(t)];
const a=.054,tilt=.125,deflect=.116,flat=dir(a),diagonal=dir(a+2*bragg),right=horizontal(a);
const rising=add(mul(flat,Math.cos(tilt)),[0,Math.sin(tilt),0]);
const exit=add(mul(rising,Math.cos(deflect)),mul(right,-Math.sin(deflect)));
export const exitFrame=[unit(cross([0,1,0],exit)),null,exit];exitFrame[1]=cross(exit,exitFrame[0]);
const stations=[[0,dir(0)],[Z.hfm,flat],[Z.a,diagonal],[Z.b,flat],[Z.v,rising],[Z.h,exit]];
export function axis(z){
 let p=[0,0,0];
 for(const [i,[s,d]]of stations.entries()){
  const end=stations[i+1]?.[0]??Infinity;
  p=add(p,mul(d,Math.min(z,end)-s));if(z<=end)break;
 }
 return p;
}
export const approach=unit([-1,.43,-.05]);
const lastView=unit(add(add(mul(exitFrame[0],approach[0]),mul(exitFrame[1],approach[1])),mul(exitFrame[2],approach[2])));
export const sample=axis(Z.focus),crystal={angle:bragg,normal:unit(sub(flat,diagonal)),faces:[axis(Z.a),axis(Z.b)]};
export const optics=[
 [Z.hfm,dir(0),flat],[Z.a,flat,diagonal],[Z.b,diagonal,flat],[Z.v,flat,rising],[Z.h,rising,exit]
].map(([s,incoming,out])=>({s,centre:axis(s),incoming,out,along:unit(add(incoming,out)),normal:unit(sub(incoming,out))}));
const reflect=(p,o)=>sub(p,mul(o.normal,2*dot(o.normal,sub(p,o.centre))));
const intercept=(p,v,o)=>add(p,mul(v,dot(sub(o.centre,p),o.normal)/dot(v,o.normal)));
const bounce=(v,o)=>sub(v,mul(o.normal,2*dot(v,o.normal)));
const station=(p,o)=>o.s+dot(sub(p,o.centre),o.along);
const apertureScale=.000025;
// Mirror figures are represented by their illuminated tangent strips. For
// each source point, unfold the parallel crystals to locate its HFM image.
export function trace(i,j,k,e=energy){
 const offset=i*8,atSSA=add(axis(Z.ssa),add(mul(right,offset*apertureScale),[0,j*.00036,0]));
 const virtual=reflect(reflect(atSSA,optics[2]),optics[1]);
 const hit=add(optics[0].centre,add(mul(optics[0].along,k*.129),[0,j*.00036*Z.hfm/31,0]));
 const incident=unit(sub(virtual,hit)),c1=intercept(hit,incident,optics[1]);
 const c2=intercept(c1,bounce(incident,optics[1]),optics[2]);
 const through=unit(sub(atSSA,c2)),v=intercept(atSSA,through,optics[3]);
 // The first KB surface changes the vertical slope. The horizontal
 // distribution still expands from the secondary source until the other mirror.
 const target=reflect(sample,optics[4]),horiz=dot(through,right)/dot(through,flat);
 const vert=unit(sub(target,v)),vDir=unit(add(sub(vert,mul(right,dot(vert,right))),mul(right,horiz)));
 const h=intercept(v,vDir,optics[4]);
 const end=add(sample,add(mul(exitFrame[0],i*.0000005),mul(exitFrame[1],j/3*.0000005)));
 const points=[[0,0,0],hit,c1,c2,atSSA,v,h,end];
 const s=[0,station(hit,optics[0]),station(c1,optics[1]),station(c2,optics[2]),Z.ssa,station(v,optics[3]),station(h,optics[4]),Z.focus];
 const stop=Math.abs(k)>1.5?Z.mask:Math.abs(j)>3?Z.slits:e!==energy?s[2]:Math.abs(offset)>8?Z.ssa:Infinity;
 return {i,j,k,energy:e,offset,points,s,stop};
}
export const paths=[];
for(let j=-4;j<=4;j++)for(const k of [-2,-1,0,1,2]){
 for(let i=-5;i<=5;i++)if(Math.abs(k)<=1||i===0)paths.push(trace(i,j,k));
 if(Math.abs(k)<=1&&Math.abs(j)<=3)for(const e of [16.8,20.2])paths.push(trace(0,j,k,e));
}
export const selection=width=>paths.filter(p=>p.stop>=Z.ssa&&Math.abs(p.offset)<=width/2+1e-7);
export function ray(p,z,width=16){
 if(p.stop!==Z.ssa&&z>p.stop||z>Z.ssa&&Math.abs(p.offset)>width/2)return null;
 const j=p.s.findIndex((s,j)=>j>0&&s>=z);
 if(j<0)return p.points.at(-1);
 return mix(p.points[j-1],p.points[j],fraction(z,p.s[j-1],p.s[j]));
}
// Illustrative full widths in µm. The vertical beam is not focused by the
// HFM. The SSA is the horizontal object for a downstream KB image.
export function beam(z){
 const x=z<Z.hfm?lerp(80,780,z/Z.hfm):z<=31?lerp(780,80,fraction(z,Z.hfm,31)):z<Z.h?lerp(16,148,fraction(z,31,Z.h)):lerp(148,1,fraction(z,Z.h,Z.focus));
 const y=z<Z.v?lerp(12,193,z/Z.v):lerp(193,1,fraction(z,Z.v,Z.focus));
 return {x,y};
}
export function diodes(f){
 const u=1-smooth(fraction(f,0,.92)),dx=.56*u*Math.cos(f*5.5),dy=-.36*u*Math.cos(f*4.8);
 const values=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,y])=>(1+x*dx)*(1+y*dy)/4);
 return {values,dx:values[1]+values[3]-values[0]-values[2],dy:values[0]+values[1]-values[2]-values[3]};
}
const ease=(f,a,b)=>smooth(fraction(f,a,b));
export function lightState(stage,f){
 let focus,z,distance,d=[-1,.52,.13],width=80,n=0;
 const qbpm=diodes(stage==='readBPM'?f:1);
 if(stage==='ivu'){
  const a=ease(f,0,.35);
  z=lerp(-1.12,-.96,a)+.31*fraction(f,.35,1);distance=lerp(3.14,.252,a);
  focus=axis(lerp(0,z,a));d=[-1,.58+2*a,.09];
 }else if(stage==='phasing'){
  z=lerp(-.65,.99,f);n=Math.round(90*fraction(z,-.99,.99));
  distance=lerp(.71,1.28,smooth(f));focus=axis(z+.155);d=[-1,2.26,.08];
 }else if(stage==='front'){
  z=lerp(.99,14.9,smooth(f));const lift=Math.sin(pi*f)**2;
  focus=axis(z);distance=1.28+lift*10.5+smooth(f)*.8;d=[-1,1.6,.16];
 }else if(stage==='hfm'){
  z=lerp(14.9,18.93,smooth(f));distance=2.08-1.23*ease(f,0,.23)+1.95*ease(f,.36,.72);
  focus=axis(z);d=[-.005,2,.0006];
 }else if(stage==='mono'){
  z=f<.63?lerp(18.93,20.29,smooth(f/.63)):lerp(20.29,30.5,ease(f,.63,1));
  const lift=Math.sin(pi*fraction(f,.63,1))**2;
  focus=axis(f<.63?lerp(19.41,20.29,smooth(f/.63)):z);
  distance=lerp(2.8,1.44,ease(f,0,.21))+lift*9.8-1.16*ease(f,.86,1);
  // Turn around the vertical gently even when directly above the crystals.
  const swing=ease(f,.64,.975),az=lerp(Math.atan2(-.005,.0006),Math.atan2(.28,-1)-TAU,swing);
  const polar=lerp(.00215,Math.atan2(Math.hypot(.28,1),.19),swing);
  d=[Math.sin(az)*Math.sin(polar),Math.cos(polar),Math.cos(az)*Math.sin(polar)];
 }else if(stage==='readBPM'){
  z=30.5;focus=axis(z);d=[.28,.19,-1];distance=.28-.134*ease(f,.03,.35);
 }else if(stage==='ssa'){
  z=30.5+.5*ease(f,0,.26);width=80-64*ease(f,.3,.94);
  focus=axis(z);distance=.146+.51*Math.sin(pi*fraction(f,0,.3))**2-.093*ease(f,.2,.4);d=[.19,.11,-1];
 }else if(stage==='kb'){
  width=16;
  const travel=ease(f,0,.49),reflect=ease(f,.49,1);
  z=f<.49?lerp(31,34.66,travel):lerp(34.66,35.5,reflect);
  focus=axis(z);distance=.053+.61*travel+3.8*Math.sin(pi*travel)-.383*reflect;
  d=mix(mix([.19,.11,-1],[-1,.58,.27],ease(f,0,.32)),lastView,ease(f,.84,1));
 }else throw new RangeError(stage);
 const profile=beam(z);if(stage==='kb'&&z===Z.ssa)profile.x=width;
 const fields=stage==='phasing'?[0,IVU.zero,IVU.zero*1.29].map(a=>phasor(n,a)):null;
 return {stage,f,z,n,fields,focus,distance,direction:unit(d),width,qbpm,accepted:selection(width).length,profile,angle:orbit(z).angle};
}
