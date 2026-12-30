import {unit,clamp,lerp,mix,fraction,ease,TAU,rad} from './hls-time.js';

// Coordinates in metres. The switch, dispersive channel and BPM3 are downstream.
export const linacStages=['hotCathode','dcGap','gunFocus','prebunch','catchUp','buncher','klystron','wavefront','pairTubes','hotSpare','activeString','phaseScan','phasePair','tailMatch','dualBPM'];
export const linacLine={at:x=>[x,0,0],dir:()=>[1,0,0],C:74.5};
const c=.000299792458,period=1e6/2856,cell=c*period/3,pre=.98,gunExit=.228;
const rest=.51099895,gun=.1,modulation=.0055;
export const velocity=K=>Math.sqrt(Math.max(0,1-(1+K/rest)**-2));
export const phaseGain=(amplitude,offset)=>amplitude*Math.cos(offset*rad);
export const phaseField=(cellIndex,timeInCells)=>Math.cos(TAU*(cellIndex-timeInCells)/3);
const bunch={a:pre+.35,b:pre+.35+1.63,cells:[]};
let z=bunch.a+.036;
for(let i=0;i<45;i++){
 const beta=[.70,.88,.95,.98,.99][i]??1,length=cell*beta;
 bunch.cells.push({beta,length,x:z+length/2});z+=length;
}
// The last six crest gains are the phase scan in Ni et al., HPLPB 35, 094002,
// Table 1. The initial two and the 4 MeV correction are illustrative.
const delta=Math.acos(1-4/(96.16+124.01))/rad;
const sections=[102.49,91,0,97.78,93.64,90.66,95.16,96.16,124.01].map((peak,i)=>{
 const a=3.4+7.15*i,b=a+6,id=i===2?'A-standby':'A'+(i<2?i+1:i);
 const offset=i===7?delta:i===8?-delta:0;
 const tubes=[{a,b:a+3},{a:a+3,b}];
 return {a,b,id,tubes,peak,offset,gain:phaseGain(peak,offset),power:[0,2,8].includes(i)?80:50};
});
const tail=[67.17,68.39,69.61,71.93],bpms=[70.91,73.34];
export const linacHardware={sections,bunch,tail,bpms,period,cell,pre,gunExit,modulation,delta};
export function linacEnergy(x){
 const initial=gun*fraction(x,0,gunExit)+(13.1-gun)*fraction(x,bunch.a,bunch.b);
 return sections.reduce((E,q)=>E+q.gain*fraction(x,q.a,q.b),initial);
}
// The marked core of each RF period is sampled at ±60 ps. 5.5 kV is a
// demonstration effective modulation, not the measured pre-buncher voltage.
export function packetKinetic(x,dt){
 return linacEnergy(x)+modulation*Math.sin(TAU*dt/period)*ease(x,pre-.13,pre)*(1-ease(x,bunch.a,bunch.b));
}
export function packetTime(x,dt){
 if(x<=pre)return dt;
 const delay=(Math.min(x,bunch.a)-pre)/c*(1/velocity(packetKinetic(pre,dt))-1/velocity(gun));
 // After the ballistic drift, interpolate the captured core to the nominal
 // 10 ps micro-pulse. This is not a space-charge tracking calculation.
 return lerp(dt+delay,dt/12,ease(x,bunch.a,bunch.b));
}
export function gunWidth(x){
 const u=fraction(x,gunExit,.67);
 return .004+.009*Math.sin(Math.PI*u)*(.7+.3*(1-u))+.002*(1-u);
}
export function beamEnvelope(x){
 const u=fraction(x,66.6,70.55),v=Math.PI*u*2;
 return [.0045+.0035*Math.sin(v)**2*(1-.5*u),.0035+.003*Math.sin(v*.97+Math.PI/2)**2*(1-.5*u)];
}
const side=unit([.10,.52,1]),high=unit([.18,.94,1]),face=unit([-.16,.38,1]),exit=unit([.16,.82,1]);
export const linacEnd={focus:linacLine.at(74.5),direction:exit,distance:3.4};
const track=(x,d,a=side,y=0,z=0)=>[x,d,a,y,z];
const home=track(0,.34,high),faceplate=track(.012,.127,face),anode=track(.265,.59),coil=track(.67,.58,high),
  gap=track(pre,.39),caught=track(bunch.a,.42),capture=track(bunch.b,1.93),
  feed=track(3.4,.42),first=track(4.055,1.15),front=track(sections[1].b,7.8,high),
  standby=track(sections[3].a,8,high),scan=track(sections[7].a,2.82,high),
  paired=track(sections[7].a,2.82,high),final=track(sections[8].b,5,high),match=track(70.4,2.16,high),
  end=track(74.5,linacEnd.distance,linacEnd.direction);
