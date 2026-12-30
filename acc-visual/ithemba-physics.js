export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export const TAU=2*Math.PI,DEG=Math.PI/180;
// A hard-edge four-sector orbit, normalized to C=2π. The90° bend of each
// hill subtends34° about the machine centre; field-free valleys are straight.
// Real fringe fields smooth these boundaries. This reproduces the documented
// mean orbit radius without pretending the vacuum valleys are bending magnets.
const cornerRatio=Math.tan(28*DEG)/(1-Math.tan(28*DEG));
export const SSC_CORNER_RADIUS=1/(1+4*cornerRatio/Math.PI),SSC_HALF_DRIFT=cornerRatio*SSC_CORNER_RADIUS;
export function sscUnitOrbit(phase){
 const p=((phase%TAU)+TAU)%TAU,quarter=Math.floor(p/(Math.PI/2)),u=p-quarter*Math.PI/2,a=SSC_HALF_DRIFT,r=SSC_CORNER_RADIUS;
 let x,z,tx,tz;if(u<a){x=a+r;z=u;tx=0;tz=1;}else if(u<a+r*Math.PI/2){const t=(u-a)/r;x=a+r*Math.cos(t);z=a+r*Math.sin(t);tx=-Math.sin(t);tz=Math.cos(t);}else{x=Math.PI/2-u;z=a+r;tx=-1;tz=0;}
 const c=Math.cos(quarter*Math.PI/2),s=Math.sin(quarter*Math.PI/2);return {point:[x*c-z*s,0,x*s+z*c],tangent:[tx*c-tz*s,0,tx*s+tz*c]};
}
export function sscPhaseAtPolar(angle){const a=((angle%TAU)+TAU)%TAU;let lo=0,hi=TAU;for(let i=0;i<45;i++){const m=(lo+hi)/2,p=sscUnitOrbit(m).point,t=((Math.atan2(p[2],p[0])%TAU)+TAU)%TAU;if(t<a)lo=m;else hi=m;}return (lo+hi)/2;}
export const ITHEMBA_STAGES=[['source',18],['source-extraction',18],['axial',20],['spc2-acceleration',26],['spc2-extraction',20],['transfer',24],['buncher',20],['ssc-injection',24],['ssc-gaps',22],['ssc-acceleration',32],['ssc-extraction',26],['delivery',24],['target',20],['analysis',24],['ionization',20],['scintillation',22],['drift',24],['avalanche',20],['records',24],['track',24],['calibration',24],['spectrum',24]].map(([id,duration])=>({id,duration}));
export const ITHEMBA_STARTS={};let total=0;for(const s of ITHEMBA_STAGES){ITHEMBA_STARTS[s.id]=total;total+=s.duration;}export const ITHEMBA_DURATION=total;
export function ithembaFrame(time){const t=clamp(time,0,total);for(const s of ITHEMBA_STAGES){const start=ITHEMBA_STARTS[s.id];if(t<start+s.duration||s===ITHEMBA_STAGES.at(-1))return {stage:s.id,local:t-start,time:t,duration:s.duration,progress:(t-start)/s.duration};}}
export const MACHINES=Object.freeze({
 // Source voltage is illustrative, not a recovered setting for the research run.
 spc2:{sectors:4,sectorDegrees:45,dees:2,deeDegrees:90,gapCenterDegrees:90,extractionRadius:.476,injectionEnergy:.012,extractionEnergy:8,direction:-1,harmonic:2,rfMHz:26,displayTurns:12,startAngle:-90*DEG,gaps:[-135,-45,45,135].map(x=>x*DEG)},
 ssc:{sectors:4,sectorDegrees:34,dees:2,deeDegrees:49,gapCenterDegrees:51,injectionRadius:.952,extractionRadius:4.156,injectionEnergy:8,extractionEnergy:200,direction:1,harmonic:4,rfMHz:26,displayTurns:12,startAngle:SSC_HALF_DRIFT+SSC_CORNER_RADIUS*87*DEG,gaps:[-115.5,-64.5,64.5,115.5].map(x=>sscPhaseAtPolar(x*DEG)),flatTopActive:false},
});
export function protonState(energyMeV){const gamma=1+energyMeV/938.27208816,beta=Math.sqrt(1-1/gamma**2),momentumMeVc=Math.sqrt(energyMeV*(energyMeV+2*938.27208816));return {energyMeV,gamma,beta,momentumMeVc,rigidityTm:momentumMeVc/299.792458,charge:1};}
const gapEvents={};for(const [name,m]of Object.entries(MACHINES)){const values=[];for(let n=-14;n<=14;n++)for(const gap of m.gaps){const turn=(gap+n*TAU-m.startAngle)/(m.direction*TAU);if(turn>0&&turn<12)values.push({turn,angle:gap});}gapEvents[name]=values.sort((a,b)=>a.turn-b.turn);}
// Only the first SSC circuit is resolved gap by gap. Four 200 keV
// illustrative kicks make 0.8 MeV per turn. The remaining displayed
// circuits summarise the rest of the acceleration, not cavity voltages.
export const FIRST_GAIN=.200;
const gapHalf=.02/TAU;
const rampEnergy=(machine,gains)=>{
 const m=MACHINES[machine];
 if(machine==='spc2')return m.injectionEnergy+(m.extractionEnergy-m.injectionEnergy)*gains/gapEvents[machine].length;
 return m.injectionEnergy+FIRST_GAIN*Math.min(gains,4)+(m.extractionEnergy-m.injectionEnergy-4*FIRST_GAIN)*Math.max(0,gains-4)/(gapEvents[machine].length-4);
};
export const firstPassages=gapEvents.ssc.slice(0,4).map(g=>g.turn);
// Spend an extra two seconds on each short gap. Phase is still monotone
// and smooth at both edges, so scrubbing cannot add a second kick.
export const firstClock=p=>14*p+2*firstPassages.reduce((v,t)=>v+smooth((p-t+gapHalf)/(2*gapHalf)),0);
function firstTurns(t){
 if(t<=0)return 0;if(t>=22)return 1;
 let a=0,b=1;for(let j=0;j<42;j++){const m=(a+b)/2;if(firstClock(m)<t)a=m;else b=m;}return (a+b)/2;
}
export function cyclotronState(machine,turns){
 const m=MACHINES[machine],t=clamp(turns,0,m.displayTurns),half=gapHalf,events=gapEvents[machine],gains=events.reduce((s,g)=>s+smooth((t-g.turn+half)/(2*half)),0),energy=rampEnergy(machine,gains),p=protonState(energy),end=protonState(m.extractionEnergy);
 const radiusM=m.extractionRadius*p.beta/end.beta,angle=m.startAngle+m.direction*t*TAU,nearest=events.reduce((a,b)=>Math.abs(a.turn-t)<Math.abs(b.turn-t)?a:b),inGap=Math.abs(nearest.turn-t)<half;
 return {...p,machine,turns:t,visibleTurns:m.displayTurns,angle,radiusM,meanFieldT:p.rigidityTm/radiusM,rfMHz:m.rfMHz,harmonic:m.harmonic,inGap,gapAngle:nearest.angle,completedGapPasses:gains,gapIndex:events.indexOf(nearest)%4,gapProgress:smooth((t-nearest.turn+half)/(2*half)),groupedTurns:machine!=='ssc'||t>1,sourceBiasIllustrative:machine==='spc2'};
}
export function acceleratorTour(stage,local){
 if(stage==='ssc-gaps')return cyclotronState('ssc',firstTurns(local));
 if(stage==='ssc-acceleration')return cyclotronState('ssc',1+11*clamp(local/32));
 return cyclotronState('spc2',12*clamp(local/26));
}
export function sourceState(local){const ionized=local>=6;return {ionized,charge:ionized?1:0,boundElectrons:ionized?0:1,releasedElectrons:ionized?1:0,phase:local<3?'electron-heating':local<6?'impact':'ionized'};}
export function buncherState(local){
 const t=clamp(local,0,20),drift=smooth((t-9)/11),gapCenters=[6.3-.43,6.3+.43],particles=Array.from({length:25},(_,i)=>{
  const initialOffset=(i-12)/12,offset=initialOffset*(1-.78*drift),distance=.9*t+offset;
  const gain=gapCenters.reduce((n,x)=>n+.5*smooth((.9*t+initialOffset-x+.09)/.18),0);
  return {initialOffset,offset,distance,inGap:gapCenters.some(x=>Math.abs(distance-x)<=.09),deltaEnergyKeV:-initialOffset*12*gain};
 });
 return {particles,meanEnergyMeV:8+particles.reduce((n,p)=>n+p.deltaEnergyKeV,0)/particles.length/1000,charge:1,rmsLength:Math.sqrt(particles.reduce((n,p)=>n+p.offset**2,0)/particles.length),inCavity:particles.some(p=>p.inGap),gapCenters,gapSigns:gapCenters.map(x=>Math.sign(t-x/.9)||1),progress:t/20};
}
