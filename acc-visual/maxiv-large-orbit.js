// R3 · s=0 at LS01. y is vertical. Positive local horizontal x is
// radially outward, hence injected x = -13.5 mm at world z = +13.5 mm.
import {clamp,lerp,add,mul,yaw,TAU,rad} from './maxiv-time.js';
const C=528,L=26.4,dA=18*rad,wrap=(s,m=C)=>(s%m+m)%m;
const outgoing=a=>[Math.sin(a),0,-Math.cos(a)],axis=a=>[Math.cos(a),0,Math.sin(a)];
const advance=(p,a,h,l)=>add(p,mul(axis(a+h*l/2),h?2*Math.sin(h*l/2)/h:l));
// Johansson et al. JSR 2014, Appendix A. Thin correctors included.
// Each row gives block, family, centre s (m), length (m), bend (deg).
const cell=[
 ["MC1","BPM",2.346,0.05,0],
 ["MC1","CH",2.454,0,0],
 ["MC1","CV",2.504,0,0],
 ["MC1","OXX",2.6,0.1,0],
 ["MC1","QFend",2.8,0.25,0],
 ["MC1","OXY",3,0.1,0],
 ["MC1","QDend",3.275,0.25,0],
 ["MC1","DIPm",3.7832,0.75424,1.5],
 ["MC1","OYY",4.21032,0.1,0],
 ["MC1","CH",4.378,0,0],
 ["MC1","BPM",4.478,0.05,0],
 ["MC1","SDend",4.573,0.1,0],
 ["UC1","QFm",6,0.15,0],
 ["UC1","SFm",6.2,0.1,0],
 ["UC1","BPM",6.2875,0.05,0],
 ["UC1","QFm",6.4,0.15,0],
 ["UC1","CV",6.6,0,0],
 ["UC1","CH",6.65,0,0],
 ["UC1","SD",6.92811,0.1,0],
 ["UC1","DIP",7.6,1.22378,3],
 ["UC1","SD",8.27189,0.1,0],
 ["UC2","QF",8.8,0.15,0],
 ["UC2","SFo",9,0.1,0],
 ["UC2","BPM",9.0875,0.05,0],
 ["UC2","QF",9.2,0.15,0],
 ["UC2","CV",9.4,0,0],
 ["UC2","CH",9.45,0,0],
 ["UC2","SD",9.72811,0.1,0],
 ["UC2","DIP",10.4,1.22378,3],
 ["UC2","SD",11.07189,0.1,0],
 ["UC3","QF",11.6,0.15,0],
 ["UC3","SFi",11.8,0.1,0],
 ["UC3","BPM",11.8875,0.05,0],
 ["UC3","QF",12,0.15,0],
 ["UC3","CV",12.2,0,0],
 ["UC3","CH",12.25,0,0],
 ["UC3","SD",12.52811,0.1,0],
 ["UC3","DIP",13.2,1.22378,3],
 ["UC3","SD",13.87189,0.1,0],
 ["UC3","CH",14.15,0,0],
 ["UC3","CV",14.2,0,0],
 ["UC3","QF",14.4,0.15,0],
 ["UC3","BPM",14.5125,0.05,0],
 ["UC3","SFi",14.6,0.1,0],
 ["UC3","QF",14.8,0.15,0],
 ["UC4","SD",15.32811,0.1,0],
 ["UC4","DIP",16,1.22378,3],
 ["UC4","SD",16.67189,0.1,0],
 ["UC4","CH",16.95,0,0],
 ["UC4","CV",17,0,0],
 ["UC4","QF",17.2,0.15,0],
 ["UC4","BPM",17.3125,0.05,0],
 ["UC4","SFo",17.4,0.1,0],
 ["UC4","QF",17.6,0.15,0],
 ["UC5","SD",18.12811,0.1,0],
 ["UC5","DIP",18.8,1.22378,3],
 ["UC5","SD",19.47189,0.1,0],
 ["UC5","CH",19.75,0,0],
 ["UC5","CV",19.8,0,0],
 ["UC5","QFm",20,0.15,0],
 ["UC5","BPM",20.1125,0.05,0],
 ["UC5","SFm",20.2,0.1,0],
 ["UC5","QFm",20.4,0.15,0],
 ["MC2","SDend",21.827,0.1,0],
 ["MC2","BPM",21.922,0.05,0],
 ["MC2","CV",21.972,0,0],
 ["MC2","CH",22.022,0,0],
 ["MC2","OYY",22.18968,0.1,0],
 ["MC2","DIPm",22.6168,0.75424,1.5],
 ["MC2","QDend",23.125,0.25,0],
 ["MC2","OXY",23.4,0.1,0],
 ["MC2","QFend",23.6,0.25,0],
 ["MC2","OXX",23.8,0.1,0],
 ["MC2","CV",23.896,0,0],
 ["MC2","CH",23.946,0,0],
 ["MC2","BPM",24.054,0.05,0]
].map(([block,kind,s,l,degrees])=>({block,kind,s,l,degrees,a:s-l/2,b:s+l/2}));
export const largeMagnets=Array.from({length:20},(_,j)=>cell.map(m=>({...m,ls:j+1,
 a:m.a+L*j,b:m.b+L*j,s:m.s+L*j}))).flat();
