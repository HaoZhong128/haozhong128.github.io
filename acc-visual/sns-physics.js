export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const SNS_STAGES=['source','rfq','chopper','warm','scl','foil','accumulate','confinement','extraction','target','moderator','selection','scattering','detector','reconstruct'];
export const SNS_LENGTHS=[14,16,16,20,22,18,24,18,20,20,20,24,26,20,24];
export const SNS_STARTS=SNS_LENGTHS.map((_,i)=>SNS_LENGTHS.slice(0,i).reduce((a,b)=>a+b,0));
export const SNS_DURATION=SNS_LENGTHS.reduce((a,b)=>a+b,0);
export function snsFrame(time){const t=clamp(Number.isFinite(time)?time:0,0,SNS_DURATION),i=SNS_STARTS.findLastIndex(s=>s<=t);return {stage:SNS_STAGES[i],index:i,local:t-SNS_STARTS[i]};}
export const SNS={kineticMeV:1300,circumferenceM:248,frequencyHz:60,powerMW:2,macroPulseMS:1};
export function accumulatorState(f){const gamma=1+1300/938.272088,beta=Math.sqrt(1-1/gamma**2),periodNS=248/(beta*299792458)*1e9;return {kineticMeV:1300,beta,periodNS,frequencyMHz:1000/periodNS,population:clamp(f),bunches:1,gapFraction:250/periodNS,turns:Math.round(clamp(f)*1e6/periodNS)};}
export function choppedGate(phase){return ((phase%1)+1)%1<1-accumulatorState(0).gapFraction;}
export function longitudinalVoltage(phase){return -Math.sin(phase)+.5*Math.sin(2*phase);}
const occupied=1-accumulatorState(1).gapFraction,seedTurn=.025,rate=(8.5-seedTurn)/42;
export const beamEnergyJ=SNS.powerMW*1e6/SNS.frequencyHz;
export const protonsPerPulse=beamEnergyJ/(SNS.kineticMeV*1e6*1.602176634e-19);
export function storeFrame(stage,t){
 const elapsed=stage==='accumulate'?clamp(t,0,24):stage==='confinement'?24+clamp(t,0,18):t;
 const turn=seedTurn+rate*elapsed,s=turn%1;
 const integral=q=>Math.floor(q)*occupied+Math.min(q%1,occupied);
 const f=stage==='accumulate'?clamp((integral(turn)-seedTurn)/(integral(seedTurn+24*rate)-seedTurn)):1;
 return {turn,f,s,span:Math.min(turn,occupied),accept:stage==='accumulate'&&s<occupied&&f<1};
}
export function neutronSpeed(energyMeV){return Math.sqrt(2*Math.max(0,energyMeV)*1.602176634e-22/1.67492749804e-27);}
export function flightMS(energyMeV,lengthM){return 1000*lengthM/neutronSpeed(energyMeV);}
export const ARCS={primaryM:13.6,fermiM:11.61,t0M:8.77,radiusM:3,incidentMeV:100};
// 115 eight-packs spanning the published envelope. Positions within rows and
// the direct-beam opening are schematic. One horizontal tube is centred at 90°.
export const ARCS_PACKS=[-1,0,1].flatMap(row=>Array.from({length:39},(_,j)=>({row,j,angles:Array.from({length:8},(_,k)=>-26+j*(116.25/28)+(k-3.5)*.5)})).filter(p=>row!==0||![6,7].includes(p.j)));
export const ARCS_DETECTOR_ANGLES=ARCS_PACKS.filter(p=>p.row===0).flatMap(p=>p.angles);
const closestTube=angle=>ARCS_DETECTOR_ANGLES.reduce((a,b)=>Math.abs(a-angle)<Math.abs(b-angle)?a:b);
export function energyGate(energyMeV){return Math.abs(flightMS(energyMeV,ARCS.fermiM)-flightMS(100,ARCS.fermiM))<.045;}
export function reconstructEvent({incidentMeV,arrivalMS,angleDeg,secondaryM=3}){
 const dt=arrivalMS-flightMS(incidentMeV,ARCS.primaryM);if(!(dt>0&&secondaryM>0&&incidentMeV>0))return null;
 const speed=1000*secondaryM/dt,finalMeV=.5*1.67492749804e-27*speed**2/1.602176634e-22,ki=Math.sqrt(incidentMeV/2.07212485),kf=Math.sqrt(finalMeV/2.07212485),qInvAngstrom=Math.sqrt(Math.max(0,ki*ki+kf*kf-2*ki*kf*Math.cos(angleDeg*Math.PI/180)));
 return {finalMeV,transferMeV:incidentMeV-finalMeV,qInvAngstrom};
}
export const CAPTURE_HEIGHT=.2;
export function chargeDivision(yM=CAPTURE_HEIGHT){
 const upper=clamp(.5+yM),lower=1-upper;
 return {upper,lower,heightM:(upper-lower)/2,pixel:Math.min(127,Math.floor(upper*128))};
}
export function instrumentTime(stage,t){
 const flight=flightMS(100,ARCS.primaryM),duration=stage==='scattering'?26:24;
 if(stage==='selection')return clamp(t/24)*4.2;
 // Slow the much shorter secondary leg so all three wavefronts can be compared.
 const start=stage==='scattering'?flight:0,lead=stage==='scattering'?0:5;
 if(t<lead)return mix(start,flight,clamp(t/lead));
 return flight+clamp((t-lead)/(duration-lead))*1.18;
}
let eventCache;
export function arcsEvents(){
 if(!eventCache){
  const angles=[8,17,26,35,44,53,62,71,80,90,98,107,116,125,134].map(closestTube);
  eventCache=Array.from({length:45},(_,i)=>{
   const angleDeg=angles[i%15],transferMeV=[0,25,50][Math.floor(i/15)],finalMeV=100-transferMeV;
   const heightM=angleDeg===90&&transferMeV===25?CAPTURE_HEIGHT:0;
   const secondaryM=Math.hypot(3,heightM),arrivalMS=flightMS(100,13.6)+flightMS(finalMeV,secondaryM);
   return {id:i,incidentMeV:100,finalMeV,transferMeV,angleDeg,secondaryM,heightM,arrivalMS,emissionMS:0};
  }).sort((a,b)=>a.arrivalMS-b.arrivalMS||a.id-b.id);
 }
 return eventCache;
}
export const selectedEvent=()=>arcsEvents().find(e=>e.heightM>0);
export function arcsState(timeMS){const records=[],flying=[];for(const e of arcsEvents()){if(timeMS>=e.arrivalMS)records.push(e);else if(timeMS>=0){const sampleMS=flightMS(e.incidentMeV,ARCS.primaryM);flying.push({...e,phase:timeMS<sampleMS?'incident':'scattered',fraction:timeMS<sampleMS?timeMS/sampleMS:(timeMS-sampleMS)/(e.arrivalMS-sampleMS)});}}return {records,flying};}
