import {softFeedEnd as athosEntry,hardFeedEnd as aramisEntry,feedEnd as switchEntry} from './swiss-feed-orbit.js';
import {swissSurvey} from './swiss-feed-survey.js';
import {TAU,add,sub,mul,unit,clamp,ease} from './swiss-time.js';
export {switchEntry,athosEntry,aramisEntry};
const hc=1.239841984e-6,flight=.000000299792458;
export function resonance(K,energy,period){
 const gamma=energy/.00051099895;return 2*gamma*gamma*hc/(period*(1+K*K/2));
}
export const delay={a:22.4575,l:2.12,c:23.5175,b:24.5775,drift:.38,magnet:.3,fs:100};
export const chicane=[0,.68,1.14,1.82].map((v,i)=>({a:delay.a+v,b:delay.a+v+.3,n:i===0||i===3?-1:1}));
export function delayKick(fs){return Math.sqrt(Math.max(0,fs)*flight/(delay.drift+2*delay.magnet/3));}
export function detour(x,fs=delay.fs){
 let z=0,slope=0,extra=0;
 for(const m of chicane){
  const t=clamp(x-m.a,0,.3),k=m.n*delayKick(fs)/.3;
  z+=k*t*(x-m.a-.5*t);slope+=k*t;
 }
 for(const [q,l,m,b] of [[0,.3,1,0],[.3,.38,0,1],[.68,.3,-1,1],[1.14,.3,-1,0],[1.44,.38,0,-1],[1.82,.3,1,-1]]){
  const t=clamp(x-delay.a-q,0,l);
  extra+=.5*delayKick(fs)**2*(b*b*t+b*m*t*t/.3+(m/.3)**2*t**3/3);
 }
 return {z,slope,extra,fs:extra/flight};
}
function branch(hard){
 const entry=hard?aramisEntry.focus:athosEntry.focus,energy=hard?5.8:3.15,photon=hard?9000:531;
 const gamma=energy/.00051099895,period=hard?.015:.038,periods=hard?265:52,body=hard?4:2,gap=hard?.75:.8,n=hard?13:16;
 const margin=(body-periods*period)*.5,name=hard?'Aramis':'Athos';
 const ids=Array.from({length:n},(_,j)=>{
  const a=j*(body+gap)+(!hard&&j>=8?2.8:0),line=!hard&&j>=8?405:photon;
  const lambda=hc/line,K=Math.sqrt(2*(2*lambda*gamma**2/period-1));
  return {a,b:a+body,start:a+margin,end:a+body-margin,i:j+1,c:a+body*.5,photon:line,lambda,K,field:K/(93.3729*period),amplitude:K*period/(TAU*gamma),vertical:line===405};
 });
 const length=ids.at(-1).b,axis=x=>add(entry,[x,0,0]),exit=axis(length);
 const gaps=ids.slice(0,-1).map(m=>m.b);
 const equipment=swissSurvey.filter(([id])=>hard?/^SAR(UN(0[3-9]|1[0-9]|20)|BD)/.test(id):/^SAT(UN(0[6-9]|1[0-9]|2[012])|MA02|BD)/.test(id))
 .map(([id,s,x,y,z,l,ref,type,roll,theta])=>({id,s,x:x-entry[0],y:Math.abs(y)<1e-4?0:y,z:z-entry[2],l,ref,type,roll,theta}));
 return {entry,exit,energy,photon,period,gamma,n,periods,body,gap,margin,ids,length,axis,gaps,hard,name,equipment};
}
export const ATHOS=branch(false),ARAMIS=branch(true);
export const aramisWorld=v=>add(ARAMIS.exit,v),aramisDirection=v=>v.slice(),athosWorld=v=>add(ATHOS.exit,v);
export const scale=B=>B.hard?3750:680;
export function pathPoint(B,x,magnify=1){
 const m=B.ids.find(d=>d.start<x&&x<d.end);
 if(!m)return !B.hard&&x>delay.a&&x<delay.b?add(B.axis(x),[0,0,detour(x).z]):B.axis(x);
 const phase=TAU*(x-m.start)/B.period,r=m.amplitude*magnify*(1-Math.cos(phase));
 return add(B.axis(x),m.vertical?[0,r,0]:[0,0,r]);
}
export const fieldLength=(B,x)=>B.ids.reduce((z,m)=>z+clamp(x-m.start,0,m.end-m.start),0);
export const moduleAt=(B,x)=>B.ids.find(m=>m.b>=x)?.i||B.n;
// Construct the vertical arc from the PI of the surveyed AFD1, then
// follow its exit tangent past the energy screen to the copper block.
function dump(B){
 const m=B.equipment.find(k=>k.type==='AFD1'),L=m.l,angle=m.theta*Math.PI/180,rho=L/angle;
 const a=m.x-B.length-rho*Math.tan(angle*.5),projection=a+rho*Math.sin(angle);
 const station=u=>a+L+(u.x-B.length-projection)/Math.cos(angle);
 const end=station(B.equipment.find(k=>k.id.includes('SDMP'))),monitor=B.equipment.find(k=>k.id.startsWith(B.hard?'SARBD02-DSCR':'SATBD02-DSCR'));
 // In the Holy List ref=0 marks the *entrance* of the 137 mm housing.
 // Place the detector face at its mechanical centre in this schematic.
 const screen=station(monitor)+(monitor.ref===0?monitor.l/2:0);
 function theta(s){return clamp(s-a,0,L)/rho;}
 function local(s){
  const q=theta(s),d=Math.max(0,s-a-L);
  return [Math.min(a,s)+rho*Math.sin(q)+d*Math.cos(q),-rho*(1-Math.cos(q))-d*Math.sin(q),0];
 }
 const at=s=>add(B.exit,local(s)),dir=s=>[Math.cos(theta(s)),-Math.sin(theta(s)),0];
 return {B,a,L,angle,rho,end,theta,at,dir,local,screen,station};
}
export const athosDump=dump(ATHOS),aramisDump=dump(ARAMIS);
