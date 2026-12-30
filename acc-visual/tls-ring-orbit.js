import {TAU,add,mul,sub,yaw,clamp,ease,lerp} from './tls-time.js';
// +X at the injection point, clockwise in plan view. Pole centres
// and effective lengths from the nominal NSRRC TLS AT lattice.
const C=120,E=1.5,h=200,T=C/.299792458,rf=h*1000/T,gamma=1500/.51099895;
const delta=.643354,bend=TAU/18,brho=E/.299792458,Lb=1.22,rho=Lb/bend,field=brho/rho;
const wrap=(s,m=C)=>(s%m+m)%m,station=(j,s)=>wrap(j*20+s-delta);
export const tlsStraights=Array.from({length:6},(_,j)=>({s:station(j,0),n:j+1,name:'R'+(j+1),l:6}));
const source=station(2,0),R=station(3,-.895),D=station(0,1.8425);
export const tlsRF=[R];
export const tlsMagnets=[],tlsMonitors=[],tlsCorrectors=[];
export const tlsKickers=[-2.585,-1.10,1.10,2.585].map((x,j)=>({s:x-delta,name:'K'+(j+1),l:.288,pol:j===0||j===3?1:-1}));
const cell=[['QD1',3.175,.35,-1.6006446494202096],['QF2',3.825,.35,2.9302871900227014],['QD3',4.715,.24,-1.17713],['B',5.88,1.22,-.367013],
 ['SD',6.91,.12,-39.3149],['QF4',7.685,.35,2.79352],['SF',8.06,.12,34.7347],['B',10,1.22,-.367013]];
for(let j=0;j<6;j++){
 for(const [name,z,l,k] of cell){
  for(const x of z===10?[10]:[z,20-z]){
   const s=station(j,x),type=name[0],h=type==='B'?bend/l:0;
   tlsMagnets.push({name,s,l,type,h,k,a:s-l/2,b:s+l/2,field:h*brho});
  }
 }
 for(const x of [2.91,5.045,7.15,12.85,14.94,15.79,17.21])tlsMonitors.push(station(j,x));
 for(const x of [3.5,4.22,16.51])tlsCorrectors.push(station(j,x));
}
tlsMagnets.sort((a,b)=>a.s-b.s);
const B=tlsMagnets.filter(m=>m.type==='B'),first=B[0].s;
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const sections=[];let last=0,t=0,p=[0,0,0];
function span(l,k=0){
 sections.push({s:last,t,p,k});
 p=add(p,mul(axis(t+.5*k*l),k?2*Math.sin(.5*k*l)/k:l));t+=k*l;last+=l;
}
for(const m of B){span(m.a-last);span(m.l,m.h);}
span(C-last);
function frame(s){
 const z=wrap(s);let j=0,k=sections.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=sections[h].s)j=h;else k=h;}
 const m=sections[j],l=z-m.s,a=m.t+m.k*l;
 return {p:add(m.p,mul(axis((m.t+a)/2),m.k?2*Math.sin(.5*m.k*l)/m.k:l)),theta:a,t:axis(a),n:normal(a),field:m.k*brho};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export const tlsRing={C,at,dir,frame,centre:mul(at(C/2),.5)};
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}

export const mottWorld=v=>add(at(source),mottDirection(v));
export const mottDirection=v=>yaw(frame(source).theta,v);

