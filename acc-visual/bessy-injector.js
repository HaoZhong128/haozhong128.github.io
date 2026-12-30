// The distances follow Kramer figs. 3.2-3.3. See also Atkinson et al.
// THPC108, WEPOW007 and the pre-injector design WEPEA009.
import {BO,LTB,lin} from './bessy-track.js';
import {add,sub,mul,unit,lerp,smooth,clamp,fraction} from './bessy-time.js';
const pi=Math.PI,c=.000299792458; // metres per ps
const ease=(x,a,b)=>smooth(fraction(x,a,b));
const pb=[{s:.650,mhz:499.625,kv:25,scale:.6},{s:.995,mhz:2997.75,kv:10,scale:.21}];
// One half wave between the standing-wave accelerating gaps. Coupling
// nodes lie halfway between those gaps. Use the two design entrance betas.
function make(kind,a,b,n){
 const sw=kind==='standing',beta=i=>!sw||i>1?1:i?.90:.78;
 const pitch=(b-a)/(sw?n-.32:n),cells=[];
 let z=a;
 for(let i=0;i<n;i++){
  const ds=pitch*beta(i);
  cells.push({s:z+ds/2,ds,beta:beta(i),r:sw?.0135:lerp(.0112,.008,i/(n-1))});z+=ds;
 }
 return {kind,a,b,pitch,cells};
}
const sw=make('standing',1.2985,2.5025,22),tw=make('travelling',3.6,7.07,96);
const q=[.057,.287,.517,1.550,3.354,3.653,4.195,5.754,5.954,7.753,7.953,8.154,11.552,11.752,11.952,12.852,13.052,13.751,14.301,14.451,15.200,15.700,16.200].map((s,i)=>({s,on:![9,11,15,17,18,19,20,21,22].includes(i)}));
export const geometry={lenses:[.13,.5,.89,1.13],pb,sw,tw,q,bends:[.902,2.198,13.401,14.801],screens:[1.921,4.676,6.402,9.928,15.523,16.383],grid:.014,anode:.078};
export const velocity=e=>Math.sqrt(1-(1+e/.51099895)**-2);
const beta=velocity(.09);
// A thin-gap, test-particle example. Transit factors are illustrative.
// Drift times are computed from relativistic velocities. Collective
// effects and the tails outside the selected central interval are omitted.
export function delay(s,t){
 let e=.09,z=pb[0].s;
 for(const g of pb){
  if(s<g.s)break;
  t+=(g.s-z)*(1/velocity(e)-1/beta)/c;
  e+=g.kv*.001*g.scale*Math.sin(2*pi*g.mhz*1e-6*t);
  z=g.s;
 }
 return {t:t+Math.max(0,s-z)*(1/velocity(e)-1/beta)/c,e};
}
export function phaseAt(v,z){
 const a=v.cells,first=a[0];
 if(z<=first.s)return (z-first.s)/first.ds;
 for(let i=1;i<=2;i++)if(z<a[i].s)return i-1+fraction(z,a[i-1].s,a[i].s);
 return 2+(z-a[2].s)/v.pitch;
}
export const drive=(v,i,p)=>v===sw?Math.cos(pi*i)*Math.cos(pi*p):Math.cos(2*pi/3*(p-i));
function gain(v,z){
 const p=phaseAt(v,z),k=Math.floor(p+.5);
 return clamp((k+ease(p,k-.31,k+.31))/v.cells.length);
}
export const energyAt=z=>.09*ease(z,geometry.grid,geometry.anode)+14.91*gain(sw,z)+35*gain(tw,z);
export function widthAt(s){
 const w=Math.min(sw.a,s),dt=delay(w,205).t-delay(w,-205).t;
 return dt+(35-dt)*gain(sw,s)-15*gain(tw,s);
}
export const sizeAt=s=>.0053+.0137*ease(s,2.45,3.22)-.0139*ease(s,3.28,3.6)+.0015*ease(s,3.6,7.07);
const bo=BO.dir(30);
const right=d=>[d[2],0,-d[0]],boSide=right(bo);
const ramp=(x,h)=>x<=-h?0:x>=h?x:(x+h)**2/(4*h);
// Geometrical separation between an offset septum channel and a straight
// circulating channel is enlarged locally. C1 transitions into the kicker.
const extra=u=>.065*ease(u,15.60,16.74)*(1-(ramp(u-16.99,.22)-ramp(u-17.65,.14))/.66);
export const channel=u=>add(LTB.at(u),mul(boSide,extra(u)));
export const offset=u=>sub(channel(u),BO.at(30+u-LTB.C)).reduce((n,x,i)=>n+x*boSide[i],0);
// Sketch of Dx, independent of the plan-view fit around the last bend.
export const dispersion=u=>.236*ease(u,.831,1.55)*(1-ease(u,1.55,2.269))+.127*(.24*ease(u,13.35,14.8)+.76*ease(u,14.8,16.7))*(1-ease(u,16.7,17.35));
export const ray=(u,delta)=>add(channel(u),mul(right(LTB.dir(u)),dispersion(u)*delta*35));
const stages={gun:[0,.394],pb1:[.394,.834],pb2:[.834,sw.a],standing:[sw.a,sw.b],glazer:[sw.b,tw.a],travelling:[tw.a,tw.b],junction:[0,1.55],achromat:[1.55,16.03],capture:[16.03,17.92]};
// Shape-preserving monotone cubic interpolation avoids sudden speed
// changes when a camera follows a bunch from a cavity into a drift.
function track(f,a,b,knots=[]){
 const p=[[0,a],...knots,[1,b]],slopes=p.slice(1).map(([u,z],i)=>(z-p[i][1])/(u-p[i][0]));
 const m=[slopes[0],...slopes.slice(1).map((v,i)=>2*v*slopes[i]/(v+slopes[i])),slopes.at(-1)];
 let j=0;while(j<p.length-2&&f>p[j+1][0])j++;
 const t=fraction(f,p[j][0],p[j+1][0]),dt=p[j+1][0]-p[j][0];
 return lerp(p[j][1],p[j+1][1],smooth(t))+dt*t*(1-t)*((1-t)*m[j]-t*m[j+1]);
}
export function injectorState(stage,f){
 if(!stages[stage])return null;
 f=clamp(f);
 const [a,b]=stages[stage],transfer=['junction','achromat','capture'].includes(stage);
 let p=lerp(a,b,f),look=p,d=.9,h=.59,yaw=-.1;
 if(stage==='gun'){
  p=track(f,a,b,[[.22,.003],[.35,.016],[.68,.079]]);
  look=.037+.164*ease(f,.49,1);d=.29-.095*ease(f,0,.26)+.49*ease(f,.54,1);
 }else if(stage==='pb1'||stage==='pb2'){
  const first=stage==='pb1',gap=pb[first?0:1].s;
  p=track(f,a,b,[[.28,gap-.061],[.64,gap+.039]]);
  look=p+.084-.16*ease(f,.14,.84);d=first?.78:.718;h=.79;
 }else if(stage==='standing'){
  p=track(f,a,b,[[.26,1.464],[.56,1.734]]);
  look=p+.116-.28*ease(f,.26,.9);d=.66-.19*ease(f,0,.25)+.56*ease(f,.51,.95);h=.96;
 }else if(stage==='glazer'){
  p=track(f,a,b,[[.31,3.11],[.57,3.3]]);
  look=p+.176-.34*ease(f,.22,.95);d=1.16-.48*ease(f,.12,.47)+.31*ease(f,.68,.99);h=.68;
 }else if(stage==='travelling'){
  p=track(f,a,b,[[.3,3.854],[.58,4.31]]);
  look=p+.076-.56*ease(f,.51,.95);d=.73-.27*ease(f,0,.21)+1.84*ease(f,.45,.88);h=.80;
 }else if(stage==='junction'){
  p=track(f,a,b,[[.31,.74],[.55,.974]]);
  look=p+.195-.24*ease(f,.13,.73);d=2.38-.98*ease(f,.08,.6);h=2.47;
 }else if(stage==='achromat'){
  p=track(f,a,b,[[.18,2.185],[.31,2.94],[.75,12.93]]);
  look=p+.11+.79*ease(f,.23,.48)-1.2*ease(f,.59,.96);d=1.4+4.88*ease(f,.2,.5)-3.6*ease(f,.61,.9);h=2.1;
 }else{
  p=track(f,a,b,[[.29,16.79],[.52,17.178],[.8,17.65]]);
  look=p+.255-.507*ease(f,.18,.95);d=2.36-.86*ease(f,.12,.51)+.3*ease(f,.78,1);h=2.32;
 }
 const s=transfer?tw.b:p,u=transfer?p:p-tw.b;
 const point=transfer?channel(u):lin(s),focus=transfer?channel(look):lin(look);
 // A local secant smooths the pan across the very short projected bends.
 // Only the camera uses it. The beam and hardware keep the exact tangent.
 const span=stage==='achromat'?.69:.35;
 const t=transfer?unit(sub(channel(look+span),channel(look-span))):LTB.dir(0);
 const direction=unit(add(add(mul(right(t),-1),mul(t,yaw)),[0,h,0]));
 const section=stage==='standing'?sw:stage==='travelling'?tw:null;
 const phase=section?phaseAt(section,s):0;
 return {stage,f,point,focus,direction,distance:d,s,u,phase,cell:section?clamp(Math.floor(phase+1.5),1,section.cells.length):0,
  width:widthAt(s),energy:energyAt(s),size:sizeAt(s),gate:ease(f,.18,.26)*(1-ease(f,.66,.84)),
  pulse:ease(u,17.25,17.46)*(1-ease(u,17.73,17.92)),offset:stage==='capture'?offset(u):0,
  dispersion:transfer?dispersion(u):0,quads:q.filter(a=>a.s<=u).length};
}
