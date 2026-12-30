// Deterministic illustrative detector signals, not experimental RIBF data.
// Distances and standard dispersion: BigRIPS team's 2019 lattice / 2024 technical sheet.
export const U_MEV=931.49410242,C_M_NS=.299792458,RIGIDITY_UNIT=U_MEV/(1000*C_M_NS);
export const FLIGHT_LENGTH=23.283185307179583;
// The focus-to-focus distances are equal. In this model both plastic
// counters sit 0.4 m downstream, with the F5 signal time referred to
// the degrader plane. Keep the two corresponding flight lengths distinct.
export const PLASTIC_OFFSET=.4;
export const FLIGHT={l35:FLIGHT_LENGTH-PLASTIC_OFFSET,l57:FLIGHT_LENGTH+PLASTIC_OFFSET};
export const chargeGate=.012;
export const PID_AXES=Object.freeze({aqMin:2.54,aqMax:2.78,zMin:48,zMax:52});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const quant=(x,step)=>Math.round(x/step)*step;
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const geoMean=a=>Math.exp(mean(a.map(Math.log)));
const OPTICS={m35:.927,d35:3170,r35:900,m57:1/.927,d57:-3170/.927,r57:700};
// d is mm per relative rigidity deviation. r is an illustrative first-order map
// coefficient (mm/rad), not a published operational transfer-matrix setting.

export function ionKinematics(energyMeVu,A=132,Q=50){
 const gamma=1+Math.max(0,energyMeVu)/U_MEV,beta=Math.sqrt(1-1/(gamma*gamma));
 const momentumGeV=A*Math.sqrt(Math.max(0,energyMeVu)*(Math.max(0,energyMeVu)+2*U_MEV))/1000;
 return {energyMeVu,A,Q,gamma,beta,momentumGeV,rigidityTm:Q>0?momentumGeV/(C_M_NS*Q):Infinity};
}
export function energyFromRigidity(brho,A,Q){const bg=brho/(RIGIDITY_UNIT*A/Q);return U_MEV*(Math.sqrt(1+bg*bg)-1);}
export function stoppingSignal(Z,beta){
 const b2=clamp(beta*beta,1e-6,.999),g2=1/(1-b2);
 // Calibrated gas stopping proxy, MeV. Gas length/density folded into 0.002.
 return .002*Z*Z*(Math.log(2*.51099895*b2*g2/.000188)-b2)/b2;
}
export function ppacSignals(xMm,yMm){
 return {tx1:quant(120+xMm/1.25,.02),tx2:quant(120-xMm/1.25,.02),ty1:quant(120+yMm/1.25,.02),ty2:quant(120-yMm/1.25,.02)};
}
export function ppacPosition(s){
 const finite=['tx1','tx2','ty1','ty2'].every(k=>Number.isFinite(s?.[k]));
 return {xMm:finite?1.25*(s.tx1-s.tx2)/2:NaN,yMm:finite?1.25*(s.ty1-s.ty2)/2:NaN,
  valid:finite&&Math.abs(s.tx1+s.tx2-240)<1&&Math.abs(s.ty1+s.ty2-240)<1};
}
function track(pairs){
 if(!Array.isArray(pairs)||pairs.length!==2)return {valid:false};
 const [a,b]=pairs.map(ppacPosition);
 return {valid:a.valid&&b.valid,xMm:(a.xMm+b.xMm)/2,yMm:(a.yMm+b.yMm)/2,angle:(b.xMm-a.xMm)/500};
}
function plasticSignals(hitNs,xMm,index){
 const q0=110+7*Math.sin(index*.73),leftCharge=quant(q0*Math.exp(-(60+xMm)/1000),.02),rightCharge=quant(q0*Math.exp(-(60-xMm)/1000),.02);
 return {leftCharge,rightCharge,leftTimeNs:quant(hitNs+(60+xMm)/150+1.7/Math.sqrt(leftCharge),.01),rightTimeNs:quant(hitNs+(60-xMm)/150+1.7/Math.sqrt(rightCharge),.01)};
}
export function plasticTime(s){
 if(!s||![s.leftTimeNs,s.rightTimeNs,s.leftCharge,s.rightCharge].every(Number.isFinite)||s.leftCharge<=0||s.rightCharge<=0)return NaN;
 return (s.leftTimeNs+s.rightTimeNs)/2-.4-.85*(1/Math.sqrt(s.leftCharge)+1/Math.sqrt(s.rightCharge));
}
export const betaAt=(b,aq)=>b/Math.hypot(b,RIGIDITY_UNIT*aq);
export function splitTOF(aq,brho35,brho57,distances=FLIGHT){
 const first=distances.l35/(C_M_NS*betaAt(brho35,aq));
 const second=distances.l57/(C_M_NS*betaAt(brho57,aq));
 return {first,second,total:first+second};
}
export function reconstructPID({brho35,brho57,tofNs,deltaEMeV,l35=FLIGHT_LENGTH,l57=FLIGHT_LENGTH}){
 if(![brho35,brho57,tofNs,deltaEMeV,l35,l57].every(Number.isFinite)||Math.min(brho35,brho57,tofNs,deltaEMeV,l35,l57)<=0||tofNs<=(l35+l57)/C_M_NS)return {valid:false,reason:'invalid measurements'};
 const beta=betaAt,expected=aq=>splitTOF(aq,brho35,brho57,{l35,l57}).total;
 let low=.5,high=8;
 if(tofNs<expected(low)||tofNs>expected(high))return {valid:false,reason:'flight time outside model range'};
 for(let i=0;i<65;i++){const aq=(low+high)/2;if(expected(aq)<tofNs)low=aq;else high=aq;}
 const aq=(low+high)/2,beta35=beta(brho35,aq),beta57=beta(brho57,aq),Z=Math.sqrt(deltaEMeV/stoppingSignal(1,beta57));
 return {valid:true,aq,Z,beta35,beta57,brho35,brho57,tofNs,deltaEMeV,massIfBare:aq*Math.round(Z)};
}