// Linear, uncoupled transport with hard edges and dipole pole faces.
// Matrices store the 2 × 2 map and two dispersion-affine terms.
const I=[1,0,0,1,0,0];
function product([a,b,c,d,e,f],[g,h,i,j,k,l]){
 return [a*g+b*i,a*h+b*j,c*g+d*i,c*h+d*j,a*k+b*l+e,c*k+d*l+f];
}
function sector(k,l,h){
 if(!k)return [1,l,0,1,h*l*l/2,h*l];
 const r=Math.sqrt(Math.abs(k)),v=r*l,c=k>0?Math.cos(v):Math.cosh(v),u=(k>0?Math.sin(v):Math.sinh(v))/r;
 return [c,u,-k*u,c,h*(1-c)/k,h*u];
}
const transfer=[];
let mx=I,my=I,start=0;
function body(l,x,y,h=0){
 transfer.push({s:start,x,y,h,mx,my});
 mx=product(sector(x,l,h),mx);my=product(sector(y,l,0),my);start+=l;
}
function face(g,a){
 mx=product([1,0,g*Math.tan(a),1,0,0],mx);
 my=product([1,0,-g*Math.tan(a),1,0,0],my);
}
for(const m of tlsMagnets){
 if(m.type==='S')continue;
 body(m.a-start,0,0);
 const g=m.h;
 if(g)face(g,.5*m.l*g);
 body(m.l,m.k+g*g,-m.k,g);
 if(g)face(g,.5*m.l*g);
}
body(C-start,0,0);
function lookup(A,s){let a=0,b=A.length;while(a+1<b){const j=(a+b)>>1;if(A[j].s<=s)a=j;else b=j;}return A[a];}
function match([a,b,c,d,e,f]){
 const x=.5*(a+d),v=Math.sign(b)*Math.sqrt(1-x*x),D=2-a-d;
 return {b:b/v,a:(a-d)*.5/v,g:-c/v,q:Math.acos(x)/TAU*(v<0?-1:1)+(v<0?1:0),r:((1-d)*e+b*f)/D,p:(c*e+(1-a)*f)/D};
}
const tx=match(mx),ty=match(my);
function twiss([a,b,c,d,e,f],w){
 const beta=a*a*w.b-2*a*b*w.a+b*b*w.g;
 const alpha=(a*d+b*c)*w.a-a*c*w.b-b*d*w.g;
 return {beta,alpha,eta:a*w.r+b*w.p+e};
}
function pair(s){
 const z=wrap(s),m=lookup(transfer,z),l=z-m.s;
 const x=product(sector(m.x,l,m.h),m.mx),y=product(sector(m.y,l,0),m.my);
 return {x,y};}
export function optics(s){
 const {x,y}=pair(s),v=twiss(x,tx),w=twiss(y,ty);
 return {bx:v.beta,by:w.beta,ax:v.alpha,ay:w.alpha,eta:v.eta,m11:x[0],m12:x[1],sx:1e6*Math.sqrt(v.beta*22e-9+(v.eta*.000756)**2),sy:1e6*Math.sqrt(w.beta*88e-12)};
}

