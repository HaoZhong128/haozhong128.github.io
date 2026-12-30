// VEPP-4M laser polarimeter. IBIC 2024 THP61, equations 1–5 and Figs 1, 7, 8.
// The detector and scan use synthetic records. Optical envelopes, individual
// event times, separator heights and the widths of trajectories are magnified.
import {mainRing as ring,laserIP,detector,add,mix} from './vepp4m-layout.js';
import {separation,clamp,smooth,lerp,fraction,TAU} from './vepp4m-physics.js';

const E0=440.64846213,rev=818924,setting=4730.201;
const atElectron=s=>add(ring.at(s),[0,separation(s,1),0]);
const ip=add(laserIP,[0,separation(ring.half+5.65,1),0]);
const pb=[detector[0],ip[1],ip[2]],bench=x=>[x,ip[1],ip[2]+2.4];
export const SPIN={
 source:bench(-35.55),plate:bench(-34.81),cell:bench(-34.26),
 mirror:bench(-13.6),fixed:[-13.6,ip[1],ip[2]],ip,pb,gem:add(pb,[-.052,0,0]),
 depolarizer:atElectron(-7.13),rev,setting,
};
const buildup=t=>.73-(.73-.13)*Math.exp(-t/1717);
const afterBuildup=buildup(1700);
// A simple discretized up/down analyzer. It reproduces the sign reversal
// under a helicity flip, not the experiment's full two-dimensional unfolding.
const analyzingPower=.75*setting*(1.239841984e-3/527)/(.51099895**2);
const binned=Array.from({length:20},(_,i)=>{
 const yMM=i-9.5,prob=Math.exp(-.5*(yMM/3.15)**2);
 return {yMM,prob,shape:Math.tanh(yMM/1.75)};
});
const norm=binned.reduce((a,b)=>a+b.prob,0);
const weightedMean=binned.reduce((a,b)=>a+b.prob*Math.abs(b.shape),0)/norm;
function readPads(polarization,exposure){
 const sum={left:0,right:0},A=analyzingPower*polarization;
 const profile=binned.map(({yMM,prob,shape})=>{
  const delta=A*shape/weightedMean,N=exposure*prob/norm;
  const left=Math.round(N*(1+delta)),right=Math.round(.972*N*(1-delta));
  sum.left+=left;sum.right+=right;return {yMM,left,right};
 });
 let asymmetry=sum.left&&sum.right?0:null;
 for(const b of profile){
  b.difference=asymmetry===null?0:b.left/sum.left-b.right/sum.right;
  if(asymmetry!==null)asymmetry+=.5*Math.sign(b.yMM)*b.difference;
 }
 return {profile,counts:sum,asymmetry};
}
// Infer the branch from a coarse energy estimate and the measured drop.
// The lab precession harmonic is n=k+1. The spin tune is k ± fd/frev.
// A single folded frequency alone does not determine the integer or sign.
export function fitDepolarization(scan,approxMeV=4730){
 let index=-1,drop=.20;
 for(let i=2;i+1<scan.length;i++){
  const d=scan[i-1].polarization-scan[i].polarization;
  if(d>drop&&scan[i-2].polarization-scan[i+1].polarization>.2){index=i;drop=d;}
 }
 if(index<0)return null;
 const frequencyHz=.5*(scan[index-1].frequencyHz+scan[index].frequencyHz);
 if(!(frequencyHz>=0&&frequencyHz<=rev/2))return null;
 const branch=Math.round(approxMeV/E0),sign=approxMeV/E0>=branch?1:-1;
 const spinTune=branch+sign*frequencyHz/rev;
 return {frequencyHz,branch,sign,spinTune,energyMeV:E0*spinTune};
}
const driveHz=t=>(11-(setting+(t-400)*.001)/E0)*rev;
const polarAt=t=>t<400?buildup(1700+t):.73-(.73-.084)*Math.exp(-(t-400)/1717);
const scans=Array.from({length:40},(_,i)=>{
 const timeS=10+20*i,frequencyHz=driveHz(timeS);
 const flux=readPads(polarAt(timeS)+.011*Math.sin(i*2.35),900000);
 return {timeS,frequencyHz,polarization:flux.asymmetry/analyzingPower};
});
export function spinState(stage,progress){
 const f=clamp(progress);
 const s={stage,progress:f,polarization:afterBuildup,elapsedS:1700};
 if(stage==='polarization'){
  s.elapsedS=1700*f;s.polarization=buildup(s.elapsedS);
  s.history=Array.from({length:1+Math.floor(f*34)},(_,i)=>({timeS:50*i,polarization:buildup(50*i)}));
  if(s.history.at(-1).timeS<s.elapsedS)s.history.push({timeS:s.elapsedS,polarization:s.polarization});
 }else if(stage==='laser'){
  const helicity=f<.38?1:-1;
  Object.assign(s,{helicity,voltageKV:helicity>0?0:3,phase:(f*6%1)*TAU});
 }else if(stage==='compton'){
  const before=f<.27,u=fraction(f,0,.27),distanceM=30*fraction(f,.27,1);
  // A representative recoil loses energy and bends more in the same NEM
  // field. The small displacement is magnified in this planar view.
  const path=5.65+distanceM;
  const reference=atElectron(ring.half+path);
  const electron=before?atElectron(ring.half+lerp(2.6,5.65,u)):
   [reference[0],reference[1],reference[2]-.13*(ip[2]-reference[2])];
  Object.assign(s,{electron,scattered:!before,distanceM,laser:before?mix(SPIN.fixed,ip,u):null,
   gamma:before?null:mix(ip,pb,distanceM/30)});
 }else if(stage==='gem'){
  s.gainLayers=[.18,.24,.30].filter(t=>f>=t).length;
  Object.assign(s,readPads(s.polarization,Math.floor(1200000*fraction(f,.35,.95))));
 }else if(stage==='depolarize'){
  s.elapsedS=800*f;s.frequencyHz=driveHz(s.elapsedS);
  s.scan=scans.filter(row=>row.timeS<=s.elapsedS);
  s.polarization=polarAt(s.elapsedS);
  s.result=fitDepolarization(s.scan);
 }
 return s;
}
export function spinCamera(stage,f){
 if(stage==='laser'){
  const wide=smooth((f-.62)/.33);
  return {target:mix(bench(-34.39),mix(SPIN.source,ip,.5),wide),
   offset:mix([.3,1.3,2.52],[.2,21,21.5],wide)};
 }
 if(stage==='compton'){
  const s=spinState(stage,f),t=smooth((f-.21)/.35),v=smooth((f-.89)/.11);
  const mid=s.gamma?mix(s.gamma,s.electron,.5):mix(s.electron,s.laser,.5);
  const approach=mix([.1,11.8,5.32],[.1,6.17,3.8],smooth(f/.27));
  return {target:mix(mid,SPIN.pb,v),offset:mix(mix(approach,[.2,13,5.2],t),[.47,.38,.48],v)};
 }
 if(stage==='gem'){
  const a=smooth((f-.33)/.31);
  return {target:mix(mix(pb,SPIN.gem,.47),SPIN.gem,a),
   offset:mix([.048,.091,.171],[-.177,.008,.015],a)};
 }
 if(stage==='depolarize')return {target:SPIN.depolarizer,offset:[.14,.36,1.17]};
 return null;
}
