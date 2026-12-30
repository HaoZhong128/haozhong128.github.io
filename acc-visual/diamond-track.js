// Metres, +x to +z clockwise in plan. Fixed sector endpoints and nominal
// magnetic lengths. Intermediate coordinates are not engineering survey data.
import {openLine} from './facility-orbits.js';
import {add,sub,mul,unit,clamp,lerp} from './diamond-time.js';
const rad=Math.PI/180,polar=a=>[Math.cos(a*rad),0,Math.sin(a*rad)];
function ring(centre,p,a,C,bends){
 const r=openLine(p,a*rad,C,bends.map(([s,l,t])=>[s+l/2,l,t])),wrap=s=>s-C*Math.floor(s/C);
 return {C,centre,bends,at:s=>r.at(wrap(s)),dir:s=>r.dir(wrap(s))};
}
export const straight=n=>(n-1)*23.4-(n>=3?.029:0);
const magnets=[];
for(let n=1;n<=24;n++){
 const s=straight(n),end=straight(n+1);
 if(n===2){
  const a=7.5*rad*.67/1.64,b=7.5*rad-a;
  magnets.push([s+5.2955,.67,a],[s+8.6155,.97,b],[end-9.5855,.97,b],[end-5.9655,.67,a]);
 }else{
  const d=8.153430080215102;
  magnets.push([s+d,.935,7.5*rad],[end-d-.935,.935,7.5*rad]);
 }
}
export const SR=ring([0,0,0],mul(polar(-137),89.08233820537738),-47,561.571,magnets);
const centre=[-52,0,-8],u=polar(69),v=polar(-21);
export const BO=ring(centre,add(centre,mul(v,20.60552603281395)),69,158.4,
 Array.from({length:36},(_,i)=>[Math.floor(i/18)*79.2+7.92+3.6*(i%18),2.16,10*rad]));
// Invert the arc-length table of each fitted transfer line. Bernstein
// derivatives preserve the exact matching directions at both ends.
function link(C,ctrl){
 const n=ctrl.length-1,N=1024,table=new Float64Array(N+1);
 const derivative=ctrl.slice(1).map((p,i)=>mul(sub(p,ctrl[i]),n));
 function evalAt(c,t){
  const a=1-t,w=c.length===5?[a**4,4*t*a**3,6*t*t*a*a,4*t**3*a,t**4]:c.length===4?[a**3,3*a*a*t,3*a*t*t,t**3]:[a*a,2*a*t,t*t];
  let x=0,z=0;for(let i=0;i<c.length;i++){x+=w[i]*c[i][0];z+=w[i]*c[i][2];}return [x,0,z];
 }
 let p=ctrl[0];
 for(let i=1;i<=N;i++){
  const q=evalAt(ctrl,i/N);table[i]=table[i-1]+Math.hypot(q[0]-p[0],q[2]-p[2]);p=q;
 }
 function parameter(s){
  let a=0,b=N;const d=clamp(s/C)*table[N];
  while(b-a>1){const m=(a+b)>>1;if(table[m]<d)a=m;else b=m;}
  return lerp(a,b,(d-table[a])/(table[b]-table[a]))/N;
 }
 return {C,ctrl,at:s=>evalAt(ctrl,parameter(s)),dir:s=>unit(evalAt(derivative,parameter(s)))};
}
// Control distances solved against the two nominal lengths (see research notes).
const T=BO.at(2),W=BO.at(76.2),P=SR.at(0);
const A=add(sub(T,mul(u,30.69612052263737)),mul(v,3.2));
export const lin=s=>add(A,mul(u,s-15));
export const LTB=link(30.9,[A,add(A,mul(u,12)),sub(T,mul(u,10)),T]);
export const BTS=link(68,[W,sub(W,mul(u,.66*23.707123846147773)),sub(sub(W,mul(u,31)),mul(v,1.5)),sub(P,mul(SR.dir(0),23.707123846147773)),P]);
export const portS=straight(21);
const t=SR.dir(portS);
export const portDir=([x,y,z])=>[t[2]*x+t[0]*z,y,-t[0]*x+t[2]*z];
