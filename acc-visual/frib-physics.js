export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,f)=>a+(b-a)*f;
export const FRIB_STAGES=['source','selection','rfq','qwr','stripper','charge','hwr','fold','linac','delivery','target','preseparator','wedge','separator','identification','implantation','decay','records'];
export const FRIB_LENGTHS=[14,14,18,22,18,18,24,16,22,18,20,22,20,24,24,18,22,24];
export const FRIB_STARTS=FRIB_LENGTHS.map((_,i)=>FRIB_LENGTHS.slice(0,i).reduce((a,b)=>a+b,0));
export const FRIB_DURATION=FRIB_LENGTHS.reduce((a,b)=>a+b,0);
export function fribFrame(time){const t=clamp(Number.isFinite(time)?time:0,0,FRIB_DURATION),index=FRIB_STARTS.findLastIndex(s=>s<=t);return {stage:FRIB_STAGES[index],index,local:t-FRIB_STARTS[index]};}
const U=931.49410242,C=.299792458;
export function ionKinematics(energyMeVu,A=48,q=20){const e=Math.max(0,energyMeVu),momentumMeVcU=Math.sqrt(e*(e+2*U)),gamma=1+e/U;return {energyMeVu:e,A,q,totalMeV:e*A,gamma,beta:momentumMeVcU/(e+U),momentumMeVcU,rigidityTM:momentumMeVcU*A/(1000*C*q)};}
export function chargeState(q){if(!Number.isInteger(q)||q<1||q>20)throw new RangeError('Calcium charge must be 1…20');return {A:48,Z:20,q,electrons:20-q,accepted:q===19||q===20,...ionKinematics(19.8,48,q)};}
export const FRAGMENTS={mg:{A:36,Z:12,q:12,symbol:'³⁶Mg',color:0x168f83},al:{A:39,Z:13,q:13,symbol:'³⁹Al',color:0xb87843},si:{A:42,Z:14,q:14,symbol:'⁴²Si',color:0x9669b7}};
// Deliberately simple stopping law and optical tune, not a LISE++ prediction.
export function wedgeState(id){const s=FRAGMENTS[id],lossMeVu=5*s.Z*s.Z/s.A,before=ionKinematics(170,s.A,s.q),after=ionKinematics(170-lossMeVu,s.A,s.q),reference=ionKinematics(150,36,12).rigidityTM;return {...s,id,before,after,lossMeVu,delta:after.rigidityTM/reference-1};}

