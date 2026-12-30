import {TAU,add,mul,sub,yaw,clamp,ease,lerp} from './tps-time.js';
// Long straight 01 injection, +Z inward, clockwise. Positions
// interpolated from PAC 2009 Fig 1 using the printed longitudinal scale.
const C=518.4,E=3,h=864,T=C/.299792458,rf=h*1000/T,gamma=3000/.51099895;
const delta=.8,bend=TAU/48,brho=E/.299792458,Lb=1.10,rho=Lb/bend,field=brho/rho;
const wrap=(s,m=C)=>(s%m+m)%m;
const station=port=>{const i=(port-1)/2;return wrap(Math.floor(i/4)*86.4+[0,23.04,43.2,63.36][i%4]-delta);};
export const tpsStraights=Array.from({length:24},(_,j)=>({s:station(2*j+1),n:2*j+1,name:String(2*j+1).padStart(2,'0'),l:j%4?7:12}));
const source=station(19),R=station(29),D=station(41);
export const tpsRF=[R,station(35)];
export const tpsMagnets=[],tpsMonitors=[],tpsCorrectors=[];
export const tpsKickers=[-5,-1.4,1.4,5].map((x,j)=>({s:x-delta,name:'K'+(j+1),l:.6,pol:j===0||j===3?1:-1}));
const half=[[6.155,0.3,-1],[6.78,0.25,1],[7.33,0.6,1],[8.475,0.3,-1],[8.88,0.25,-1],[9.925,1.1,1],[11.18,0.3,-1],[11.73,0.25,-1],[12.43,0.3,1],[12.96,0.25,1],[13.49,0.3,1],[14.19,0.25,-1],[14.74,0.3,-1],[15.995,1.1,1],[17.01,0.3,-1],[17.41,0.25,-1],[18.26,0.6,1],[18.81,0.25,1],[19.385,0.3,-1],[26.695,0.3,-1],[27.27,0.25,1],[27.825,0.6,1],[28.67,0.25,-1],[29.07,0.3,-1],[30.085,1.1,1],[31.34,0.3,-1],[31.89,0.25,-1],[32.59,0.3,1],[33.12,0.25,1],[33.65,0.3,1],[34.35,0.25,-1],[34.9,0.3,-1],[36.155,1.1,1],[37.17,0.3,-1],[37.57,0.25,-1],[38.42,0.6,1],[38.97,0.25,1],[39.545,0.3,-1]];
const Qfamily=[0,1,2,3,4,4,3,5,6,7,7,6,5,3,4,4,3,5,6,7];
// Fit to the operating tunes. The values illustrate linear focusing.
const gradients=[-0.8607552736890594,1.288212660705333,-1.5253667615939943,-0.6820399731425911,1.5160427348884356,-1.6465170631006194,1.475342309217236,-1.289575913349094,-1.826597302871244,1.6226928172751467,-1.9997998034204252,-1.2788837979440806,1.8478904821425046];
function magnet(s,l,type,k,name){
 const h=type==='B'?bend/l:0;
 tpsMagnets.push({name,s,l,type,h,k,a:s-l/2,b:s+l/2,field:h*brho});
}
for(let j=0;j<6;j++){
 const base=86.4*j-delta;
 for(const side of [0,1]){
  let i=0;
  for(const [z,l,sign] of half){
   const s=base+(side?86.4-z:z);
   if(l>1)magnet(s,l,'B',0,'B');
   else if(l===.25)magnet(s,l,'S',sign*20,sign>0?'SF':'SD');
   else{
    const k=Qfamily[i++],mirror=(j+side)%2===1;
    magnet(s,l,'Q',gradients[mirror&&k<3?10-k:k],sign>0?'QF':'QD');
   }
  }
  for(const z of [5.81,7.98,9.12,10.779,12.112,13.84,15.11,16.648,17.782,19.723,26.359,28.319,29.459,30.902,31.992,34.009,35.385,36.89,37.982,39.873]){
   const loc=base+(side?86.4-z:z);tpsMonitors.push(loc);
  }
 }
 if(j%2===1)for(let k=-1;k<=1;k++)magnet(base+.9*k,.6,'Q',gradients[k?11:12],k?'QDm':'QFm');
}
tpsMagnets.sort((a,b)=>a.s-b.s);
const B=tpsMagnets.filter(m=>m.type==='B'),first=B[0].s;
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
export const tpsRing={C,at,dir,frame,centre:mul(at(C/2),.5)};
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}