export const tlsIDs=[
 ['SWLS',D,.835,1.5,'SC',1],['EPU56',station(1,0),3.696,66,'EPU',5],
 ['U50',source,3.8,76,'U',9],['SW60',station(3,1.512),1.405,16,'SC',13],
 ['W200',station(4,0),2.6,13,'W',17],['U90',station(5,0),4.32,48,'U',21],
 ...[1,3,5].map((j,i)=>['IASW-'+(j+1),station(j,8.7325),.915,7.5,'SC',7+8*i])
].map(([name,s,l,n,type,port])=>({name,s,l,n,type,port}));
// BL01 · three-pole wavelength shifter. Match zero net kick and the
// published 1.8 kW / 200 mA integral with an equivalent hard-edge triplet.
const core=.2**-1*1.8*TAU*brho**2/(88.46*E**4*40);
export const swlsPoles=[[-.166,-3,5/6],[0,5,1],[.166,-3,5/6]].map(([x,b,k])=>({x,b,l:core*k}));
export function shifter(x){
 let z=0,slope=0,b=0;
 if(Math.abs(x)>.22)return {z,slope,b};
 for(const p of swlsPoles){
  const d=x-p.x+p.l/2,s=clamp(d,0,p.l);
  if(d>=0&&d<p.l)b=p.b;
  const angle=s*p.b/brho;
  z+=angle*(d-s*.5);slope+=angle;
 }
 return {z,slope,b};
}
export const sw6={s:station(3,1.512),total:32,effective:28,period:.06,field:3.2,length:1.405,scale:53};
export function wiggler(x){
 const k=TAU/sw6.period,h=sw6.total*sw6.period*.25,a=sw6.field/(brho*k*k);
 const w=clamp((h-Math.abs(x))/sw6.period),g=w*w*(3-2*w),dg=-Math.sign(x)*6*w*(1-w)/sw6.period;
 // Smooth soft-end envelope for the two end poles per side.
 const b=sw6.field*g*Math.sin(k*x),z=-a*g*Math.sin(k*x),slope=-a*(k*g*Math.cos(k*x)+dg*Math.sin(k*x));
 return {x,b,z,slope,p:offset(sw6.s+x,z*sw6.scale)};
}
export function poleArray(id){
 const n=2*id.n;
 if(id.name==='SWLS')return swlsPoles;
 const step=id.name==='SW60'?sw6.period/2:id.l/n;
 return Array.from({length:n},(_,j)=>{
  const full=id.name!=='SW60'||j>=2&&j<n-2;
  return {x:(j+.5-n/2)*step,l:step,b:(j%2?-1:1)*(full?1:.41)*(id.name==='SW60'?sw6.field:3.5),full};
 });
}
export const tlsPorts=tlsIDs.filter(m=>m.port!==15).map(m=>({...m,p:m.name==='SWLS'?offset(m.s,shifter(0).z):at(m.s),t:dir(m.s)}));
export function bump(s){
 const q=wrap(s+C/2)-C/2+delta;
 return 17.3*clamp((2.585-Math.abs(q))/1.485);
}
const tune=7.303;
export const pulsePower=t=>Math.cos(Math.PI*clamp(t,-1000,1000)/2000);
export function track(z){
 const s=wrap(z),g=pulsePower(z*T/C),stored=bump(z)*g+1000*shifter(s-D).z;
 const turn=Math.floor(z/C),mat=pair(s).x;
 let a=11.4,b=0;
 for(let i=0;i<Math.min(turn,2);i++)[a,b]=[mx[0]*a+mx[1]*b,mx[2]*a+mx[3]*b];
 const x=stored+mat[0]*a+mat[1]*b;
 return {x,g,bump:stored,p:offset(z,.001*x),stored:offset(z,.001*stored)};
}
// Bend-only energy loss from the second radiation integral.
const weight=B.reduce((a,b)=>a+b.h*b.h*b.l,0),loss=88.46*E**4*weight/TAU,voltage=1600,phi=Math.PI-Math.asin(loss/voltage);
export function budget(s){
 const z=wrap(s),gain=tlsRF.reduce((a,r)=>a+loss*ease(z,r-.144,r+.144),0);
 const spent=B.reduce((a,b)=>a+loss/weight*b.h*b.h*b.l*clamp((z-b.a)/b.l),0);
 return {gain,spent,balance:gain-spent};
}
// Hardware scans 25-bunch trains in steps of four. Range chosen for illustration.
export const addresses=[...Array.from({length:37},(_,i)=>4*i),...Array.from({length:36},(_,i)=>140-4*i)];
export function fillAt(n){
 const buckets=Array(h).fill(0);
 for(const j of addresses.slice(0,n))for(let k=0;k<25;k++)buckets[j+k]++;
 return buckets;
}
export const fill=fillAt(73).map((v,i)=>v>0?i:-1).filter(k=>k>=0);
export const critical=B=>.665*E*E*B;
const period=.05,nPeriods=76,L=period*nPeriods,energy=265,wave=1.239841984e-6/energy;
const K=Math.sqrt(2*(2*wave*gamma**2/period-1)),peak=K/(93.3729*period),amplitude=K*period/(TAU*gamma),launch=0;
export const thetaScale=Math.sqrt((1+K*K/2)/nPeriods)/gamma;
export const resonance=(theta=0)=>2*gamma*gamma*1.239841984e-6/(period*(1+K*K/2+(gamma*theta)**2));
export function coherence(n,theta=0,en=energy){
 const x=Math.PI*(en/resonance(theta)-1),u=Math.sin(x);
 return Math.abs(u)<1e-9?1:(Math.sin(n*x)/(n*u))**2;
}
export function oscillation(x,scale=1,k=K){
 const phase=TAU*clamp(x+L*.5,0,L)/period;
 const z=amplitude*k/K*(1-Math.cos(phase)),slope=k/gamma*Math.sin(phase);
 return {z,slope,b:Math.abs(x)>L*.5?0:peak*k/K*Math.cos(phase),p:mottWorld([x,0,z*scale])};
}
// Each term is the same electron's contribution at one magnetic period.
// This complex sum is unnormalised. The chart shows |sum/n|² instead.
export function fieldSum(n,theta=0,en=energy){
 const step=TAU*(en/resonance(theta)-1);
 let re=0,im=0;
 for(let j=0;j<n;j++){re+=Math.cos(step*j);im+=Math.sin(step*j);}
 return {n,theta,en,re,im,phase:Math.atan2(im,re),magnitude:Math.hypot(re,im),profile:(re*re+im*im)/(n*n)};
}
export const fundamental=k=>2*gamma*gamma*1.239841984e-6/(period*(1+k*k/2));
export const photon=(x,a=0)=>mottWorld([x,0,x*a]);
export const TLS={C,E,T,h,rf,gamma,brho,rho,field,B,source,R,D,first,loss,voltage,phi,tune,period,peak,K,L,nPeriods,amplitude,launch,energy,wave,delta};