export const PID=Object.freeze({start:-14.2,stop:-4.2,pin1:-3.45,pin2:-2.7,exit:-2.52});
export const PID_LENGTH=PID.stop-PID.start;
export function identifyIon({tofNS,flightM,rigidityTM,loss}){
 if(![tofNS,flightM,rigidityTM,loss].every(v=>Number.isFinite(v)&&v>0))return null;
 const beta=flightM/(tofNS*C);
 if(!(beta>0&&beta<1))return null;
 const gamma=1/Math.sqrt(1-beta*beta),aq=rigidityTM*C/(beta*gamma*U/1000),Z=Math.sqrt(loss*beta*beta);
 return {beta,gamma,aq,Z,A:aq*Z};
}
// The two timing planes and PIN2 are the observations. The Bρ value is a
// calibrated per-track input in this teaching model, not inferred from a name.
export function pidSignal(id='mg'){
 const s=wedgeState(id);
 return {tofNS:PID_LENGTH/(s.after.beta*C),flightM:PID_LENGTH,rigidityTM:s.after.rigidityTM,loss:s.Z*s.Z/s.after.beta**2};
}
export const PID_DZ=.16, PID_DAQ=.025;
export function lossForZ(z,tofNS){return (z*tofNS*C/PID_LENGTH)**2;}
export function classifyPulse(signal){
 const id=identifyIon(signal);
 if(!id||Math.abs(id.aq-3)>PID_DAQ)return null;
 const z=Math.round(id.Z);
 if(Math.abs(id.Z-z)>PID_DZ)return null;
 const A=Math.round(id.aq*z);
 if(z===12&&A===36)return 'mg';
 if(z===13&&A===39)return 'al';
 return null;
}
// The ARIS timing plate is downstream of the separator exit at x=-17.
// The last short step leaves the ion in view, just beyond the second PIN.
export function pidTimeline(t){
 const u=clamp(t,0,24),{start,stop,pin1,pin2,exit}=PID;
 const x=u<2?mix(-17,start,u/2):u<10?mix(start,stop,(u-2)/8):u<12?mix(stop,pin1,(u-10)/2):u<14?mix(pin1,pin2,(u-12)/2):mix(pin2,exit,clamp((u-14)/2));
 const signal=pidSignal(),startHit=u>=2,stopHit=u>=10,pinHits=u<12?0:u<14?1:2,recorded=u>=20;
 return {x,startHit,stopHit,pinHits,recorded,elapsedNS:startHit?clamp((x-start)/PID_LENGTH)*signal.tofNS:null,loss:pinHits===2?signal.loss:null,identity:recorded?identifyIon(signal):null,species:recorded?classifyPulse(signal):null};
}
function generator(seed){return ()=>{let t=seed+=0x6d2b79f5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
export const DECAY_HALF_MS=6.8,EXAMPLE_DELAY_MS=5.26,READOUT_MS=.0001;
export const acquisitionTime=t=>t<10?6.2*clamp(t/10):mix(6.2,60,clamp((t-10)/13.5));
let events;
export function isotopeEvents(){
 if(!events){
  const random=generator(0xf21b2026),beams=[pidSignal('mg'),pidSignal('al')];
  events=Array.from({length:1024},(_,id)=>{
   const kind=id%4===3?1:0,ideal=beams[kind],implantMS=.02+id*.006;
   const delayMS=id===0?EXAMPLE_DELAY_MS:-Math.log1p(-random())*(kind?12:DECAY_HALF_MS)/Math.LN2;
   const decayMS=implantMS+delayMS,recordMS=decayMS+READOUT_MS;
   // A permutation, not a line of 48 repeatedly overwritten pixels.
   const index=(24*49+id*677)%(48*48),pixel=[index%48,Math.floor(index/48)];
   const tofNS=ideal.tofNS+(id?(random()-.5)*.27:0),loss=ideal.loss*(1+(id?(random()-.5)*.06:0));
   const clockAt=x=>implantMS+x/PID_LENGTH*tofNS*1e-6;
   const startMS=clockAt(PID.start),stopMS=clockAt(PID.stop),pin1MS=clockAt(PID.pin1),pin2MS=clockAt(PID.pin2),pidMS=pin2MS+4e-6;
   return {id,startMS,stopMS,pin1MS,pin2MS,pidMS,implantMS,decayMS,recordMS,pixel,decayPixel:pixel.slice(),tofNS,loss,flightM:PID_LENGTH,rigidityTM:ideal.rigidityTM};
  });
 }
 return events;
}
const samePixel=(a,b)=>a[0]===b[0]&&a[1]===b[1];
// Associate independent readouts through the most recent preceding implant
// in the measured pixel. No simulated isotope or generated lifetime is read.
export function isotopeRecords(timeMS,stream=isotopeEvents()){
 const ions=[],ionsByPixel=new Map(),decays=[],identified=[],bins=Array.from({length:20},(_,i)=>({timeMS:2*i+1,count:0,expected:0}));
 const key=p=>p[1]*48+p[0],k=Math.LN2/DECAY_HALF_MS;
 let selected=0;
 for(const {id,startMS,stopMS,pin1MS,pin2MS,pidMS,implantMS,pixel,flightM,tofNS:interval,rigidityTM,loss} of stream){
  if(!(startMS<stopMS&&stopMS<pin1MS&&pin1MS<pin2MS&&pin2MS<=pidMS&&pidMS<implantMS&&pidMS<=timeMS))continue;
  const tofNS=(stopMS-startMS)*1e6;
  const gate=Math.abs(tofNS-interval)<1e-4?classifyPulse({flightM,tofNS,rigidityTM,loss}):null;
  const e={id,pidMS,flightM,tofNS,rigidityTM,loss,gate,species:gate};identified.push(e);
  if(!(implantMS<=timeMS))continue;
  const ion={...e,implantMS,pixel};ions.push(ion);
  if(!ionsByPixel.has(key(pixel)))ionsByPixel.set(key(pixel),[]);
  ionsByPixel.get(key(pixel)).push(ion);
  if(gate==='mg'){
   selected++;
   const horizon=Math.max(0,timeMS-implantMS-READOUT_MS);
   for(const b of bins){
    const low=b.timeMS-1,high=Math.min(horizon,b.timeMS+1);
    if(high>low)b.expected+=Math.exp(-k*low)-Math.exp(-k*high);
   }
  }
 }
 for(const {decayPixel,decayMS,recordMS} of stream){
  if(!(decayMS<recordMS&&recordMS<=timeMS))continue;
  let previous=null;
  for(const ion of ionsByPixel.get(key(decayPixel))||[])if(samePixel(ion.pixel,decayPixel)&&ion.implantMS<decayMS&&(!previous||ion.implantMS>previous.implantMS))previous=ion;
  if(!previous)continue;
  const delayMS=decayMS-previous.implantMS;
  decays.push({...previous,delayMS,recordMS,decayMS});
  if(previous.gate==='mg'&&delayMS<40)bins[Math.floor(delayMS/2)].count++;
 }
 decays.sort((a,b)=>a.recordMS-b.recordMS);
 return {ions,identified,selected,decays,bins};
}
// Share a single reconstruction between a paused scene and the chart.
let lastAcquisition;
export function acquisitionAt(t){
 const timeMS=acquisitionTime(t);
 if(lastAcquisition?.timeMS!==timeMS)lastAcquisition={timeMS,...isotopeRecords(timeMS)};
 return lastAcquisition;
}
export function decaySignal(t){
 t=clamp(t,0,22);
 // “implant” here displays the retained pixel and timestamp only.
 return {phase:t<4?'implant':t<8?'wait':t<12?'beta':t<16?'gamma':t<20?'charge':'record',implant:1,beta:clamp((t-8)/4),gamma:clamp((t-12)/4),charge:clamp((t-16)/4),recorded:t>=20,delayMS:EXAMPLE_DELAY_MS,elapsedMS:EXAMPLE_DELAY_MS*clamp(t/8),gammaKeV:657};
}