export const powderWorld=v=>add(at(source),powderDirection(v));
export const powderDirection=v=>yaw(frame(source).theta,v);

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
for(const m of tpsMagnets){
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
 return {bx:v.beta,by:w.beta,ax:v.alpha,ay:w.alpha,eta:v.eta,m11:x[0],m12:x[1],sx:1e6*Math.sqrt(v.beta*1.6e-9+(v.eta*.000886)**2),sy:1e6*Math.sqrt(w.beta*16e-12)};
}


export const tpsIDs=[
 [5,'IU22',3.08,140],[7,'IU22',2.09,95],[9,'IU22A',3.08,140,-3.34],
 [13,'IU24',2.064,86],[15,'CUT18',1.98,110],[19,'CU15',1.995,133],[21,'IUT22',3.08,140],
 [23,'IU22',3.08,140],[25,'IU22A',3.08,140,-3.34],[27,'EPU66',3.168,48],
 [39,'EPU168',3.024,18],[41,'EPU48 A',3.216,67,-3.34],[41,'EPU48 B',3.216,67,3.34],[45,'EPU46',3.772,82],
].map(([port,name,l,n,d=0])=>({port,name,l,n,s:station(port)+d,type:name.startsWith('EPU')?'EPU':name[0]==='C'?'CU':'U'}));
// The machine status page lists gaps. A beamline may still be under construction.
export const surveyedGaps=[{port:31,name:'31A · W100',s:station(31),l:.6},{port:47,name:'47A · IUT24',s:station(47),l:3}];
export const tpsPorts=tpsIDs.filter(m=>m.name!=='EPU48 A').map(m=>({...m,p:at(m.s),t:dir(m.s)}));
export function bump(s){
 const q=wrap(s+C/2)-C/2+delta;
 return 16.2*clamp((5-Math.abs(q))/3.6);
}
const tune=26.16;
export const pulsePower=t=>Math.cos(Math.PI*clamp(t,-2750,2750)/5500);
export function track(z){
 const s=wrap(z),g=pulsePower(z*T/C),stored=bump(z)*g;
 const turn=Math.floor(z/C),mat=pair(s).x;
 let a=8.3,b=0;
 for(let i=0;i<Math.min(turn,2);i++)[a,b]=[mx[0]*a+mx[1]*b,mx[2]*a+mx[3]*b];
 const x=stored+mat[0]*a+mat[1]*b;
 return {x,g,bump:stored,p:offset(z,.001*x),stored:offset(z,.001*stored)};
}
// Bend-only energy loss from the second radiation integral.
const weight=B.reduce((a,b)=>a+b.h*b.h*b.l,0),loss=88.46*E**4*weight/TAU,voltage=3200,phi=Math.PI-Math.asin(loss/voltage);
export function budget(s){
 const z=s>0&&wrap(s)<1e-9?C:wrap(s),gain=tpsRF.reduce((a,r)=>a+loss*.5*ease(z,r-.144,r+.144),0);
 const spent=B.reduce((a,b)=>a+loss/weight*b.h*b.h*b.l*clamp((z-b.a)/b.l),0);
 return {gain,spent,balance:gain-spent};
}

export const critical=B=>.665*E*E*B;
const period=.015,nPeriods=133,L=period*nPeriods,energy=16000,wave=1.239841984e-6/energy;
const harmonic=5,K=Math.sqrt(2*(2*harmonic*wave*gamma**2/period-1)),peak=K/(93.3729*period),amplitude=K*period/(TAU*gamma),launch=period/2;
export const resonance=(theta=0,n=harmonic)=>2*n*gamma*gamma*1.239841984e-6/(period*(1+K*K/2+(gamma*theta)**2));
// Complex sum of the field of one electron over N equal magnetic periods.
export function periodSum(n,theta=0,en=energy){
 const x=harmonic*Math.PI*(en/resonance(theta)-1),v=Math.sin(x);
 if(Math.abs(v)<1e-10)return {amplitude:n,phase:0};
 return {amplitude:Math.sin(n*x)/v,phase:(n-1)*x};
}
export function coherence(n,theta=0,en=energy){
 return (periodSum(n,theta,en).amplitude/n)**2;
}
export function oscillation(x,scale=1){
 const phase=TAU*clamp(x+L*.5,0,L)/period;
 const z=amplitude*(1-Math.cos(phase)),slope=K/gamma*Math.sin(phase);
 return {z,slope,b:Math.abs(x)>L*.5?0:peak*Math.cos(phase),p:powderWorld([x,0,z*scale])};
}
export const photon=(x,a=0)=>powderWorld([x,0,x*a]);
export const TPS={C,E,T,h,rf,gamma,brho,rho,field,B,source,R,D,first,loss,voltage,phi,tune,period,peak,K,L,nPeriods,amplitude,launch,energy,wave,delta,harmonic};
