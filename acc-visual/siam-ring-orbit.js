import {TAU,add,mul,unit,yaw,clamp,ease,lerp} from './siam-time.js';
// SPS-I. Clockwise. Distances in m from the septum exit on the reference orbit.
// APAC98 6D003 Fig.1 and Table 1, IWAA2012 ID38, IPAC2014 TUPRO068.
// Hold the published circumference and bend radius exactly. The central
// quadrupole absorbs the sub-mm rounding in the printed drift lengths.
const C=81.3,cell=C/4,rho=2.78,bend=rho*TAU/8,rf=118,h=32,T=h*1e3/rf;
const E=1.2,gamma=E/.00051099895,Brho=E/.299792458,B0=Brho/rho;
const wrap=(s,m=C)=>(s%m+m)%m;
export const siamMagnets=[],siamMonitors=[],siamSteerers=[];
const pad=n=>String(n).padStart(2,'0');
for(let j=0;j<4;j++){
 const centre=cell*(j+.5);
 function put(type,name,z,l,pol=0){
  const s=cell*j+z;
  siamMagnets.push({type,name,s,l,a:s-l/2,b:s+l/2,pol,j});
 }
 for(let k=0;k<2;k++){
  const pos=s=>k?cell-s:s,id=(2*j+k+1);
  put('B','BM'+pad(id),pos(4.885+bend/2),bend);
  put('Q','QF1-'+id,pos(3.645),.29,1);
  put('Q','QD2-'+id,pos(4.335),.29,-1);
  put('Q','QF3-'+id,pos(4.885+bend+.745),.29,1);
  put('S','SF-'+id,pos(8.238),.15,1);
  put('S','SD-'+id,pos(cell/2-.483),.2,-1);
  for(const x of [3.349,7.531])siamMonitors.push(cell*j+pos(x));
  for(const [x,vertical] of [[3.132,false],[3.988,true],[8.523,false]])siamSteerers.push({s:cell*j+pos(x),vertical});
 }
 put('Q','QD4-'+(j+1),cell/2,.29,-1);
 siamMonitors.push(centre+.746);siamSteerers.push({s:centre-.746,vertical:true});
}
siamMagnets.sort((a,b)=>a.s-b.s);
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const advance=(p,t,k,s)=>add(p,mul(axis(t+.5*k*s),k?2*Math.sin(.5*k*s)/k:s));
const sectors=[];let x=0,t=0,p=[0,0,0];
function extend(z,h=0){
 if(z<=x)return;
 sectors.push({x,t,p,h});p=advance(p,t,h,z-x);t+=(z-x)*h;x=z;
}
for(const m of siamMagnets.filter(m=>m.type==='B')){extend(m.a);extend(m.b,1/rho);}
extend(C);
function frame(s){
 const z=wrap(s);let j=0,k=sectors.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=sectors[h].x)j=h;else k=h;}
 const m=sectors[j],l=z-m.x,a=m.t+m.h*l;
 return {p:advance(m.p,m.t,m.h,l),theta:a,t:axis(a),n:normal(a),h:m.h};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}
export const siamRing={C,at,dir,frame,centre:mul(at(C/2),.5)};


const B=siamMagnets.filter(m=>m.type==='B'),source=B[1].s,R=2*cell+1.81;
export const bl22Direction=v=>yaw(frame(source).theta,v);
export const bl22World=v=>add(at(source),bl22Direction(v));
// The active pole stacks and ends are schematic within their straight.
// RF at BL5 shares a straight with the cryostat, MPW shares injection.
export const siamIDs=[
 ['MPW',1.63,220,11,2.2,1.21,'1.1W'],
 ['U60',cell,60,82,.55,2.46,'3.2U'],
 ['SMPW',cell*2,77,12,3.5,.462,'5.2W'],
 ['SWLS',cell*3,380,3,6.5,.57,'7.2W']
].map(([name,s,mm,n,field,l,port])=>({name,s,mm,n,field,l,port,a:s-l/2,b:s+l/2,p:at(s),t:dir(s)}));
for(const j of [0,3])siamMonitors.push(siamIDs[j].a-.176,siamIDs[j].b+.176);
export const siamPorts=siamIDs.map(m=>({name:m.port,p:m.p,t:m.t,type:'ID',s:m.s}))
 .concat([{name:'2.2',type:'BM',s:source,p:at(source),t:dir(source)}]);
