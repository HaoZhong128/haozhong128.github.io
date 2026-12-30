import {switchEntry,bl2Entry,bl3Entry} from './sac-feed-orbit.js';
import {TAU,add,sub,mul,unit,clamp,ease} from './sac-time.js';
export {switchEntry,bl2Entry,bl3Entry};
const hc=1.239841984e-6,period=.018,periods=277,step=6.15,margin=(5-period*periods)/2;
export const delay={a:8*step,l:5.1,c:8*step+2.55,b:8*step+5.1,drift:1.6,magnet:.3};
export const chicane=[0,1.9,2.9,4.8].map((v,i)=>({a:delay.a+v,b:delay.a+v+.3,n:i===0||i===3?1:-1}));
export function delayKick(fs){return Math.sqrt(Math.max(0,fs)*2.99792458e-7/(delay.drift+2*delay.magnet/3));}
export function detour(x,fs=0){
 let z=0,slope=0,extra=0;
 for(const m of chicane){
  const t=clamp(x-m.a,0,.3),k=m.n*delayKick(fs)/.3;
  z+=k*t*(x-m.a-.5*t);slope+=k*t;
 }
 const a=delay.a;
 for(const [q,l,m,b] of [[0,.3,1,0],[.3,1.6,0,1],[1.9,.3,-1,1],[2.9,.3,-1,0],[3.2,1.6,0,-1],[4.8,.3,1,-1]]){
  const t=clamp(x-a-q,0,l);
  extra+=.5*delayKick(fs)**2*(b*b*t+b*m*t*t/.3+(m/.3)**2*t**3/3);
 }
 return {z,slope,extra,fs:extra/2.99792458e-7};
}
export function resonance(K,energy){
 const gamma=energy/.00051099895;return 2*gamma*gamma*hc/(period*(1+K*K/2));
}
function branch(hard){
 const entry=hard?bl3Entry.focus:bl2Entry.focus,energy=hard?7.8:6.5,photon=hard?10010:resonance(2.6,6.5);
 const gamma=energy/.00051099895,lambda=hc/photon,K=Math.sqrt(2*(2*lambda*gamma**2/period-1)),n=hard?21:18;
 const field=K/(93.3729*period),amplitude=K*period/(TAU*gamma),name=hard?'BL3':'BL2';
 const ids=Array.from({length:n},(_,j)=>{
  const a=j*step+(hard&&j>=8?delay.l+1.15:0);
  return {a,b:a+5,start:a+margin,end:a+5-margin,i:j+1,c:a+2.5};
 });
 const length=ids.at(-1).b,axis=x=>add(entry,[x,0,0]),exit=axis(length);
 const gaps=ids.slice(0,-1).map(m=>m.b);if(hard)gaps.splice(8,0,delay.b);
 return {entry,exit,energy,photon,period,gamma,lambda,K,n,periods,field,amplitude,margin,ids,length,axis,gaps,hard,name};
}
export const BL2=branch(false),BL3=branch(true);
export const bl3World=v=>add(BL3.exit,v),bl3Direction=v=>v.slice(),bl2World=v=>add(BL2.exit,v);
export const scale=B=>B.hard?3800:3010;
export function pathPoint(B,x,magnify=1){
 const m=B.ids.find(d=>d.start<x&&x<d.end);
 if(!m)return B.axis(x);
 const phase=TAU*(x-m.start)/B.period;
 return add(B.axis(x),[0,0,B.amplitude*magnify*(1-Math.cos(phase))]);
}
export const fieldLength=(B,x)=>B.ids.reduce((z,m)=>z+clamp(x-m.start,0,m.end-m.start),0);
export const moduleAt=(B,x)=>B.ids.find(m=>m.b>=x)?.i||B.n;
// The radiation group shows the 6.65 m downward bend and 20° exit.
// Remaining distances to the graphite block are illustrative.
function dump(B){
 const a=.82,L=6.65,angle=20*Math.PI/180,rho=L/angle,end=18.74;
 function theta(s){return clamp(s-a,0,L)/rho;}
 function local(s){
  const q=theta(s),d=Math.max(0,s-a-L);
  return [Math.min(a,s)+rho*Math.sin(q)+d*Math.cos(q),-rho*(1-Math.cos(q))-d*Math.sin(q),0];
 }
 const at=s=>add(B.exit,local(s)),dir=s=>[Math.cos(theta(s)),-Math.sin(theta(s)),0];
 return {B,a,L,angle,rho,end,theta,at,dir,local};
}
export const bl2Dump=dump(BL2),bl3Dump=dump(BL3);