const species=[{A:132,Z:50,Q:50,name:'¹³²Sn⁵⁰⁺'},{A:131,Z:50,Q:50,name:'¹³¹Sn⁵⁰⁺'},{A:133,Z:50,Q:50,name:'¹³³Sn⁵⁰⁺'},{A:134,Z:51,Q:51,name:'¹³⁴Sb⁵¹⁺'},{A:130,Z:49,Q:49,name:'¹³⁰In⁴⁹⁺'},{A:132,Z:50,Q:49,name:'¹³²Sn⁴⁹⁺'}];
export const PID_SPECIES=Object.freeze(species);
export const CENTRAL_BRHO={before:6.400321127095212,after:6.139288006039195};
export function fragmentEvent(index=0,{chargeChange=false,x3Mm,y3Mm}={}){
 const i=Math.max(0,Math.floor(index)),ion=species[i%species.length],energy35=250+.9*Math.sin(i*2.17),energy57=232+.8*Math.sin(i*2.17);
 const before=ionKinematics(energy35,ion.A,ion.Q),qAfter=ion.Q+(chargeChange==='loss'&&ion.Q<ion.Z?1:chargeChange?-1:0),after=ionKinematics(energy57,ion.A,qAfter);
 const d35=before.rigidityTm/CENTRAL_BRHO.before-1,d57=after.rigidityTm/CENTRAL_BRHO.after-1;
 const x3=x3Mm??1.2*Math.sin(i*.76),a3=.0015*Math.sin(i*.52),y3=y3Mm??.8*Math.cos(i*.83);
 const x5=OPTICS.m35*x3+OPTICS.r35*a3+OPTICS.d35*d35,a5=-a3/OPTICS.m35+.035*d35;
 const x7=OPTICS.m57*x5+OPTICS.r57*a5+OPTICS.d57*d57,a7=-a5/OPTICS.m57;
 const signals=(x,y,a,n)=>[-.25,.25].map((s,j)=>ppacSignals(x+s*1000*a+.08*Math.sin(i*2.9+n+j),y+.06*Math.cos(i*.93+n+j)));
 const t3=200,t5=t3+FLIGHT.l35/(C_M_NS*before.beta),t7=t5+FLIGHT.l57/(C_M_NS*after.beta);
 const energySignal=stoppingSignal(ion.Z,after.beta)*(1+.003*Math.sin(i*1.817));
 const measurement={ppac3:signals(x3,y3,a3,0),ppac5:signals(x5,-.9*y3,a5,3),ppac7:signals(x7,y3,a7,6),
  plastic3:plasticSignals(t3,x3,i),plastic7:plasticSignals(t7,x7,i+3),f5TimeNs:quant(t5+.15*Math.sin(i*1.913),.02),
  musicMeV:Array.from({length:6},(_,j)=>quant(energySignal*(1+.006*Math.sin(i*2.8+j*1.72)),.02))};
 return {index:i,truth:{...ion,qAfter,energy35,energy57,beta35:before.beta,beta57:after.beta,x3,x5,x7,y3,a3,a5,a7},measurement};
}
// A deliberately displaced ray makes unequal delay-line arrival times visible.
// Reconstruction still uses detector signals and the same first-order map.
export const demonstrationEvent=()=>fragmentEvent(0,{x3Mm:25,y3Mm:-12.5});
export function reconstructEvent(m){
 const tr3=track(m?.ppac3),tr5=track(m?.ppac5),tr7=track(m?.ppac7);
 if(!tr3.valid||!tr5.valid||!tr7.valid)return {valid:false,reason:'PPAC timing inconsistency'};
 const channels=m?.musicMeV;
 if(!Array.isArray(channels)||channels.length!==6||channels.some(v=>!Number.isFinite(v)||v<=0))return {valid:false,reason:'missing charge samples'};
 if((Math.max(...channels)-Math.min(...channels))/mean(channels)>.2)return {valid:false,reason:'inconsistent MUSIC charge samples'};
 const d35=(tr5.xMm-OPTICS.m35*tr3.xMm-OPTICS.r35*tr3.angle)/OPTICS.d35;
 const d57=(tr7.xMm-OPTICS.m57*tr5.xMm-OPTICS.r57*tr5.angle)/OPTICS.d57;
 const brho35=CENTRAL_BRHO.before*(1+d35),brho57=CENTRAL_BRHO.after*(1+d57),t3=plasticTime(m.plastic3),t7=plasticTime(m.plastic7);
 const b35=FLIGHT.l35/(C_M_NS*(m.f5TimeNs-t3)),b57=FLIGHT.l57/(C_M_NS*(t7-m.f5TimeNs));
 if(!Number.isFinite(b35)||!Number.isFinite(b57)||b35<=0||b35>=1||b57<=0||b57>=1)return {valid:false,reason:'invalid segment timing'};
 const a35=brho35*Math.sqrt(1-b35*b35)/b35,a57=brho57*Math.sqrt(1-b57*b57)/b57,chargeRatio=a35/a57;
 // Each a is proportional to A/Q. Their ratio in this order is Q57/Q35.
 const split={first:m.f5TimeNs-t3,second:t7-m.f5TimeNs,b35,b57};
 if(Math.abs(chargeRatio-1)>chargeGate)return {valid:false,reason:'charge changed at F5',chargeRatio,split};
 const result=reconstructPID({brho35,brho57,tofNs:t7-t3,deltaEMeV:geoMean(channels),...FLIGHT});
 return {...result,chargeRatio,split,positions:{F3:tr3,F5:tr5,F7:tr7},channels:[...channels]};
}
export function detectorSequence(local,event=fragmentEvent(0)){
 const t=Math.max(0,local),musicFraction=clamp((t-16)/3),collection=clamp((t-19)/3);
 return {ppac3:t>=1,plastic3:t>=2,ppac5:t>=9,ppac7:t>=15.7,plastic7:t>=16,
  musicFraction,collection,channels:event.measurement.musicMeV.map((q,i)=>q*clamp((t-17-i*.32)/3)),
  record:t>=22?reconstructEvent(event.measurement):null,flightFraction:clamp((t-2)/14)};
}
const recordCache=[];
export function pidRecords(local){
 const count=Math.min(1440,Math.floor(Math.max(0,local-2)*60)),points=[],chargeRejected=[];let rejected=0,musicRejected=0;
 for(let i=0;i<count;i++){
  if(!recordCache[i]){const e=fragmentEvent(i,{chargeChange:i%19===18?true:i%6===5&&i%7===6?'loss':false});if(i%23===22)e.measurement.musicMeV[2]*=1.5;recordCache[i]=reconstructEvent(e.measurement);}
  const r=recordCache[i];if(r.valid)points.push(r);else{
   rejected++;
   if(Number.isFinite(r.chargeRatio))chargeRejected.push(r.chargeRatio);
   else musicRejected++;
  }
 }
 return {points,rejected,chargeRejected,musicRejected,completed:count,axes:PID_AXES};
}
export function fissionChannel(){
 // One A/Z-balanced illustrative in-flight fission channel; not a yield model.
 return {parent:{A:238,Z:92},products:[{A:132,Z:50,label:'¹³²Sn'},{A:104,Z:42,label:'¹⁰⁴Mo'},{A:1,Z:0,label:'n'},{A:1,Z:0,label:'n'}]};
}
export function wedgeSelection({A,Z,Q,rigidityTm=7.0,xMm=0}){
 const energyBefore=energyFromRigidity(rigidityTm,A,Q),before=ionKinematics(energyBefore,A,Q);
 const lossMeVu=20*(Z/50)**2*(132/A)*(.62/before.beta)**2*clamp(1+.003*xMm,.4,1.6);
 const energyAfter=Math.max(0,energyBefore-lossMeVu),after=ionKinematics(energyAfter,A,Q);
 return {energyBefore,energyAfter,lossMeVu,rigidityBefore:rigidityTm,rigidityAfter:after.rigidityTm,primaryDump:Z===92&&A===238};
}
// Select a representative F1 tune which feeds the 250 MeV/u Sn reference into
// the measured second stage. This is a synthetic tune, not an operating setting.
let firstLow=6.4,firstHigh=7.2;
for(let i=0;i<60;i++){const b=(firstLow+firstHigh)/2;if(wedgeSelection({A:132,Z:50,Q:50,rigidityTm:b}).rigidityAfter<CENTRAL_BRHO.before)firstLow=b;else firstHigh=b;}
export const FIRST_STAGE_BRHO=(firstLow+firstHigh)/2;