export const siamKickers=[-11.4,.438,11.4].map((s,i)=>({s,name:'K'+(i+1),pol:i===1?-1:1,l:.266}));
const k=[[-11.4,0],[-10.16,3.6],[-7.8,-1.9],[-5,-4.7],[-3.65,12.8],[-1.1,17.5],[0,18],[.438,18.2],[3.65,12.6],[5,-3.75],[7.8,2.3],[10.16,-3.2],[11.4,0]];
function table(q,x,col){
 let j=1;while(j<q.length-1&&x>q[j][0])j++;
 const a=q[j-1],b=q[j];return lerp(a[col],b[col],ease(x,a[0],b[0]));
}
// Illustrative first-turn optics and orbit response. Horizontal toward centre.
export const bump=s=>table(k,wrap(s+C/2)-C/2,1);
const lattice=[[0,13.25,4.52,0],[3.65,14.17,7.54,0],[4.335,4.5,19.44,0],[4.885,1.3,15.66,0],[6.15,.73,6.5,.31],[7.813,7.87,2.51,1.35],[8.53,5,3.92,1.14],[10.1625,1.79,7.23,.838]];
export function optics(s){
 const a=Math.abs(wrap(s,cell)-cell*.5),x=cell*.5-a;
 return {bx:table(lattice,x,1),by:table(lattice,x,2),eta:table(lattice,x,3)};
}
export const pulsePower=ns=>Math.cos(Math.PI/1200*clamp(ns,-600,600))**2;
export function track(s){
 const {bx}=optics(s),phase=TAU*4.75*s/C;
 const stored=bump(s)*pulsePower(s*T/C);
 const x=stored+14*Math.cos(phase)*Math.sqrt(bx/lattice[0][1]);
 return {x,bump:stored,p:offset(s,x*.001),stored:offset(s,stored*.001)};
}
// Relative angular and spectral shapes for one electron in a sector bend.
// Integral representation K_v(ξ) = ∫ exp(−ξ cosh t) cosh(v t) dt.
const N=192,dt=9/N,grid=Array.from({length:N},(_,j)=>{
 const q=(j+.5)*dt,k=Math.cosh(q);return [k,Math.cosh(q/3),Math.cosh(2*q/3),Math.cosh(5*q/3)/k];
});
export function spectrum(r){
 if(r<=0)return 0;
 let sum=0;
 for(const row of grid){if(row[0]*r>46)break;sum+=Math.exp(-r*row[0])*row[3];}
 return sum*r*dt;
}
export function angular(r,v){
 const d=1+v*v,xi=.5*r*d**1.5;
 let h=0,p=0;
 for(const row of grid){if(row[0]*xi>46)break;const e=Math.exp(-xi*row[0]);h+=row[2]*e;p+=row[1]*e;}
 h*=dt*r*d;p*=dt*r*Math.sqrt(d)*v;
 return {h,p,sigma:h*h,pi:p*p,total:h*h+p*p};
}
export const critical=b=>.665*E*E*b;
const Ec=critical(B0),edge=4.966,ratio=edge/Ec;
export const idField=(d,x)=>{
 const q=(x-d.a)/d.l;
 if(q<=0||q>=1)return 0;
 if(d.n%2===0)return d.field*Math.cos(q*Math.PI*d.n);
 const j=Math.floor(q*d.n),outer=j===0||j===d.n-1;
 return (outer?.5:1)*d.field*Math.sin(q*Math.PI*d.n);
};
// The illustrative integral isolates the extra load due to the four IDs.
const U0=65.94,kappa=U0/(TAU*rho*B0*B0);
for(const d of siamIDs){
 let area=0,z=0,p=0;d.ray=[[0,0]];
 const step=d.l/2048;
 for(let j=0;j<2048;j++){
  const f=idField(d,d.a+step*(j+.5)),kick=f*step/Brho;
  z+=step*(p+kick*.5);p+=kick;area+=f*f;d.ray.push([z,p]);
 }
 d.loss=area*d.l/2048*kappa;
}
export function idOrbit(d,x){
 const a=2048*clamp((x-d.a)/d.l),j=Math.min(2047,Math.floor(a));
 const [z,p]=d.ray[j].map((t,k)=>lerp(t,d.ray[j+1][k],a-j));
 return {z,p,field:idField(d,x),pos:offset(x,z)};
}
const load=U0+siamIDs.reduce((s,d)=>s+d.loss,0),voltage=200,phi=Math.PI-Math.asin(load/voltage);
const radiation=[...B.map(({a,b})=>[a,b,U0/8]),...siamIDs.map(d=>[d.a,d.b,d.loss])];
export function budget(s){
 const z=wrap(s);
 let loss=0;
 for(const [a,b,d] of radiation)loss+=d*clamp((z-a)/(b-a));
 const gain=load*ease(z,R-.066,R+.066);
 return {loss,gain,balance:gain-loss};
}
export const SIAM={C,cell,bend,rho,E,B0,gamma,R,rf,h,T,Ec,edge,ratio,phi,load,voltage,U0,source,B};
