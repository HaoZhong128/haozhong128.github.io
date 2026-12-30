import {clamp,smooth} from './ribf-physics.js';
import {RIBF_LATTICE} from './ribf-lattice.js';
import {FIRST_STAGE_BRHO,CENTRAL_BRHO,wedgeSelection,fissionChannel,ppacPosition,plasticTime,reconstructEvent,fragmentEvent,FLIGHT,splitTOF} from './ribf-pid.js';
const F=Object.fromEntries(RIBF_LATTICE.filter(e=>e.kind==='focus').map(f=>[f.name,f.s]));
export const FIRST_SPECIES=[{A:132,Z:50,Q:50,label:'¹³²Sn⁵⁰⁺'},{A:131,Z:50,Q:50,label:'¹³¹Sn⁵⁰⁺'},{A:133,Z:50,Q:50,label:'¹³³Sn⁵⁰⁺'},{A:100,Z:40,Q:40,label:'¹⁰⁰Zr⁴⁰⁺'}];
export function firstStageIon(ion){const after=wedgeSelection({...ion,rigidityTm:FIRST_STAGE_BRHO});return {...ion,energyBefore:after.energyBefore,after,rigidityBefore:FIRST_STAGE_BRHO};}
export function firstStageRay(s,ion){const q=firstStageIon(ion),fraction=smooth((s-F.F1+.02)/.04),delta=q.after.rigidityAfter/CENTRAL_BRHO.before-1,finalOffset=5000*delta;
 // An illustrative first-order separation response, not fitted BigRIPS optics.
 // Equal initial Bρ follows the same ray. Only the material changes the energy.
 const u=clamp((s-F.F1)/(F.F2-F.F1)),xMm=finalOffset*smooth(u);
 return {...q,s,xMm,yMm:0,wedgeFraction:fraction,energyMeVu:q.energyBefore+(q.after.energyAfter-q.energyBefore)*fraction,accepted:Math.abs(finalOffset)<20,blocked:s>=F.F2&&Math.abs(finalOffset)>=20};
}
export function productionState(local){const interacted=local>=4,fraction=clamp((local-4)/16);return {interacted,products:interacted?fissionChannel().products:[],fraction,primarySurvives:true,s:local<4?0:.5*fraction};}
export function ppacReadout(local,signals){const hit=local>=2,drift=smooth((local-2)/3),avalanche=1+31*smooth((local-3)/2),pulseNs=Math.max(0,local-5)*25;
 const available=Object.fromEntries(Object.entries(signals).filter(([,time])=>pulseNs>=time));
 return {hit,drift,avalanche,electronCount:hit&&local<8?Math.round(4*avalanche):0,pulseNs,signals:available,position:Object.keys(available).length===4?ppacPosition(available):null};
}
export function plasticReadout(local,signals){const hit=local>=1,photonFraction=clamp((local-1)/4),pmtGain=1+63*smooth((local-5)/3);return {hit,photonFraction,pmtGain,timeNs:local>=9?plasticTime(signals):null,signals:local>=9?{...signals}:null};}
export function musicReadout(local,channels,{hitYM=0,hitXM=0}={}){const traverse=clamp((local-4)/4),generatedElectrons=Math.floor(traverse*96),collectedFraction=clamp((local-8)/8),electronCount=Math.round(generatedElectrons*(1-collectedFraction)),anodePairs=Array.from({length:6},(_,i)=>[i*2,i*2+1]);
 const samples=local>=16?channels.slice(0,Math.min(6,Math.floor((local-16)/.8)+1)):[];
 const carriers=Array.from({length:generatedElectrons},(_,i)=>{const gap=Math.floor(i/4),startX=-.24+(gap+.5)*.02,startY=hitYM+.0015*Math.sin(i*2.4),targetX=-.24+(2*Math.floor(gap/2)+1)*.02,c=Math.cos(Math.PI/6),s=Math.sin(Math.PI/6),drift=((targetX-startX)*c-startY*s)*collectedFraction;return {xM:startX+c*drift,yM:startY+s*drift,zM:hitXM+.0015*Math.cos(i*2.4),anode:Math.floor(gap/2)};});
 return {traverse,generatedElectrons,collectedFraction,electronCount,gain:1,channels:samples,anodePairs,carriers,tiltDeg:30};
}
// Three smoothly joined views: flight into the F5 double PPAC, an
// expanded second around the energy degrader, then flight to F7.
// The display clock is deliberately not the physical transit clock.
export function focalFlight(t){
 const near=.39,lo=FLIGHT.l35,hi=FLIGHT.l57;
 const depth=t<12.25?-lo+(lo-near)*smooth((t-9)/3.25):
  t<14.75?-near+2*near*smooth((t-12.25)/2.5):near+(hi-near)*smooth((t-14.75)/3.25);
 return {s:F.F5+depth,depth,progress:(depth+lo)/(lo+hi),before:depth<0,
  beforeRead:depth>=-.21,afterRead:depth>=.29,through:smooth((depth+.012)/.047)};
}
export function identificationState(local,event=fragmentEvent(0)){
 const r=reconstructEvent(event.measurement);
 if(!r.valid)return {positions:null,rigidity:null,tofNs:null,deltaEMeV:null,record:null,invalid:r.reason};
 const candidate=2.56+.16*smooth((local-11)/5),aq=local<16?candidate:candidate+(r.aq-candidate)*smooth((local-16)/3);
 const split=splitTOF(aq,r.brho35,r.brho57);
 return {positions:local>=2?r.positions:null,rigidity:local>=7?{before:r.brho35,after:r.brho57}:null,
  tofNs:local>=11?r.tofNs:null,deltaEMeV:local>=15?r.deltaEMeV:null,
  trial:local>=11?{aq,...split,residual:split.total-r.tofNs}:null,
  chargeRatio:local>=11?r.chargeRatio:null,record:local>=20?r:null};
}

// First station readout, flight to the second pair, then independent readout.
export function trackingDepth(t){return t<4?-.4+.11*clamp(t/4):t<12?-.29:t<14?-.29+.5*clamp((t-12)/2):t<20?.21:.21+.19*clamp((t-20)/2);}
