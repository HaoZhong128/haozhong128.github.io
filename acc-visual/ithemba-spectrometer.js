// K600's documented two X/U MWDC configuration. The rendered electronics are
// synthetic: constant bulk drift speed and first-order momentum calibration.
// Full LUTs, high-order transfer maps, target-loss corrections are not emulated.
export const DETECTOR=Object.freeze({stations:2,xWires:198,uWires:143,uDegrees:50,wirePitchMm:4,cathodeSpacingMm:16,tdcNs:.1,driftMmPerNs:.048,commonStopNs:400,maxDriftMm:8,stationDepthMm:300,centralSlope:1/Math.tan(32.2*Math.PI/180)});
const DEG=Math.PI/180,MP=938.27208816,MG24=22335.793,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const protonMomentum=T=>Math.sqrt(Math.max(0,T*(T+2*MP)));
export const protonKinetic=p=>Math.hypot(p,MP)-MP;
export function excitationEnergy(incident,scattered,angleDegrees=0,targetMass=MG24){
 const a=protonMomentum(incident),b=protonMomentum(scattered),missingEnergy=incident+targetMass-scattered;
 const m2=missingEnergy**2-(a*a+b*b-2*a*b*Math.cos(angleDegrees*DEG));
 return m2>=0?Math.sqrt(m2)-targetMass:NaN;
}
export function outgoingKinetic(incident,excitation,angleDegrees=0){let lo=0,hi=incident;for(let n=0;n<60;n++){const mid=(lo+hi)/2;if(excitationEnergy(incident,mid,angleDegrees)>excitation)lo=mid;else hi=mid;}return (lo+hi)/2;}
export function driftDistance(tdc){if(!Number.isFinite(tdc))return null;const d=(DETECTOR.commonStopNs-tdc*DETECTOR.tdcNs)*DETECTOR.driftMmPerNs;return d>=0&&d<=DETECTOR.maxDriftMm?d:null;}
function linear(points){
 if(points.length<2)return null;const n=points.length,mx=points.reduce((s,p)=>s+p[0],0)/n,my=points.reduce((s,p)=>s+p[1],0)/n;
 const xx=points.reduce((s,p)=>s+(p[0]-mx)**2,0);if(xx<1e-12)return null;
 const slope=points.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0)/xx,intercept=my-slope*mx,rms=Math.sqrt(points.reduce((s,p)=>s+(p[1]-intercept-slope*p[0])**2,0)/n);return {slope,intercept,rms};
}
export function fitWirePlane(records){
 const byWire=new Map();let conflicts=0;
 for(const r of records){if(!Number.isFinite(r.wireMm))continue;const d=driftDistance(r.tdc);if(d===null||d<.12||d>7.9)continue;
  if(byWire.has(r.wireMm)){if(byWire.get(r.wireMm)?.tdc!==r.tdc){byWire.set(r.wireMm,null);conflicts++;}}else byWire.set(r.wireMm,{...r,distanceMm:d});}
 const hits=[...byWire.values()].filter(Boolean).sort((a,b)=>a.wireMm-b.wireMm),fail={ready:false,count:hits.length,conflicts,hits};if(hits.length<3)return fail;
 // Split the V into its two branches. The known forward-going central ray
 // resolves the overall mirror ambiguity; no simulator side flag is accepted.
 let best=null;
 for(let split=1;split<hits.length;split++){
  const fit=linear(hits.map((h,i)=>[(i<split?-1:1)*h.distanceMm,h.wireMm]));
  if(!fit||fit.slope<=.2||fit.slope>4||fit.intercept<hits[split-1].wireMm||fit.intercept>hits[split].wireMm)continue;
  if(!best||fit.rms<best.rms)best={...fit,split};
 }
 if(!best||best.rms>.15)return fail;
 return {...fail,ready:true,interceptMm:best.intercept,slope:best.slope,rmsMm:best.rms,split:best.split};
}
export function measureTrack(wires){
 const names=['X1','U1','X2','U2'],planes=names.map(name=>({name,...fitWirePlane(wires.filter(h=>h.plane===name))}));
 if(planes.some(p=>!p.ready))return {ready:false,planes};
 const [x1,u1,x2,u2]=planes.map(p=>p.interceptMm),dxDz=(x2-x1)/DETECTOR.stationDepthMm,s=Math.sin(50*DEG),c=Math.cos(50*DEG),offset=DETECTOR.cathodeSpacingMm;
 const yAtU=(x,u)=>((x+(DETECTOR.centralSlope+dxDz)*offset)*s-u)/c,yU1=yAtU(x1,u1),yU2=yAtU(x2,u2),dyDz=(yU2-yU1)/DETECTOR.stationDepthMm;
 return {ready:true,planes,xMm:x1,yMm:yU1-dyDz*offset,dxDz,dyDz,rmsMm:Math.sqrt(planes.reduce((n,p)=>n+p.rmsMm**2,0)/4)};
}
export function coincidence(paddles){const a=paddles.find(p=>p.paddle===1),b=paddles.find(p=>p.paddle===2);return {accepted:!!(a&&b&&a.charge>20&&b.charge>20&&Number.isFinite(a.timeNs)&&Number.isFinite(b.timeNs)&&Math.abs(b.timeNs-a.timeNs)<8),separationNs:a&&b?b.timeNs-a.timeNs:null};}
export function calibrateMomentum(references){const p=references.filter(r=>Number.isFinite(r.xMm)&&Number.isFinite(r.momentumMeVc)).map(r=>[r.xMm,r.momentumMeVc]),fit=linear(p);return fit&&fit.slope>0?{ready:true,...fit,count:p.length}:{ready:false,count:p.length};}
export function reconstructEvent(event,calibration){
 const track=measureTrack(event.wires||[]),trigger=coincidence(event.paddles||[]);if(!track.ready||!trigger.accepted||!calibration?.ready)return {ready:false,track,trigger};
 const momentumMeVc=calibration.intercept+calibration.slope*track.xMm,kineticMeV=protonKinetic(momentumMeVc),excitationMeV=excitationEnergy(200,kineticMeV,0);
 return {ready:Number.isFinite(excitationMeV)&&momentumMeVc>0,track,trigger,momentumMeVc,kineticMeV,excitationMeV,assumedTargetAngleDegrees:0};
}
// This section generates synthetic instrument input only. Reconstruction above
// cannot access its latent position, energy or event families.
// Published high-dispersion magnitude 109 mm per 1% in momentum.
// Our hardware X increases towards the high-momentum exit, opposite to
// the transfer-map sign in Table 3.2. The central setting is illustrative.
export const HIGH_DISPERSION={p0:615.83,mmPerFraction:10900,fieldRatio:1.49};
const {p0,mmPerFraction:dispersionMm}=HIGH_DISPERSION;
function generatePlane(name,intercept,slope){
 const isX=name[0]==='X',count=isX?DETECTOR.xWires:DETECTOR.uWires,origin=-(count-1)*2,records=[];
 for(let i=0;i<count;i++){const wireMm=origin+4*i,d=Math.abs((wireMm-intercept)/slope);if(d<=7.9&&d>=.12)records.push({plane:name,wire:i,wireMm,tdc:Math.round((400-d/.048)*10)});}
 return records;
}
function instrument(energy,index){
 const momentum=protonMomentum(outgoingKinetic(200,energy)),x=(momentum/p0-1)*dispersionMm,y=4*Math.sin(index*1.73),dxDz=.008*Math.cos(index*2.1),dyDz=.006*Math.sin(index*.8),wires=[];
 for(let j=0;j<2;j++){
  const xx=x+dxDz*DETECTOR.stationDepthMm*j,yy=y+dyDz*DETECTOR.stationDepthMm*j,k=DETECTOR.centralSlope+dxDz,u=(xx+k*16)*Math.sin(50*DEG)-(yy+dyDz*16)*Math.cos(50*DEG);
  wires.push(...generatePlane('X'+(j+1),xx,k),...generatePlane('U'+(j+1),u,k*Math.sin(50*DEG)-dyDz*Math.cos(50*DEG)));
 }
 return {id:index,wires,paddles:[{paddle:1,timeNs:64,charge:125+index%13},{paddle:2,timeNs:65.2,charge:240+index%19}]};
}
const illustratedExcitation=i=>[10.8,15.5,19.4][i%3]+.12*Math.sin(i*1.7)+.09*Math.cos(i*2.3);
// Forward model only. Inference uses the signals and measured calibration.
export const K600_REFERENCE_P=protonMomentum(outgoingKinetic(200,illustratedExcitation(7)));
export function syntheticEvent(index=7){return instrument(illustratedExcitation(index),index);}
const selectedEvent=syntheticEvent(7),referenceEnergies=[10,14,18,22];
const selectedInstrumentTrack=measureTrack(selectedEvent.wires);
// The early X1 crossing is already saturated by avalanche.
// Keep a later arrival in both the camera and the live common-stop diagram.
const focusScore=h=>Math.abs(driftDistance(h.tdc)/DETECTOR.driftMmPerNs-143);
export const FOCUS_WIRE=selectedEvent.wires.filter(h=>h.plane==='X1').sort((a,b)=>focusScore(a)-focusScore(b))[0];
// One enlarged gas clock drives motion, near-wire multiplication and records.
// Each measured common-stop count therefore corresponds to its visible arrival.
export function gasElapsedNs(stage,local){return stage==='drift'?100*clamp(local/24):stage==='avalanche'?100+80*clamp(local/20):['records','track','calibration','spectrum'].includes(stage)?180:0;}
export function wireResponse(hit,stage,local){
 const distanceMm=driftDistance(hit.tdc),arrivalNs=distanceMm/DETECTOR.driftMmPerNs,elapsedNs=gasElapsedNs(stage,local),age=elapsedNs-arrivalNs;
 return {arrivalNs,elapsedNs,progress:clamp(elapsedNs/arrivalNs),gain:1+Math.floor(7*clamp(age/12)),recordReady:age>=8};
}
export function paddleResponse(index,local){
 const depthMm=[500,650][index],hitTime=(depthMm-324)/376*22,elapsed=local-hitTime,along=(selectedInstrumentTrack.xMm+selectedInstrumentTrack.dxDz*depthMm)*.003;
 const ends=[-1,1].map(side=>{const distance=Math.abs(side*1.8-along),travel=.8+.6*distance/3.6,age=elapsed-travel;return {side,lightFraction:clamp(elapsed/travel),amplification:clamp(age/.45),pulseReady:age>=.45};});
 return {hit:elapsed>=0,hitTime,ends,recordReady:ends.every(e=>e.pulseReady)};
}
const references=referenceEnergies.map((energy,index)=>{const event=instrument(energy,300+index),track=measureTrack(event.wires);return {event,xMm:track.ready?track.xMm:NaN,momentumMeVc:protonMomentum(outgoingKinetic(200,energy)),knownExcitationMeV:energy};});
const spectrumEvents=Array.from({length:120},(_,i)=>syntheticEvent(i));
export function researchMeasurement(stage,local=0){
 const p=clamp(local/24),complete=['records','track','calibration','spectrum'].includes(stage),wires=complete?selectedEvent.wires:['drift','avalanche'].includes(stage)?selectedEvent.wires.filter(h=>wireResponse(h,stage,local).recordReady):[];
 // The fast proton reaches the paddles before the much slower gas-electron
 // avalanche. The tour returns to the MWDC only after showing that trigger.
 const triggered=complete||stage==='drift'||stage==='avalanche';
 const event={id:selectedEvent.id,wires,paddles:triggered?selectedEvent.paddles:stage==='scintillation'?selectedEvent.paddles.filter((_,i)=>paddleResponse(i,local).recordReady):[]};
 const count=stage==='spectrum'?4:stage==='calibration'?Math.min(4,Math.floor(p*5)):0,available=references.slice(0,count),calibration=calibrateMomentum(available),reconstruction=reconstructEvent(event,calibration);
 const events=stage==='spectrum'?spectrumEvents.slice(0,Math.floor(p*120)):[],histogram=Array.from({length:80},(_,i)=>({low:8+i*.2,high:8+(i+1)*.2,count:0}));let accepted=0;
 for(const e of events){const r=reconstructEvent(e,calibration);if(!r.ready||r.excitationMeV<8||r.excitationMeV>=24)continue;histogram[Math.floor((r.excitationMeV-8)/.2)].count++;accepted++;}
 return {event,track:measureTrack(event.wires),trigger:coincidence(event.paddles),references:available,calibration,reconstruction,events,histogram,accepted};
}
