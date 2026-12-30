import {softFeedEnd as sudEntry,hardFeedEnd as sbpEntry,feedEnd as switchEntry} from './sx-feed-orbit.js';
import {TAU,add,sub,mul,unit,clamp,ease} from './sx-time.js';
export {switchEntry,sudEntry,sbpEntry};
const hc=1.239841984e-6,flight=.000000299792458;
export function resonance(K,energy,period){
 const gamma=energy/.00051099895;return 2*gamma*gamma*hc/(period*(1+K*K/2));
}
export const echo={wavelength:266e-9,h:46,A1:3,A2:3.5,B1:49.9/3.5+.55,B2:49.9/(46*3.5),spread:1e-4};
function compressor(i,a,l,w,drift,B){
 const R56=B*echo.wavelength/(TAU*echo.spread),theta=Math.sqrt(R56/(2*(drift+2*w/3)));
 const bends=[0,w+drift,l-2*w-drift,l-w].map((q,j)=>({a:a+q,b:a+q+w,n:j===0||j===3?-1:1}));
 return {i,a,b:a+l,l,w,c:a+l*.5,drift,bends,R56,theta};
}
export const delays=[compressor(1,1.18,12,.64,4.16,echo.B1),compressor(2,14.76,3,.27,.698,echo.B2)];
export const modulators=[[0,.75],[13.61,14.36]];
export function detour(x){
 let z=0,slope=0,progress=[];
 for(const c of delays){
  let r=0;
  for(const m of c.bends){
   const t=clamp(x-m.a,0,c.w),k=c.theta*m.n/c.w;
   z+=k*t*(x-m.a-.5*t);slope+=k*t;
  }
  for(const [q,l,k,b] of [[0,c.w,1,0],[c.w,c.drift,0,1],[c.w+c.drift,c.w,-1,1],[c.l-2*c.w-c.drift,c.w,-1,0],[c.l-c.w-c.drift,c.drift,0,-1],[c.l-c.w,c.w,1,-1]]){
   const t=clamp(x-c.a-q,0,l);
   r+=c.theta**2*(b*b*t+b*k*t*t/c.w+(k/c.w)**2*t**3/3);
  }
  progress.push(clamp(r/c.R56));
 }
 return {z,slope,progress};
}
function branch(hard){
 const entry=hard?sbpEntry.focus:sudEntry.focus,energy=1.35,gamma=energy/.00051099895;
 const photon=hard?520:hc*echo.h/echo.wavelength,n=hard?10:18,gap=hard?1.25:1,body=hard?4:3,start=hard?0:18.25;
 const ids=Array.from({length:n},(_,j)=>{
  const a=start+j*(body+gap),c=a+body/2,active=hard||j<6,epu=!hard&&j>=16;
  const [family,period,periods]=hard?['IVU16',.016,243]:active?['U30',.03,98]:epu?['EPU20',.02,145]:['U235',.0235,125];
  const lambda=hc/photon,K=active?Math.sqrt(2*(2*lambda*gamma**2/period-1)):0;
  return {a,b:a+body,c,i:j+1,family,period,periods,active,epu,photon,lambda,K,
   start:c-period*periods/2,end:c+period*periods/2,field:K/(93.3729*period),amplitude:K*period/(TAU*gamma)};
 });
 const length=ids.at(-1).b,axis=x=>add(entry,[x,0,0]),exit=axis(length),active=ids.filter(m=>m.active);
 const gaps=ids.slice(0,-1).map(m=>m.b);
 const equipment=[];
 for(const x of gaps){
  if(hard)equipment.push({type:'compact',x:x+.31,l:.54});
  equipment.push({type:'BPM',x:x+gap-.489,l:.103},{type:'quad',x:x+gap-.198,l:.243});
 }
 equipment.push({type:'ICT',x:length+.391,l:.127},{type:'quad',x:length+1.233,l:.366},{type:'quad',x:length+3.04,l:.366});
 if(hard)equipment.push({type:'TDS',x:length+2.141,l:.998});
 return {entry,exit,energy,photon,gamma,n,body,gap,start,ids,length,axis,gaps,hard,name:hard?'SBP':'SUD',equipment,
 period:ids[0].period,periods:ids[0].periods,active,magnetic:active.reduce((z,m)=>z+m.end-m.start,0)};
}
export const SUD=branch(false),SBP=branch(true);
export const sbpWorld=v=>add(SBP.exit,v),sbpDirection=v=>v.slice(),sudWorld=v=>add(SUD.exit,v);
export const scale=B=>B.hard?1760:732;
export function pathPoint(B,x,magnify=1){
 if(!B.hard&&x<B.start){
  for(const [a,b] of modulators){
   const s=x-a-.015;if(s<0||s>.72)continue;
   const K=Math.sqrt(2*(2*echo.wavelength*B.gamma**2/.08-1));
   return add(B.axis(x),[0,0,K*.08/(TAU*B.gamma)*(1-Math.cos(TAU*s/.08))*Math.min(magnify,53)]);
  }
  return add(B.axis(x),[0,0,detour(x).z]);
 }
 const m=B.active.find(d=>d.start<x&&x<d.end);
 if(!m)return B.axis(x);
 const phase=TAU*(x-m.start)/m.period;
 return add(B.axis(x),[0,0,m.amplitude*magnify*(1-Math.cos(phase))]);
}
export const fieldLength=(B,x)=>B.active.reduce((z,m)=>z+clamp(x-m.start,0,m.end-m.start),0);
export const moduleAt=(B,x)=>B.ids.find(m=>m.b>=x)?.i||B.n;
// Nominal diagnostic branch. No as-built survey dimensions are implied.
function dump(B){
 const a=3.735,L=1.317,angle=14*Math.PI/180,rho=L/angle,screen=8.19,end=15.8;
 function theta(s){return clamp(s-a,0,L)/rho;}
 function local(s){
  const q=theta(s),d=Math.max(0,s-a-L);
  return [Math.min(a,s)+rho*Math.sin(q)+d*Math.cos(q),-rho*(1-Math.cos(q))-d*Math.sin(q),0];
 }
 const at=s=>add(B.exit,local(s)),dir=s=>[Math.cos(theta(s)),-Math.sin(theta(s)),0];
 return {B,a,L,angle,rho,end,theta,at,dir,local,screen};
}
export const sudDump=dump(SUD),sbpDump=dump(SBP);
