// KEK PF-AR NW14A. Distances in metres from U36, 5.62 m downstream of U20.
import {TAU,unit,sub,add,mul,mix,clamp,ease,lerp,pose} from './pf-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],step=(p,d,h)=>add(p,mul(d,h));
const angle=a=>[Math.cos(a),Math.sin(a),0],pitch=.0028,cut=.0035;
const E=11.215,lambda=1.239841984/E,spacing=.31356,theta=Math.asin(lambda/(2*spacing));
const out=angle(2*pitch),normal=[-out[1],out[0],0],pump=unit([.76,-.35,.82]),lift=.032;
const mirrors=[];
function optic(label,s,d){
 const m=mirrors.at(-1),v=m?.out||X;
 const p=step(m?.p||[0,0,0],v,s-(m?.s||0));
 const q={label,p,s,d:v,out:d,n:unit(sub(d,v)),t:unit(add(v,d))};mirrors.push(q);return q;
}
const a=optic('Si-1',30.5-5.62,angle(2*theta));
const b=optic('Si-2',a.s+lift/Math.sin(2*theta),X);
const m1=optic('M1',39-5.62,out);
const m2=optic('M2',41.5-5.62-.584,angle(2*pitch-2*cut));
const m3=optic('M3',41.5-5.62+.584,out);
const C=40.9,arm=.307,end=C+arm;
function previous(s){for(let i=4;i>=0;i--)if(s>=mirrors[i].s)return mirrors[i];}
export function endPort(s){
 const m=previous(s);
 return m?step(m.p,m.out,s-m.s):[s,0,0];
}
const P=endPort(C),screen=step(P,Z,arm);
export const endPath={C,end,at:endPort,dir:s=>previous(s)?.out||X,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
export const along=s=>s<=C?endPort(s):step(P,Z,s-C);
export const spot=(x,y,z)=>step(step(step(P,out,x*1e-6),normal,y*1e-6),Z,z*1e-6);
export const braggAt=e=>Math.asin(1239.841984/(e*2*spacing));
import {AR as machine} from './ar-ring-orbit.js';
const period=machine.T,delay0=.15,life=[27,420],probe=.1;
export const cycleIndex=8;
export const sampleTimes=[.15,3,7,14,27,42,67,90,135,200,270,340,420,540,670,800,980];
// Synthetic XANES model with a shifted edge and added unoccupied Ir 5d states.
const gaussian=(E,center,w)=>Math.exp(-.5*((E-center)/w)**2);
export const ground=E=>.08+.88/(1+Math.exp(-(E-11217)/1.52))+2.11*gaussian(E,11220.4,2.85)+.15*gaussian(E,11229,3.1);
export const shiftSignal=E=>ground(E-.056)-ground(E);
export const holeSignal=E=>.026*gaussian(E,11218.55,1.10);
export const spectrum=E=>shiftSignal(E)+holeSignal(E);
export const occupation=(t,j)=>t<0?0:Math.exp(-t/life[j]);
export const excited=(E,t,j)=>ground(E)+spectrum(E)*occupation(t,j);
export const energies=Array.from({length:65},(_,k)=>11204+.5*k);
const norm=energies.reduce((v,x)=>v+spectrum(x)**2,0);
export function detection(E,delay,j=0){
 // Illustrative normalized detector units. Separate X-ray monitors and an
 // additive baseline are measured for the pumped and reference gates.
 const a=E*4.27+delay*.71+j*8.413;
 const dark=.003,blankFlux=1+.068*Math.cos(a*1.23),pumpFlux=1+.082*Math.sin(a);
 const noise=.000053*Math.sin(a*32.3)+.000012*Math.sin(.69*a);
 const I0=dark+blankFlux*ground(E),I1=dark+pumpFlux*(excited(E,delay,j)+noise);
 const ref=(I0-dark)/blankFlux,signal=(I1-dark)/pumpFlux;
 return {I0,I1,blankFlux,pumpFlux,ref,signal,difference:signal-ref};
}
export const seriesData=life.map((v,j)=>sampleTimes.map(t=>{
 const value=energies.reduce((u,x)=>u+detection(x,t,j).difference*spectrum(x),0)/norm;
 return {t,value};
}));
export function fitDecay(rows){
 // Unweighted decay fit in linear amplitude space. Each trial lifetime
 // has its own analytic scale estimate. No reference lifetime enters.
 const score=tau=>{
  let xy=0,xx=0;
  for(const {t,value}of rows){const a=Math.exp(-t/tau);xy+=a*value;xx+=a*a;}
  const amplitude=xy/xx;
  let error=0;
  for(const {t,value}of rows)error+=(value-amplitude*Math.exp(-t/tau))**2;
  return {tau,amplitude,error};
 };
 let a=1,b=5000;
 for(let j=0;j<46;j++){
  const p=(2*a+b)/3,q=(a+2*b)/3;
  if(score(p).error<score(q).error)b=q;else a=p;
 }
 return score((a+b)/2);
}
export const fit=seriesData.map(fitDecay);
export const AR={X,Y,Z,pitch,cut,E,lambda,spacing,theta,normal,out,pump,a,b,m1,m2,m3,C,end,arm,P,screen,period,
  delay0,life,probe,mirrors,lines:9.17518};
export const endStages=["arClock","arFront","arHeat","arAperture","arBragg","arScan","arRh","arCutOne","arCutTwo","arSpot","arIncident","arLaser","arTiming","arInterface","arPair","arTransfer","arReturn","arDoped","arProbe","arCore","arFill","arEmission","arSlit","arScint","arGate","arDark","arDifference","arShift","arFiveD","arTrace","arLifetime","arRatio"];

const entry=unit([-.26,.79,1]),side=unit([-.13,.31,1]),near=unit([-.03,.03,1]),
 corner=unit([.55,.31,1]),east=unit([1,.23,.15]),high=unit([.3,.94,.17]),flat=unit([.13,.1,1]);
const rails=[
 [4,2.2,entry],[10,2.65,side],[16,1.9,corner],[21.85,.52,side],[a.s-.12,.68,side],
 [a.s+.041,.268,near],[b.s,.31,near],[34,.99,side],[35.92,1.09,corner],
 [37.01,.97,side],[C-.61,.588,corner],[C,.49,high],[C,.15,corner],
 [C,.00215,side],[C,.000303,flat],[C,.000246,near],[C,.00026,near],
 [C,.000312,side],[C,.000248,flat],[C,.000181,near],[C,.000136,near],
 [C,.000164,flat],[C+.00065,.004,east],[C+.132,.25,east],[C+.22,.21,corner],
 [end,.237,near],[end,.231,near],[end,.23,near],[end,.23,near],[end,.23,near],
 [end,.23,near],[end,.23,near],[end,.31,flat]
];
const vias={
 0:[[.53,6,3.7]],1:[[.41,12,4.52]],2:[[.27,16.13,.28],[.69,19.5,3.37]],
 3:[[.26,21.95,.135],[.61,23.36,2.6]],
 4:[[.49,a.s,.122,near]],5:[[.42,b.s,.18,flat]],
 6:[[.22,26.24,2.75],[.54,30.82,5.69],[.8,33.38,1.43]],
 7:[[.21,34.86,1.7],[.58,m2.s,.82]],8:[[.51,m3.s,.742,near]],
 9:[[.31,38.46,2.84],[.69,39.82,1.85]],
 10:[[.26,C-.48,.137],[.53,C-.35,.68]],11:[[.4,C,.691,corner]],
 12:[[.31,C,.032],[.72,C,.004]],13:[[.34,C,.0011,side]],
 21:[[.34,C,.000235,corner],[.69,C+.00016,.0014,east]],
 22:[[.23,C+.019,.142],[.56,C+.076,.164]],
 23:[[.32,C+.149,.097],[.7,C+.183,.158,east]],
 24:[[.21,C+.27,.331],[.38,end,.33]]
};
export const endEntry={focus:endPort(4),direction:entry,distance:2.2};
export const endEnd={focus:screen,direction:flat,distance:.31};
// The UV pump is repeated every eighth revolution in this example.
// Focus the time axis on adjacent turns while each gate opens, then zoom out.
export function gateReadout(t,data){
 const turn=t<.75?-1.5+2*t/.75:.5+7.5*(t-.75)/.25;
 const weights=[-1,0].map(k=>ease(turn,k-.074,k+.074));
 const values=[data.I0*weights[0],data.I1*weights[1]];
 return {turn,weights,values};
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);
 if(i<0)return null;
 f=clamp(f);const t=ease(f),A=rails[i],B=rails[i+1];
 const q=[[0,...A],...(vias[i]||[]),[1,...B]].map(([w,x,d,u])=>[w,[x,0,0],Math.log(d),u||unit(mix(A[2],B[2],w))]);
 const cam=pose(f,q),s=cam.focus[0],focus=along(s),distance=Math.exp(cam.distance);
 const energy=i===5||i===26?11204+t*32:i===27||i===28?11210+t*20:11220;
 const delay=i===12?-.5+t*.65:i===16||i===17?t*90:i>=29?t*980:delay0;
 const frame=sampleTimes.findLastIndex(x=>x<=delay),data=detection(energy,delay,+(i>=17));
 return {i,stage,f,t,energy,delay,frame,data,gate:gateReadout(i===24?clamp((f-.39)/.61):1,data),s,focus,point:focus,distance,direction:cam.direction,
  fractions:life.map((v,j)=>occupation(delay,j)),angle:braggAt(energy)};
}

