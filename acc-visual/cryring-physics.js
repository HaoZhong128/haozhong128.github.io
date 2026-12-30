export const TAU=2*Math.PI,DEG=Math.PI/180;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
export const RING={circumferenceM:54.178,dipoles:12,bendDegrees:30,bendRadiusM:1.2,quadrupoles:18,sextupoles:12,ionA:19,ionQ:6,injectionMeVu:.3,storageMeVu:4,rfHarmonic:2};
export const STAGES=[['source',18],['extraction',20],['rfq',24],['injection',26],['capture',18],['ramp',26],['coast',18],['gun',18],['expansion',18],['merge',20],['cooling',24],['detune',22],['recombination',24],['separation',24],['scintillation',18],['photomultiplier',20],['records',22],['spectrum',28]].map(([id,duration])=>({id,duration}));
let clock=0;export const STARTS={};for(const s of STAGES){STARTS[s.id]=clock;s.start=clock;clock+=s.duration;}export const DURATION=clock;
export function cryringFrame(time){const t=clamp(time,0,DURATION),s=STAGES.find(s=>t<s.start+s.duration)||STAGES.at(-1);return {stage:s.id,local:t-s.start};}
export const ionBeta=e=>Math.sqrt(1-1/(1+Math.max(0,e)/931.49410242)**2);
export const rigidity=(e,q=6)=>19*Math.sqrt(e*(e+2*931.49410242))/(299.792458*q);
export function ringRamp(progress){const f=clamp(progress),energyMeVu=.3+3.7*smooth(f),beta=ionBeta(energyMeVu),revolutionHz=beta*299792458/RING.circumferenceM;return {energyMeVu,beta,revolutionHz,rfHz:RING.rfHarmonic*revolutionHz,rigidityTm:rigidity(energyMeVu),circumferenceM:RING.circumferenceM,progress:f};}
const flight=Array(1025).fill(0),speed=f=>.18*ringRamp(f).beta/ringRamp(0).beta;
for(let j=1;j<=1024;j++)flight[j]=flight[j-1]+26*speed((j-.5)/1024)/1024;
export function displayedTurns(f){
 const x=clamp(f)*1024,k=Math.min(1023,Math.floor(x));
 return flight[k]+(flight[k+1]-flight[k])*(x-k);
}
export const coastSpeed=speed(1);
export const RFQ_KEV=10,RFQ_MHZ=108.48,SOURCE_KV=RFQ_KEV*RING.ionA/RING.ionQ;
export const ECR_T=TAU*10e9*9.1093837139e-31/1.602176634e-19;
export const cellLengthMM=e=>ionBeta(e)*299792458/(2*RFQ_MHZ*1000);
// The cold 4 MeV/u configuration extracts through two linked anodes,
// then completes acceleration at the end of the 300 mm tube.
export const MATCH_EV=4/931.49410242*510998.95;
export const gunEnergy=u=>500*smooth(u/.17)+(MATCH_EV-500)*smooth((u-.8)/.2);
export const expandedBeam=u=>coolerState((u-.53)/.47);
export function coolerState(progress){const f=smooth(progress),expansion=1+99*f,fieldT=3/expansion;return {fieldT,expansion,diameterMM:4*Math.sqrt(expansion),transverseMilliEV:100/expansion,transverseMeV:100/expansion,electronEV:MATCH_EV,electronBeta:ionBeta(4),ionBeta:ionBeta(4)};}
// Stable rapidity form avoids subtracting almost equal Lorentz factors.
export function collisionEnergy(electronEV){const gammaE=1+Math.max(0,electronEV)/510998.95,gammaI=1+4/931.49410242,eta=Math.acosh(gammaE)-Math.acosh(gammaI),mu=510998.95/(19*931494102.42);return 2*510998.95*Math.sinh(eta/2)**2/(1+mu);}
export const electronBeta=e=>Math.sqrt(1-(1+Math.max(0,e)/510998.95)**-2);
export function probeEnergy(e,sign=1){
 const mu=510998.95/(19*931494102.42);
 const eta=Math.acosh(1+4/931.49410242)+Math.sign(sign)*2*Math.asinh(Math.sqrt(e*(1+mu)/(2*510998.95)));
 return 510998.95*(Math.cosh(eta)-1);
}
export const resonanceEV=.010;
export function detuningState(progress){
 const f=clamp(progress),deltaEV=f<.8?20*Math.sin(TAU*f/.8):(probeEnergy(resonanceEV)-MATCH_EV)*smooth((f-.8)/.2);
 const electronEV=MATCH_EV+deltaEV;
 return {deltaEV,electronEV,collisionEV:collisionEnergy(electronEV),electronFaster:deltaEV>0,relativeSpeed:electronBeta(electronEV)/ionBeta(4)-1};
}
// Time-of-flight map for the biased 900 mm section. Outside that
// region the electron speed is unchanged. Magnify the small slip ×20.
const step=22/512,driftClock=[0];
for(let j=1;j<=512;j++)driftClock.push(driftClock.at(-1)+step*(1+20*detuningState((j-.5)/512).relativeSpeed));
function transitTime(t){
 if(t<=0)return t;
 const j=Math.min(511,Math.floor(t/step));
 return driftClock[j]+(t/step-j)*(driftClock[j+1]-driftClock[j]);
}
export function throughDrift(x,t){
 if(x<-.9)return x;
 const start=t-(x+.9)/.6,elapsed=transitTime(t)-transitTime(start);
 if(elapsed<=3)return -.9+.6*elapsed;
 if(start<=-3)return x;
 let lo=start,hi=t;
 for(let j=0;j<28;j++){
  const q=(lo+hi)/2;
  if(transitTime(q)-transitTime(start)<3)lo=q;else hi=q;
 }
 return .9+.6*(t-(lo+hi)*.5);
}
export function rfqState(progress){
 const f=clamp(progress),bunch=smooth(f/.67),gain=smooth((f-.26)/.74),compression=1-.79*bunch;
 const energyMeVu=.01+.29*gain;
 const particles=Array.from({length:40},(_,i)=>{
  const phase=(i-19.5)/19.5;
  return {phase:phase*compression,energyOffset:phase*.08*Math.sin(Math.PI*clamp(f/.78)),x:phase*compression};
 });
 return {energyMeVu,cellMM:cellLengthMM(energyMeVu),rmsPhase:Math.sqrt(particles.reduce((n,p)=>n+p.phase*p.phase,0)/particles.length),particles};
}
// Increasing cell spacing follows βλ/2. Display fewer periods than the
// real RFQ, with the same relative variation in spacing along the rods.
const cells=[0];
for(let j=0;j<300;j++)cells.push(cells[j]+1/cellLengthMM(.01+.29*smooth(((j+.5)/300-.26)/.74)));
const prebunch=4*cellLengthMM(.01)/1540,driftEnd=prebunch+.12/1.54;
export function rodPhase(u){
 if(u<prebunch)return 4*Math.PI*u/prebunch;
 if(u<driftEnd)return 4*Math.PI;
 const x=300*clamp((u-driftEnd)/(1-driftEnd)),j=Math.min(299,Math.floor(x));
 return 4*Math.PI+TAU*14*(cells[j]+(x-j)*(cells[j+1]-cells[j]))/cells[300];
}
export function cooledCloud(progress){const f=clamp(progress),sigma=.34*Math.exp(-2.4*f),particles=Array.from({length:48},(_,i)=>{const a=i*TAU/48;return {x:sigma*Math.cos(a),y:sigma*.65*Math.sin(a),dv:sigma*Math.sin(a*3),phase:((i*17)%48)/48};});return {sigma,particles,meanBeta:ionBeta(4)};}
export function rateFromCounts({counts=0,referenceCounts=0,dwellS=0,referenceS=0,electronDensity=0,ionNumber=0,energyEV=0,lengthM=.6}={}){
 if(![dwellS,referenceS,electronDensity,ionNumber,lengthM].every(v=>Number.isFinite(v)&&v>0)||![counts,referenceCounts,energyEV].every(v=>Number.isFinite(v)&&v>=0))return {ready:false};
 const netRate=counts/dwellS-referenceCounts/referenceS,beta=ionBeta(4),be=electronBeta(probeEnergy(energyEV));
 const scale=RING.circumferenceM/lengthM/(electronDensity*ionNumber*(1-beta*be));
 return {ready:true,netRate,lengthM,alpha:netRate*scale,uncertainty:Math.sqrt(counts/dwellS**2+referenceCounts/referenceS**2)*scale};
}
export const SCAN_ENERGIES=Array.from({length:21},(_,i)=>i*.002);
export const GATE={cool:.015,reference:.01,probe:.01,settle:.0009,repeats:32,ionNumber:6e6,current:.018,diameter:.04};
export function density(e){
 return GATE.current/(1.602176634e-19*electronBeta(probeEnergy(e))*299792458*Math.PI*(GATE.diameter/2)**2)*1e-6;
}
// Illustrative rates, not a fit. Sum 32 equal exposures per energy.
// The display stretches one 35 ms triplet and aggregates its repeats.
const syntheticRate=e=>28+840*Math.exp(-(((e-.010)/.0027)**2))+240*Math.exp(-(((e-.027)/.0035)**2))+315*Math.exp(-e/.002);
const scanSchedule=SCAN_ENERGIES.flatMap((energyEV,bin)=>[
 {kind:'cool',duration:GATE.cool,energyEV:0,bin},
 {kind:'settle',duration:GATE.settle,energyEV:.4,bin},
 {kind:'reference',duration:GATE.reference-GATE.settle,energyEV:.4,bin},
 {kind:'settle',duration:GATE.settle,energyEV,bin},
 {kind:'probe',duration:GATE.probe-GATE.settle,energyEV,bin}
]);
let scanClock=0;
for(const s of scanSchedule){s.start=scanClock;s.end=scanClock+s.duration;scanClock=s.end;}
export function syntheticScan(progress){
 const elapsed=clamp(progress)*scanClock,records=[],bins=[];let active=scanSchedule.at(-1);
 for(const s of scanSchedule){
  if(elapsed>=s.start&&elapsed<s.end)active=s;
  if(s.end>elapsed+1e-10)break;
  if(!['probe','reference'].includes(s.kind))continue;
  const rate=s.kind==='reference'?48:48+syntheticRate(s.energyEV),duration=s.duration*GATE.repeats;
  records.push({...s,window:s.duration,duration,counts:Math.round(rate*duration)});
 }
 for(let i=0;i<records.length-1;i+=2){
  const ref=records[i],probe=records[i+1],energyEV=probe.energyEV;
  const input={counts:probe.counts,referenceCounts:ref.counts,dwellS:probe.duration,referenceS:ref.duration,electronDensity:density(energyEV),ionNumber:GATE.ionNumber,energyEV};
  bins.push({energyEV,...rateFromCounts(input),nominalAlpha:rateFromCounts({...input,lengthM:.9}).alpha});
 }
 return {elapsed,duration:scanClock,records,bins,active,complete:elapsed>=scanClock,windowMs:1000*clamp(elapsed-.035*active.bin,0,.035)};
}
export function detectorResponse(progress){const u=clamp(progress);return {ionHit:u>=.18,lightProgress:clamp((u-.18)/.26),photoelectron:u>=.44,multiplication:clamp((u-.44)/.38),pulse:u>=.86,pulseAmplitude:u<.86?0:Math.exp(-1*((u-.90)/.037)**2)};}
