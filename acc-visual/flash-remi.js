import {add,sub,mul,unit,mix,lerp,clamp,smooth,fraction} from './flash-time.js';
// FL26, Schmid et al. (2019), sections 2–5. y is the vertical field axis,
// z follows the entering photons and x opposes the gas jet. SI except where
// indicated. Times exposed to the animation are ns, mirror delays are fs.
const pi=Math.PI,tau=2*pi,rad=pi/180,sin=Math.sin,cos=Math.cos;
const q=1.602176634e-19,me=9.1093837139e-31,mi=19.99134*1.66053906892e-27;
const c=299792458,pau=1.99285191545e-24,photon=44,source=[0,0,0];
const E=500,B=.001,gas=[-510,0,0],input=[0,0,2*photon*q/c];
const length=.64,split=[-length*sin(16*rad),0,-1-length*cos(16*rad)],focus=[0,0,-1];
export const remiEntry=add(split,[0,0,-4.66]);
export const remiView={focus:remiEntry,direction:unit([-1,.64,-.29]),distance:1.34};
const points=[remiEntry,split,focus,source];
export const axes={C:6.3,points,at:s=>s<=4.66?mix(points[0],points[1],fraction(s,0,4.66)):s<=5.3?mix(split,focus,fraction(s,4.66,5.3)):mix(focus,source,fraction(s,5.3,6.3))};
export const REMI={q,me,mi,c,pau,E,B,gas,photon,thresholds:[21.564541,40.96297],input,
 xlo:6230,xhi:6290,ylo:85,yhi:195,cut:.12,velocity:.0008};
