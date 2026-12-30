// SSRF · BL03HB materials branch · white-beam Laue diffraction of a Si(111) crystal.
import {TAU,rad,unit,add,sub,mul,mix,ease,clamp,pose,lerp} from './ssrf-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],shift=(p,d,s)=>add(p,mul(d,s));
export const dot=(a,b)=>a.reduce((v,x,j)=>v+x*b[j],0);
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
export const angle=(a,b,q)=>add(mul(a,Math.cos(q)),mul(b,Math.sin(q)));
const mirrors=[];
function node(id,s,out){
 const m=mirrors.at(-1),d=m?.out||X,p=shift(m?.p||[0,0,0],d,s-(m?.s||0));
 const t=unit(add(d,out)),n=unit(sub(out,d)),v={id,s,p,d,t,n,out};
 mirrors.push(v);return v;
}
const m1=node('M1',20,angle(X,Z,.0052)),m2=node('M2',26,angle(m1.out,Y,-.0052));
const kv=node('KB-V',50.76,m1.out),kh=node('KB-H',51.24,X);
const D=X,V=Y,H=Z,source=36,C=51.85,mask=23,first=46;
const previous=s=>{for(let k=3;k>=0;k--)if(s>=mirrors[k].s)return mirrors[k];};
export function endPort(s){
 const m=previous(s);return m?shift(m.p,m.out,s-m.s):[s,0,0];
}
export const endPath={C,end:C,at:endPort,dir:s=>previous(s)?.out||X,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
const P=endPort(C),N=unit(sub(V,D)),T=unit(add(V,D)),L=.213,pitch=.000172,nx=1475,ny=1679;
const detector=shift(P,V,L),fluorescence=shift(P,H,-.148);
export const LA={X,Y,Z,D,H,V,N,T,P,L,pitch,nx,ny,detector,fluorescence,mirrors,m1,m2,kv,kh,source,C,mask,first};
export const chip=(x,y,h=0)=>shift(shift(shift(detector,H,x),D,y),V,h);
export const geo=(x,y,z)=>shift(shift(shift(P,T,x),H,y),N,z);
export const xyz=(ix,iy)=>chip((ix-(nx-1)/2)*pitch,(iy-(ny-1)/2)*pitch);
export function valid(i,j){
 return i>=0&&i<nx&&j>=0&&j<ny&&i%494<487&&j%212<195;
}
// Illustrative aperture dimensions used by the model at the published 18 m station.
// Two jaws in orthogonal planes. qh and qv are paraxial slopes in mrad.
export const whiteSlit={s:18,hw:.0045,hh:.0022,thick:.009,delta:.011};
export function acceptWhite(qh,qv){
 const {s,hw,hh,thick,delta}=whiteSlit,u=qh*.001,v=qv*.001;
 const intercept=(centre,half,q)=>Math.abs(q)*(centre+thick/2)>half?
  Math.max(centre-thick/2,half/Math.abs(q)):Infinity;
 const h=intercept(s-delta,hw,u),w=intercept(s+delta,hh,v),stop=Math.min(h,w);
 return {qh,qv,stop,plane:stop===Infinity?'open':h<=w?'H':'V',point:x=>[x,v*x,u*x]};
}
export function rotate(p,a){return add(angle(p,cross(N,p),a),mul(N,dot(N,p)*(1-Math.cos(a))));}
const hc=1.239841984,a=.543102,turn=1.37*rad;
const A=unit([1,-1,0]),B=unit([1,1,-2]),K=unit([1,1,1]);
// The laboratory basis (T, -H, N) is right-handed with N parallel to [111].
export function reciprocal(hkl,r=0){
 const g=add(add(mul(T,dot(hkl,A)),mul(H,-dot(hkl,B))),mul(N,dot(hkl,K)));
 return mul(rotate(g,13*rad+r),1/a);
}
export const allowed=([h,k,l])=>{
 const n=[h,k,l].filter(a=>Math.abs(a)%2===1).length;
 return (n===3||n===0&&(h+k+l)%4===0)&&!!(h||k||l);
};
export function reflection(hkl,r=0,keepOutside=false){
 if(!allowed(hkl))return null;
 const g=reciprocal(hkl,r),gn=unit(g),w=-2*dot(D,g)/dot(g,g);
 if(w<=0)return null;
 const E=hc/w,out=add(D,mul(g,w)),rise=dot(V,out);
 if(rise<=0||E<7||E>30)return null;
 const x=L*dot(H,out)/rise,y=L*dot(D,out)/rise;
 const i=Math.round(x/pitch+(nx-1)*.5),j=Math.round(y/pitch+(ny-1)*.5);
 const p=chip(x,y);
 if(!keepOutside&&!valid(i,j))return null;
 return {hkl,g,gn,w,E,out,x,y,i,j,p};
}
const gcd=(a,b)=>b?gcd(b,a%b):a;
export function groups(turn=0){
 const map=new Map(),R=X.map((_,j)=>reciprocal(X.map((_,k)=>Number(j===k)),turn));
 const [u,v,w]=R,cos2min=L*L/(L*L+pitch*pitch*(nx*nx+ny*ny)/4);
 for(let h=-24;h<=24;h++)for(let k=-24;k<=24;k++)for(let l=-24;l<=24;l++){
  if(h+k+l<=0||h*h+k*k+l*l>576)continue;
  const gx=h*u[0]+k*v[0]+l*w[0],gy=h*u[1]+k*v[1]+l*w[1];
  if(gx>=0||gy<=0)continue;
  const lambda=-2*gx*a*a/(h*h+k*k+l*l);
  if(lambda<hc/30||lambda>hc/7||gy*gy*lambda*lambda<cos2min)continue;
  const m=reflection([h,k,l],turn);
  if(!m)continue;
  const d=gcd(gcd(Math.abs(h),Math.abs(k)),Math.abs(l)),key=[h/d,k/d,l/d].join(',');
  if(!map.has(key))map.set(key,[]);
  map.get(key).push(m);
 }
 return Array.from(map.entries(),([key,orders])=>{
  orders.sort((a,b)=>a.E-b.E);
  const m=orders[0],strength=.26+.53*(30-m.E)/23+.086*Math.min(2,orders.length-1);
  return {...m,key,orders,strength};
 }).sort((a,b)=>b.strength-a.strength);
}
export const science={hc,a,turn};

const space=p=>p.i%494>3&&p.i%494<483&&p.j%212>3&&p.j%212<191;
const radius=p=>Math.hypot(...p);
function observe(p,j){
 const patch=[],u=p.x/pitch+(nx-1)*.5,v=p.y/pitch+(ny-1)*.5;
 let r=0,x=0,y=0;
 for(let i=p.i-3;i<=p.i+3;i++)for(let k=p.j-3;k<=p.j+3;k++){
  const q=Math.exp(-((i-u)**2+(k-v)**2)/1.93);
  const n=Math.round(Math.max(0,7+285*q+Math.sin(i*4.1+k*.73+j*21)*(2+13*Math.sqrt(q))));
  const w=Math.max(0,n-7);
  patch.push({i,k,n,w});
  x+=i*w;y+=k*w;r+=w;
 }
 x/=r;y/=r;
 const hit=xyz(x,y),pole=unit(sub(unit(sub(hit,P)),D)),u0=unit(sub(pole,mul(N,dot(pole,N))));
 return {x,y,patch,hit,pole,u:u0,r};
}
export function recover(pairs){
 let x=0,y=0;
 for(const {a,b} of pairs){x+=dot(a.u,b.u);y+=dot(N,cross(a.u,b.u));}
 return Math.atan2(y,x);
}
export function residual(pair,theta){
 const m=reflection(pair.p.hkl,theta,true);
 return m?radius(sub(m.p,pair.b.hit))/pitch:Infinity;
}
export function measure(angle=turn,original=groups()){
 const pairs=[];
 for(const p of original){
  const q=reflection(p.hkl,angle);
  if(!q||!space(p)||!space(q)||Math.abs(dot(p.gn,N))>.989)continue;
  const a=observe(p,pairs.length),b=observe(q,23+pairs.length);
  const pair={p,q,a,b};
  pair.delta=recover([pair]);pairs.push(pair);
  if(pairs.length===15)break;
 }
 const used=pairs.slice(0,12),hold=pairs.slice(12),fit=recover(used);
 const rms=(list,t)=>Math.sqrt(list.reduce((v,m)=>v+residual(m,t)**2,0)/list.length);
 const error=rms(used,fit),check=rms(hold,fit),blind=rms(hold,0);
 return {pairs,used,hold,fit,error,check,blind};
}
let cache;
export function result(){
 if(!cache){
  const original=groups(),final=groups(turn),fit=measure(turn,original);
  cache={...fit,original,final,selected:fit.pairs[0],gap:reflection([5,5,5],0,true)};
 }
 return cache;
}
export const endStages=["laArc","laCone","laFront","laMH","laChannel","laWhite","laMV","laWaist","laSecond","laSector","laTube","laKB","laKV","laKH","laSpot","laMicroscope","laAxes","laGoniometer","laSilicon","laCell","laPlanes","laElastic","laEnergy","laHarmonics","laFan","laSensor","laModules","laCounts","laCentroid","laReference","laTurn","laRays","laNormal","laRotate","laConsensus","laFit","laHoldout","laClose"];

const up=unit([-.26,.79,1]),side=unit([-.18,.23,1]),direct=Z,over=unit([-.11,1,.29]);
const front=unit([-.87,.17,.42]),panel=unit([.17,-1,.34]),tilt=unit([.47,.26,1]),sample=unit([-.48,.43,1]);
const spot=reflection([2,2,4]).p,middle=mix(P,detector,.5);
const rails=[
 [1,2.2,up],[9,5,up],[16.74,5.22,side],[18.34,.87,side],[20.97,2.26,over],
 [23,.612,side],[24.8,2.01,side],[27.5,2.99,side],[36,.439,sample],[40,6.7,up],
 [46,2.21,up],[49.91,3.64,side],[50.49,.916,sample],[51,.84,side],[51.485,.831,over],
 [51.618,.333,sample],[51.78,.359,side],[P,.531,side],[P,.129,sample],[P,.036,sample],
 [P,.0138,sample],[P,.0146,direct],[P,.016,side],[P,.045,side],[middle,.397,side],
 [middle,.677,tilt],[detector,.534,panel],[spot,.066,panel],[spot,.00326,panel],[spot,.00348,panel],
 [detector,.609,panel],[P,.054,sample],[middle,.571,side],[P,.025,side],[P,.023,front],
 [detector,.599,panel],[detector,.619,panel],[detector,.598,panel],[middle,1.62,tilt]
];
const vias={
 0:[[.45,4,6.9]],1:[[.46,12,7.3]],2:[[.66,18,.374]],3:[[.5,20,.81]],
 4:[[.38,22.32,2.77]],5:[[.48,23,.343]],6:[[.51,26,.869]],
 7:[[.42,31,6.5],[.73,35,3.4]],8:[[.31,36,.285]],9:[[.46,45,6.31]],10:[[.5,46,1.91]],
 11:[[.36,50.161,2.37]],12:[[.55,50.76,.64]],13:[[.52,51.24,.67]],
 14:[[.65,51.575,.432]],15:[[.57,51.675,.306]],16:[[.47,P,.569]],
 23:[[.45,P,.173],[.82,mix(P,detector,.41),.431]],25:[[.41,middle,.774,direct],[.66,detector,.667,unit([.17,-.48,1])]],
 27:[[.31,spot,.016]],29:[[.5,spot,.068]],30:[[.36,middle,.612,direct],[.69,P,.19,side]],
 31:[[.3,P,.189]],32:[[.53,P,.128]],34:[[.34,P,.159,side],[.66,middle,.576,direct]],
 36:[[.51,detector,.557,unit([.05,-1,.08])]],37:[[.27,detector,.617],[.61,detector,.671,direct]]
};
export const endEntry={focus:endPort(1),distance:2.2,direction:up};
export const endEnd={focus:middle,distance:1.62,direction:tilt};
function camera(i,f){
 const A=rails[i],B=rails[i+1];
 const k=[[0,...A],...(vias[i]||[]),[1,...B]].map(([u,x,d,t])=>[u,typeof x==='number'?endPort(x):x,Math.log(d),t||unit(mix(A[2],B[2],u))]);
 const a=pose(f,k),focus=a.focus,s=Math.min(C,focus[0]);
 return {s,focus,point:focus,direction:a.direction,distance:Math.exp(a.distance)};
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),data=result(),cam=camera(i,f),base=data.selected;
 const q=i<30?0:i===30?ease(f,.53,.97):1,theta=turn*q;
 const hit=reflection(base.p.hkl,theta,true);
 const count=i===34?Math.min(12,1+Math.floor(12*t)):12;
 const order=i===23?Math.min(2,Math.floor(3*t)):0;
 const fit=recover(data.used.slice(0,count)),n=i===36?Math.min(2,Math.floor(3*t)):0;
 return {stage,i,f,t,...cam,probe:i===2?acceptWhite(.9*t-.45,.195*Math.sin(TAU*t*2)):undefined,data,theta,q,fit,count,order,n,hit,E:hit.E*(order+1)};
}