const keys=[
 [[0,home],[.33,track(0,.16,side)],[.66,track(.003,.115,face)],[1,faceplate]],
 [[0,faceplate],[.5,track(.139,.4)],[1,anode]],
 [[0,anode],[.46,track(.431,.37,face)],[1,coil]],
 [[0,coil],[.52,track(.887,.42)],[1,gap]],
 [[0,gap],[.55,track(1.166,.53,face)],[1,caught]],
 [[0,caught],[.24,track(1.506,.34)],[.56,track(1.98,.87)],[1,capture]],
 [[0,capture],[.32,track(3.036,2.9,high,.16,-.5)],[.65,track(3.12,2.72,high,.23,-.45)],[1,feed]],
 [[0,feed],[.31,track(3.53,.29,face)],[.75,track(3.812,.41)],[1,first]],
 [[0,first],[.25,track(6.4,4.4)],[.49,track(8.94,7.2,high)],[.77,track(12.93,6.95)],[1,front]],
 [[0,front],[.4,track(19.48,8.2,side)],[.72,track(22.1,6.8,side)],[1,standby]],
 [[0,standby],[.32,track(33.21,15.6,high)],[.69,track(45.27,17.1,side)],[.92,track(52.91,6.0,high)],[1,scan]],
 [[0,scan],[.25,track(scan[0],1.31,side,.028,-.05)],[.75,track(scan[0],1.31,side,.028,-.05)],[1,paired]],
 [[0,paired],[.27,track(55.81,6.8)],[.53,track(60.04,13.28,high)],[.79,track(64.11,6.8)],[1,final]],
 [[0,final],[.24,track(67.23,1.4,face)],[.5,track(68.44,2.09,high)],[.77,track(69.61,1.45)],[1,match]],
 [[0,match],[.22,track(bpms[0],.59,face)],[.49,track(71.94,2.76,high)],[.77,track(bpms[1],.59,face)],[1,end]]
];
const shots=Object.fromEntries(linacStages.map((id,j)=>[id,keys[j]]));
function poseAt(k,f){
 let j=1;while(j<k.length-1&&f>k[j][0])j++;
 const [a,p]=k[j-1],[b,q]=k[j],t=ease(f,a,b),x=lerp(p[0],q[0],t);
 return {x,focus:[x,lerp(p[3],q[3],t),lerp(p[4],q[4],t)],distance:lerp(p[1],q[1],t),direction:unit(mix(p[2],q[2],t))};
}
export function linacState(stage,t){
 if(!Object.hasOwn(shots,stage))return null;
 const f=clamp(t),pose=poseAt(shots[stage],f),x=pose.x,energy=linacEnergy(x);
 const emitted=stage==='hotCathode'?ease(f,.23,.98):1;
 const charge=2*emitted*(1-.5*ease(x,bunch.a,bunch.b));
 const width=packetTime(x,60)-packetTime(x,-60);
 const pulsePhase=stage==='phaseScan'?lerp(-60,60,f):0;
 const current=sections.findIndex(q=>x>=q.a-1e-8&&x<=q.b+1e-8);
 const q=sections[current],wave=q?(x-q.a)/cell:0;
 const monitors=bpms.map((at,i)=>{
  const offset=i?-.32:.55,radius=10,hit=x>=at;
  return {at,offset,radius,hit,right:(1+offset/radius)/2,left:(1-offset/radius)/2};
 });
 // The small example offsets represent two electrode readings. Return the
 // reference axis at the handoff; no downstream dispersive BPM is assumed.
 const shift=x<bpms[0]?.55*ease(x,70.4,bpms[0]):x<bpms[1]?lerp(.55,-.32,ease(x,bpms[0],bpms[1])):-.32*(1-ease(x,bpms[1],74.5));
 const progress=stage==='klystron'?ease(f,.08,.91):0;
 return {...pose,point:[x,0,shift*.001],stage,f,energy,charge,width,emitted,current,wave,progress,shift,monitors,
  beamBeta:velocity(energy),probePhase:pulsePhase,probeGain:phaseGain(96.16,pulsePhase),delta7:delta,delta8:-delta,
  focusRadius:gunWidth(x),envelope:beamEnvelope(x),modulation:packetKinetic(x,60)-energy,
  dv:velocity(packetKinetic(x,60))-velocity(Math.max(0,packetKinetic(x,-60))),
  cells:bunch.cells.filter(h=>x>=h.x).length,
  phaseVelocity:bunch.cells.find(h=>x<h.x+h.length/2)?.beta??1,
  pairGain:energy-linacEnergy(sections[7].a)};
}
