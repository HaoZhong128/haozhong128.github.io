// Local origin LS01 centre. y is up. Outward horizontal x on a beam
// diagram is -z here, hence the injected x=-17 mm starts at z=+17 mm.
import {clamp,TAU,lerp,add,mul} from './maxiv-time.js';
const R=Math.PI/12,C=96,wrap=(s,N=C)=>s>=0&&s<N?s:(s%N+N)%N;
// Half cell of Johansson, IPAC 2011 WEPO016, Table 1.
// The two halves of SQFi share one continuous iron pole.
const half=[
 ['long',1.75],['BPM',.05],['SQFo',.2,5.7367,36.677],
 ['SCo',.05],['drift',.08],['SDo',.1,0,-91.922],['drift',.09],
 ['DIP',1,-1.348],['drift',.19],['SDi',.1,0,-73.226],
 ['drift',.14],['SCi',.05]
];
const names=[...half,['SQFi',.4,4.9985,28.04],...half.slice().reverse()];
const axis=a=>[Math.cos(a),0,Math.sin(a)],out=a=>[Math.sin(a),0,-Math.cos(a)];
const arc=(a,L,k)=>k?mul(axis(a+k*L/2),Math.sin(k*L/2)*2/k):mul(axis(a),L);
const periods=[],cell=[];
let start=0,theta=0,p=[0,0,0];
for(const [id,L,k1=0,k2=0] of names){
 const k=id==='DIP'?R:0;
 cell.push({a:start,b:start+L,L,id,k,k1,k2,theta,p,turn:k*L});
 p=add(p,arc(theta,L,k));start+=L;theta+=k*L;
}
const centre=[0,0,p[0]/Math.sin(theta)];
const rotate=(a,[x,y,z])=>[Math.cos(a)*x-Math.sin(a)*z,y,Math.sin(a)*x+Math.cos(a)*z];
export const smallLattice=[];
for(let i=0;i<12;i++){
 const alpha=2*R*i,base=add(centre,mul(out(alpha),centre[2]));
 const list=cell.map(m=>({...m,a:m.a+8*i,b:m.b+8*i,s:m.a+8*i+m.L/2,ls:i+1,
  p:add(base,rotate(alpha,m.p)),theta:alpha+m.theta}));
 periods.push(list);smallLattice.push(...list);
}
function locate(s){
 const v=wrap(s),a=periods[Math.floor(v/8)];
 return a.find(m=>v<m.b)||a.at(-1);
}
function frame(s){
 const m=locate(s),l=wrap(s)-m.a,a=m.theta+l*m.k;
 const point=add(m.p,arc(m.theta,l,m.k));
 return {p:point,t:axis(a),n:out(a),up:[0,1,0],theta:a};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export const smallRing={C,at,dir,centre,frame,locate};
export function offsetAt(s,x=0,y=0){
 const {n,p}=frame(s);return [p[0]+x*n[0],y,p[2]+x*n[2]];
}
export const smallIDs=[
 ['FlexPES',7,54.4,48,false],['SPECIES',8,61,41.5,true],['Bloch',10,84,28,true],
 ['MAXPEEM',11,58,2.60/.058,true],['FinEstBeAMS',12,95.2,26,true]
].map(([name,ls,mm,count,epu])=>{
 const s=(ls-1)*8,L=count*mm*.001;
 return {name,ls,s,p:at(s),d:dir(s),period:mm*.001,count,epu,L,a:s-L/2,b:s+L/2};
});
export const blochOrigin=at(72),blochDirection=([x,y,z])=>[z,y,-x],blochWorld=v=>add(blochOrigin,blochDirection(v));
export const RF=[-1.16,-.32,.42,1.07].map((v,j)=>({s:32+v,main:j<2,L:j<2?.65:.41,name:(j<2?'RF':'LC')+(1+(j%2))}));
const rf=99.931,T=32000/rf,gamma=1500/.51099895,lambda=1239.841984/21,period=.084;
const K=Math.sqrt(2*(2*gamma**2*lambda*1e-9/period-1));
const dipoles=smallLattice.filter(d=>d.id==='DIP');
const advance=(s,m)=>clamp((s-m.a)/m.L);
const total=(s,f)=>Math.floor(s/C)*130+f(wrap(s));
export const turnLoss=s=>total(s,x=>dipoles.reduce((a,m)=>a+117/24*advance(x,m),0)+smallIDs.reduce((a,m)=>a+13/5*advance(x,m),0));
export const turnGain=s=>total(s,x=>RF.slice(0,2).reduce((a,m)=>a+65*clamp(.5+(x-m.s)/.14),0));
// Positive delay means late. The restoring slope must be negative for
// positive compaction. The ideal passive term has no net centre gain.
const phi=Math.PI-Math.asin(130/560),landau=-.90*560*Math.cos(phi)/3;
export const rfField=(phase,lc=true)=>560*Math.sin(phi+phase)+(lc?landau*Math.sin(phase*3):0);
export const rfPhase=phi,landauPeak=landau;
// Symplectic hard-edge transport of x, x' in mm and mrad. K1 includes
// sector focusing. The sextupole coefficients in the table are B''/(2 Bρ).
function matrix(m,l,plane=0){
 const k=plane?-m.k1:m.k1+m.k*m.k;
 if(!k)return [1,l,0,1];
 const q=Math.sqrt(Math.abs(k)),z=q*l,A=k>0?Math.cos(z):Math.cosh(z),B=(k>0?Math.sin(z):Math.sinh(z))/q;
 return [A,B,-k*B,A];
}
const apply=([a,b,c,d],x,xp)=>[a*x+b*xp,c*x+d*xp];
function twiss(pl){
 let x=1,xp=0,y=0,yp=1;
 for(const m of cell){const M=matrix(m,m.L,pl);[x,xp]=apply(M,x,xp);[y,yp]=apply(M,y,yp);}
 const phase=pl?Math.acos(x):TAU-Math.acos(x);
 return {phase,q:12*phase/TAU,beta:y/Math.sin(phase)};
}
const horizontal=twiss(0),vertical=twiss(1),ip=1.252,mik=15.7;
export const SI={ip,mik,dk:14.8,rf,T,gamma,lambda,period,K,
 amplitude:K*period/(TAU*gamma),chargePerBucket:.5*T/32,beta:horizontal.beta,betaY:vertical.beta,
 qx:horizontal.q,qy:vertical.q,pulse:4*T,verticalDecay:7.5};
export function betaAt(s,plane=0){
 let x=1,xp=0,y=0,yp=1;
 const w=wrap(s,8),b=plane?SI.betaY:SI.beta;
 for(const m of cell){
  if(m.a>=w)break;
  const M=matrix(m,Math.min(m.L,w-m.a),plane);[x,xp]=apply(M,x,xp);[y,yp]=apply(M,y,yp);
 }
 return x*x*b+y*y/b;
}
// Illustrative odd field with octupole-like central suppression, scaled
// to the design example +2.75 mrad at −8.6 mm. It is not a field survey.
export function fieldMIK(x){
 const u=x/8.6;return -2.75*3*u**3/(1+2*u**4);
}
export function sampleMIK(t){
 return Math.abs(t)>=2*T?0:Math.cos(Math.PI*t/(4*T))**(Math.log(.60)/Math.log(Math.SQRT1_2));
}
export const ellipse=(x,xp,ds=mik-16)=>(x-ds*xp)**2/SI.beta+SI.beta*xp*xp;
function history(j){
 const nodes=[],kicks=[];
 let x=-17,xp=0;
 function save(s){nodes.push({s,x,xp});}
 save(ip);
 for(let turn=0;turn<4;turn++)for(const m of smallLattice){
  const a=Math.max(ip,m.a+turn*C),b=m.b+turn*C;
  if(b<=a)continue;
  function step(l,h){
   const n=Math.ceil((h-l)/.052),L=(h-l)/n,M=matrix(m,L/2);
   for(let i=0;i<n;i++){
    [x,xp]=apply(M,x,xp);xp-=x*x*m.k2*.001*L;[x,xp]=apply(M,x,xp);save(l+L*(i+1));
   }
  }
  const u=mik+turn*C;
  if(turn<3&&a<u&&u<b){
   step(a,u);
   const time=(turn+j/32)*T,g=sampleMIK(time),delta=fieldMIK(x)*g;
   kicks.push({s:u,time,x,before:xp,after:xp+delta,delta,g,actionBefore:ellipse(x,xp),actionAfter:ellipse(x,xp+delta)});
   xp+=delta;save(u);step(u,b);
  }else step(a,b);
 }
 return {kicks,nodes};
}
export const smallPaths=Array.from({length:10},(_,j)=>history(j));
export function trackAt(s,j=0){
 const list=smallPaths[j].nodes;
 if(s<=ip)return list[0];if(s>=list.at(-1).s)return list.at(-1);
 let lo=0,hi=list.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(list[mid].s<=s)lo=mid;else hi=mid;}
 const a=list[lo],b=list[hi],u=(s-a.s)/(b.s-a.s);
 return {s,x:lerp(a.x,b.x,u),xp:lerp(a.xp,b.xp,u)};
}