export const remiStages=['vacuum','splitMirror','ellipsoid','jet','neon','secondPhoton','extractField','cyclotron','avalanche','hexanode','recoil','quadanode','unwind','kinetics','balance','triples','background'];
const species=ion=>ion?{m:mi,charge:2*q,d:.0945}:{m:me,charge:-q,d:-.1805};
const params=ion=>{
 const h=species(ion);return {...h,ion,w:h.charge*B/h.m,a:h.charge*E/h.m};
};
const momentum=(v,m)=>mul(sub(v,gas),m);
const kinetic=(p,m)=>p.reduce((u,x)=>u+x*x,0)/(2*m*q);
// Constant axial extraction, no field-free drift. A signed frequency
// retains the opposite Lorentz rotations. Keep 1-cos precise for ions.
function integrals(w,t){
 return [sin(w*t)/w,2*sin(w*t/2)**2/w];
}
export function track(h,ns){
 const t=ns*1e-9,[x,y,z]=h.v,[A,D]=integrals(h.w,t);
 return [A*x-D*z,y*t+.5*h.a*t*t,D*x+A*z];
}
function fragment(p,ion=false){
 const h=params(ion),v=add(mul(p,1/h.m),gas);
 const t=(Math.sqrt(v[1]**2+2*h.a*h.d)-Math.sign(h.a)*v[1])/Math.abs(h.a)*1e9;
 Object.assign(h,{p,v,t,energy:kinetic(p,h.m)});
 h.hit=track(h,t);return h;
}
export function decode(ns,x,z,ion=false){
 const t=ns*1e-9,h=params(ion),[A,D]=integrals(h.w,t),det=A*A+D*D;
 // At an integer number of cyclotron periods transverse information is lost.
 if(!(t>0)||Math.abs(sin(h.w*t/2))<1e-7)return null;
 const v=[(A*x+D*z)/det,h.d/t-h.a*t/2,(A*z-D*x)/det],p=momentum(v,h.m);
 return {v,p,energy:kinetic(p,h.m)};
}
export function wires(h){
 const [x,,z]=h.hit,half=h.ion?.064:.046;
 return (h.ion?[0,90]:[0,60,120]).map(deg=>{
  const u=cos(deg*rad),v=sin(deg*rad),b=u*x+v*z;
  return {deg,u,v,b,half,t1:(half-b)/REMI.velocity,t2:(half+b)/REMI.velocity};
 });
}
// 0°,60°,120°: the 3x2 projection matrix satisfies M^T M = 1.5 I.
export function locate(rows){
 return rows.reduce(([x,z],r)=>{
  const d=REMI.velocity*(r.t2-r.t1)/rows.length;
  return [x+r.u*d,z+r.v*d];
 },[0,0]);
}
function reconstruct(h){
 return decode(h.t,...locate(wires(h)),h.ion);
}
function direction(y,a){
 const r=Math.sqrt(1-y*y);return [r*cos(a),y,r*sin(a)];
}
function makeEvent(y1,a1,y2,a2){
 const d1=direction(y1,a1),d2=direction(y2,a2);
 const p1=mul(d1,Math.sqrt(2*me*q*(photon-REMI.thresholds[0])));
 const budget=photon-REMI.thresholds[1];
 // Put the tiny kinetic cost of recoil into the final energy balance.
 let e2=budget,p2,pi;
 for(let i=0;i<4;i++){
  p2=mul(d2,Math.sqrt(2*me*q*e2));pi=sub(input,add(p1,p2));e2=budget-kinetic(pi,mi);
 }
 return [fragment(p1),fragment(p2),fragment(pi,true)];
}
export const event=makeEvent(.6,.14,-.57,3.67);
export const recovered=event.map(reconstruct);
// Preserve the exact ideal trajectories in the single-event replay. For
// coincidence sorting, digitize the hit and both delay-line timestamps.
// The example clock bin is a model parameter, not detector resolution.
export const readStep=.02;
export function digitize(h,step=readStep){
 const stamp=x=>step>0?Math.round(x/step)*step:x,t=stamp(h.t);
 const rows=wires(h).map(w=>({...w,t1:stamp(h.t+w.t1)-t,t2:stamp(h.t+w.t2)-t}));
 const hit=locate(rows);
 return {t,rows,hit,...decode(t,...hit,h.ion)};
}
export function candidate(h){
 const [a,b,i]=h.map(q=>digitize(q)),p=sub(add(add(a.p,b.p),i.p),input);
 return {ion:i.t,sum:a.t+b.t,residual:Math.hypot(...p)/pau};
}
// Independent directions are for acceptance and coincidence teaching only.
// No angular cross section is inferred. A mixed candidate borrows an ion
// from another trigger, while the timing and positions of each hit stay intact.
function ensemble(){
 let seed=8514;
 const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const sample=[event];
 while(sample.length<384){
  const h=makeEvent(2*next()-1,tau*next(),2*next()-1,tau*next());
  if(h.slice(0,2).some(r=>Math.abs(sin(r.t*1e-9*r.w/2))<.055)||Math.abs(h[0].t-h[1].t)<2.5)continue;
  sample.push(h);
 }
 return sample.flatMap((h,j)=>j%3?[{h,mixed:false}]:[{h,mixed:false},{h:[h[0],h[1],sample[(j+71)%sample.length][2]],mixed:true}]);
}
export const shots=ensemble();
export const coincidences=shots.map(({h,mixed})=>{
 const r=candidate(h);return {...r,mixed,accept:r.residual<REMI.cut};
});
export const retained=coincidences.filter(h=>h.accept).length;
const stage=(p,d,u)=>[p,d,unit(u)],L=[-1,.64,-.29],side=[-1,.23,-.42],front=[-.66,.42,-.97],upper=[-.45,1,-.31],high=[-.049,1,-.27];
export const display=[-.19,.037,.24],normal=unit([-1,.13,-.33]);
const all=stage([0,-.041,0],.54,side),chip=stage(source,.046,front),after=stage([0,-.025,0],.24,side);
const e1=event[0].hit,first=stage(e1,.037,[-.81,.41,-.59]),screen=stage(display,.294,normal);
const jet=stage([.135,0,0],.79,front),mirror=stage(split,.255,[-.71,1,.46]),lens=stage(focus,.352,[-.6,1,.33]);
const atom=stage(source,.019,front),xyz=stage(source,.218,[-.85,.62,-.67]);
const viewKeys=[
 [remiEntry,1.34,remiView.direction],mirror,mirror,jet,chip,atom,chip,after,all,
 first,all,stage([0,.073,0],.27,side),all,all,xyz,xyz,screen,screen
];
const mid=stage([0,.038,0],.28,side),gasHead=stage([.461,0,0],.123,front),midGas=stage([.25,0,0],.364,front);
const ease=(t,a=0,b=1)=>smooth(fraction(t,a,b));
function view(i,f,s){
 const before=viewKeys[i],after=viewKeys[i+1],only=(a,b)=>[[a,b]];
 const checkpoints=[
  [[.17,stage(axes.at(.982),1.53,L)],[.55,stage(axes.at(3.2),1.73,L)],[.82,stage(axes.at(4.39),.84,L)]],
  [[.27,stage(split,.143,[-.71,.85,.56])],[.8,stage(split,.143,[-.71,.85,.56])]],
  [[.18,stage(axes.at(4.9),.92,[-.8,.92,.24])],[.38,lens],[.52,lens],[.72,stage(axes.at(5.82),1.12,L)]],
  [[.27,gasHead],[.45,gasHead],[.65,midGas],[.85,stage(source,.19,front)]],
  only(.39,atom),only(.65,atom),only(.49,after),only(.57,all),
  [[.27,stage(e1,.139,[-1,.62,-.4])],[.45,first]],
  [[.23,stage([0,-.193,0],.175,high)],[.82,stage([0,-.193,0],.175,high)]],
  [[.26,all],[.5,all],[.77,mid]],
  [[.32,stage([0,.099,0],.222,[-.33,1,-.39])],[.79,stage([0,.099,0],.222,[-.33,1,-.39])]],
  [[.28,all],[.69,all]],
  [[.35,xyz]],[],[[.13,stage([-.074,.02,.101],.68,side)],[.34,screen]],[]
 ][i];
 const k=[[0,before],...checkpoints,[1,after]];
 let j=1;while(j<k.length-1&&f>k[j][0])j++;
 const [a,[u,d,v]]=k[j-1],[b,[w,g,h]]=k[j],t=ease(f,a,b);
 const r={focus:mix(u,w,t),distance:lerp(d,g,t),direction:unit(mix(v,h,t))};
 if(i===0||i===2){
  const p=axes.at(s);
  if(i===0)r.focus=p;
  else r.focus=mix(p,r.focus,ease(f,.76,1));
 }
 return r;
}
export function remiState(stage,time){
 const i=remiStages.indexOf(stage);if(i<0)return null;
 const f=clamp(time),u=(a,b)=>ease(f,a,b);
 const d=i===0?4.66*lerp(f,u(0,1),.21):i===1?4.66:i===2?f<=.4?lerp(4.66,5.3,u(0,.4)):lerp(5.3,6.3,u(.5,.93)):6.3;
 const travel=i===1?u(.12,.45)-u(.62,.91):0,delay=2*.001*travel*sin(8*rad)/c*1e15;
 const charge=i<4?0:i===4?+(f>=.57):i===5?1+(f>=.5):2;
 const [a,b,j]=event;
 let ns=i<6?0:i===6?34*u(.1,.98):i===7?lerp(34,a.t,u(.02,.97)):i<10?a.t:i===10?lerp(a.t,j.t,u(.27,.92)):j.t;
 if(i===12)ns=f<.54?lerp(j.t,a.t,u(.28,.54)):a.t*(1-u(.54,.97));
 if(i>12)ns=0;
 const count=i===15?Math.round(shots.length*u(.20,.99)):i===16?shots.length:0;
 const cut=i===16?Math.round(shots.length*u(.06,.9)):0;
 const wireTime=i===9?b.t+(a.t-b.t+105)*u(.11,.86):i===11?j.t+98*u(.19,.79):0;
 const selected=i===11?2:wireTime>=a.t&&i===9?0:1;
 const kept=count-coincidences.slice(0,cut).filter(r=>!r.accept).length;
 return {stage,f,i,...view(i,f,d),d,charge,travel,delay,ns,count,cut,kept,wireTime,selected,
  arrival:i===4?u(.14,.57):i===5?u(.08,.5):0,
  electronHits:+(ns>=a.t-1e-7)+(ns>=b.t-1e-7),
  mcp:u(.32,.91),signal:u(.19,.79),progress:u(.05,.92),rebuild:i===12?1-u(.54,.97):0};
}