// Soft ends: angles and normalised b2 per slice. Mirror about the
// middle of each 7BA. Leemann, 2014-01-29, Tables 1–6 (430 optics).
const end=[
 [.001070,.006608],[.050729,-.271428],[.074672,-.425119],[.076248,-.426048],
 [.114983,-.584884],[.152049,-.870351],[.621695,-.870701,.20424],
 [.152220,-.870751],[.152122,-.87191],[.102549,-.555557],[.001579,.011839],[.000090,-.000129]
];
const half=[[1.094181,-.864858,.36189],[.151199,-.864908],[.151101,-.866059],
 [.101861,-.551829],[.001569,.011759],[.000089,-.000128]];
const quad={QF:4.030076,QFm:3.773995,QFend:3.653849,QDend:-2.503663};
const sext={SD:-116.625,SDend:-170,SFm:170,SFo:174,SFi:207.412};
const oct={OXX:-1648.58,OXY:3270.14,OYY:-1420.22};
const slices=[];
let s0=0,theta=0,pos=[0,0,0],integral=0;
function insert(l,kind='drift',h=0,k=0){
 if(l<1e-9)return;
 slices.push({a:s0,b:s0+l,l,h,k,p:pos,angle:theta,kind,loss:integral});
 pos=advance(pos,theta,h,l);s0+=l;theta+=h*l;integral+=h*h*l;
}
for(const {kind,a,s,l,degrees} of cell){
 if(!l)continue;
 insert(a-s0);
 if(!degrees){insert(l,kind,0,quad[kind]||0);continue;}
 const pieces=kind==='DIP'?[...half.slice().reverse(),...half]:s<L/2?end:end.slice().reverse();
 const scale=degrees*rad/pieces.reduce((v,[ang])=>v+ang,0);
 for(const [ang,k,dl=.05] of pieces)insert(dl,kind,ang*scale/dl,k);
}
insert(L-s0);
function find(z,list=slices){
 let lo=0,hi=list.length;
 while(hi>lo+1){let i=(lo+hi)>>1;if(list[i].a<=z)lo=i;else hi=i;}
 return list[lo];
}
const centre=[0,0,pos[0]/Math.sin(dA)];
const origins=Array.from({length:20},(_,j)=>add(centre,mul(outgoing(j*dA),centre[2])));
function frame(s){
 const v=wrap(s),j=Math.min(19,Math.floor(v/L)),z=v-j*L,m=find(z),l=z-m.a;
 const angle=j*dA+m.angle+m.h*l,p=add(origins[j],yaw(j*dA,advance(m.p,m.angle,m.h,l)));
 return {p,t:axis(angle),n:outgoing(angle),theta:angle,h:m.h,kind:m.kind};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export const largeRing={at,dir,C,centre,frame};
export function offsetAt(s,x=0,y=0){const {p,n}=frame(s);return [p[0]+x*n[0],y+x*n[1],p[2]+x*n[2]];}
export const nanoSource=at(52.8),nanoDirection=v=>yaw(2*dA,v),nanoWorld=v=>add(nanoSource,nanoDirection(v));
export const largeIDs=[
 ['NanoMAX',3,'IVU',18,1.998],['DanMAX',4,'IVU',16,3],['BALDER',8,'IVW',50,2],
 ['ForMAX',9,'IVU',17,3],['CoSAXS',10,'IVU',19.3,2],['BioMAX',11,'IVU',18,2],
 ['MicroMAX',12,'IVU',18,3],['Veritas',16,'EPU',48,4],['HIPPIE',17,'EPU',53,4],
 ['SoftiMAX',18,'EPU',48,4]
].map(([name,ls,type,mm,l])=>{
 const s=(ls-1)*L;return {name,ls,type,mm,l,s,p:at(s),t:dir(s),a:s-l/2,b:s+l/2};
});
// Short-straight assignments follow the published vacuum layout. One
// LC group in sectors 13-15, six mains straddling the injection region.
export const RF=[1,13,14,15,16,17,18,19,20].map(ls=>({ls,s:(ls-1)*L+21.126,main:ls<13||ls>15}));
const rf=99.931,T=176000/rf,gamma=3000/.51099895,period=.018,lambda=1.239841984e-10;
const K=Math.sqrt(2*(2*gamma**2*lambda*5/period-1)),U=363.8,V=1020,phi=Math.PI-Math.asin(U/V);
export function turnLoss(s){
 const n=Math.floor(s/L),v=s-n*L,m=find(v);
 return U*(n+(m.loss+(v-m.a)*m.h*m.h)/integral)/20;
}
export function turnGain(s){
 const v=wrap(s);return U*(Math.floor(s/C)+RF.reduce((sum,m)=>sum+(m.main?clamp(.5+(v-m.s)/.126):0),0)/6);
}
export const rfField=(x,strength=1)=>V*Math.sin(phi+x)-strength*.90*V*Math.cos(phi)*Math.sin(3*x)/3;
// M is the exact two-by-two linear map of each constant-field slice.
// Fifth and sixth terms transport the inhomogeneous dispersion equation.
function matrix(m,l,vertical=false){
 const k=vertical?-m.k:m.k+m.h*m.h;
 if(!k)return [1,l,0,1,0,0];
 const q=Math.sqrt(Math.abs(k)),d=l*q,A=k>0?Math.cos(d):Math.cosh(d),B=(k>0?Math.sin(d):Math.sinh(d))/q;
 return [A,B,-k*B,A,(1-A)*m.h/k,m.h*B];
}
const apply=([a,b,c,d],x,v)=>[a*x+b*v,c*x+d*v];
function opticsMap(pl){
 let x=1,p=0,y=0,r=1,d=0,t=0;
 const field=[];
 for(const m of slices){
  field.push({x,y,d,t,p,r,a:m.a});
  const M=matrix(m,m.l,pl);
  [x,p]=apply(M,x,p);[y,r]=apply(M,y,r);[d,t]=apply(M,d,t);d+=M[4];t+=M[5];
 }
 const mu=pl?TAU-Math.acos(x):TAU*2+Math.acos(x);
 return {field,beta:y/Math.sin(mu),tune:20*mu/TAU};
}
const H=opticsMap(false),Y=opticsMap(true),ip=1.902,mik=28.302;
export const LI={C,L,ip,mik,rf,T,gamma,K,lambda,period,U,V,phi,tau:15.725,
 amplitude:period*K/(TAU*gamma),qx:H.tune,qy:Y.tune,bx:H.beta,by:Y.beta};
export function optics(s){
 const w=wrap(s,L),m=find(w);
 function propagate(o,v){
  const {x,y,p,r,d,t}=find(w,o.field),[a,b,,,f]=matrix(m,w-m.a,v);
  return {beta:(a*x+b*p)**2*o.beta+(a*y+b*r)**2/o.beta,eta:a*d+b*t+f};
 }
 const h=propagate(H,false);return {bx:h.beta,by:propagate(Y,true).beta,eta:h.eta};
}
// x, x' in mm and mrad. Odd interpolating field through the published
// MIK design point. This curve is not a field measurement.
export function fieldMIK(x){
 const u=x/4.66;return 1.176*4*u**3/(1+3*u**4);
}
export const sampleMIK=ns=>Math.abs(ns)>=1750?0:Math.cos(Math.PI*ns/3500);
export const invariant=(x,xp)=>(x-(mik-L)*xp)**2/H.beta+H.beta*xp*xp;
// Cache one shared map per short slice. Each bunch has independent
// coordinates after its own field sample. Keep the midpoint thin kick
// separate from the two exact linear half maps, including on reverse seek.
function steps(from,to,first,last){
 const nodes=[];
 for(let n=first;n<=last;n++)for(const m of slices){
  const a=Math.max(from,m.a+n*L),b=Math.min(to,m.b+n*L);
  if(b<=a+1e-10)continue;
  const count=Math.ceil((b-a)/.032),l=(b-a)/count,M=matrix(m,l/2);
  for(let i=0;i<count;i++)nodes.push({a:a+l*i,m,l,M,i:nodes.length*2});
 }
 return {from,to,nodes};
}
const approach=steps(ip,mik,0,1),lap=steps(mik,mik+C+.6,1,21);
function propagate(path,x,xp){
 const states=new Float64Array(path.nodes.length*2+2);
 states[0]=x;states[1]=xp;
 for(const {m,l,M,i} of path.nodes){
  [x,xp]=apply(M,x,xp);
  xp-=l*((sext[m.kind]||0)*.001*x*x+(oct[m.kind]||0)*1e-6*x**3);
  [x,xp]=apply(M,x,xp);states[i+2]=x;states[i+3]=xp;
 }
 return states;
}
const initial=propagate(approach,-13.5,0),hit=initial.at(-2),before=initial.at(-1);
export const kicks=Array.from({length:10},(_,j)=>{
 const time=j*T/176,envelope=sampleMIK(time),delta=envelope*fieldMIK(hit),after=before+delta;
 return {x:hit,before,after,envelope,time,delta,beforeAction:invariant(hit,before),afterAction:invariant(hit,after)};
});
const paths=[];
export function trackAt(s,j=0){
 const prior=s<mik,path=prior?approach:lap;
 const states=prior?initial:(paths[j]??=propagate(lap,hit,kicks[j].after));
 const z=clamp(s,path.from,path.to),node=find(z,path.nodes);
 const u=clamp(z-node.a,0,node.l),exit=u>=node.l*.5;
 const i=node.i+(exit?2:0),length=exit?u-node.l:u;
 const [x,xp]=apply(matrix(node.m,length),states[i],states[i+1]);
 return {x,xp};
}
