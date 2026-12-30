// Representative synchronous tune and synthetic SANS events; no machine-control data.
export const TAU=Math.PI*2, DEG=Math.PI/180;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const HIPA_STAGES=['source','cw','buncher','axial','injector','transfer','ring-injection','ring','flattop','extraction','targets','muons','switching','sinq','moderation','guide','selector','collimation','scattering','detection','readout','records'];
export const HIPA_LENGTHS=[14,16,18,16,32,20,18,34,20,24,22,18,18,20,20,18,24,16,22,22,20,24];
export const HIPA_STARTS=HIPA_LENGTHS.map((_,i)=>HIPA_LENGTHS.slice(0,i).reduce((a,b)=>a+b,0));
export const HIPA_DURATION=HIPA_LENGTHS.reduce((a,b)=>a+b,0);
export function hipaFrame(time){time=clamp(time,0,HIPA_DURATION);let i=HIPA_STAGES.length-1;while(i>0&&time<HIPA_STARTS[i])i--;return {stage:HIPA_STAGES[i],index:i,local:time-HIPA_STARTS[i],time};}
export const RF_MHZ=50.6328, PROTON_MEV=938.27208816;
// Display azimuth follows the sector-labelled plan: EIC in the SM4/5 valley,
// EEC in the opposite SM8/1 valley. It is not the paper's machine-coordinate110°.
export const MACHINES={injector:{h:10,turns:59+245/360,startDeg:0,ein:.87,eout:72,sectors:4},ring:{h:6,turns:185.5,startDeg:170,ein:72,eout:590,sectors:8}};
export const betaFromMeV=e=>Math.sqrt(1-1/(1+e/PROTON_MEV)**2);
export function orbitAtEnergy(machine,e){const m=MACHINES[machine],gamma=1+e/PROTON_MEV,beta=betaFromMeV(e),omega=TAU*RF_MHZ*1e6/m.h;return {gamma,beta,radiusM:beta*299792458/omega,fieldT:gamma*omega*1.67262192595e-27/1.602176634e-19,periodNs:1000*m.h/RF_MHZ};}
export const CYCLOTRON_GAPS={
 injector:[{cavity:'R1',angleDeg:36},{cavity:'R1',angleDeg:54},{cavity:'R2',angleDeg:135,innerM:.55},{cavity:'R3',angleDeg:216},{cavity:'R3',angleDeg:234},{cavity:'R4',angleDeg:315,innerM:.55}],
 ring:[... [35,125,215,305].map((angleDeg,i)=>({cavity:'C'+(i+1),angleDeg})),{cavity:'C5',angleDeg:260,harmonic:3,weight:-4/9}]
};
const schedules={};
for(const [name,m]of Object.entries(MACHINES)){
 const gaps=CYCLOTRON_GAPS[name],events=[];let estimate=m.ein;
 for(let n=0;n<Math.ceil(m.turns);n++)for(const g of gaps.map(g=>({...g,offset:((g.angleDeg-m.startDeg+360)%360)/360})).sort((a,b)=>a.offset-b.offset)){
  const at=n+g.offset;if(at<=0||at>=m.turns)continue;
  if(g.innerM&&orbitAtEnergy(name,estimate).radiusM<g.innerM)continue;
  events.push({...g,at,weight:g.weight??1});estimate+=(m.eout-m.ein)/(m.turns*gaps.length);
 }
 const gain=(m.eout-m.ein)/events.reduce((s,e)=>s+e.weight,0);schedules[name]={events,gain};
}
export function cyclotronState(machine,turns){const m=MACHINES[machine];if(!m)throw new RangeError('Unknown cyclotron');turns=clamp(turns,0,m.turns);const schedule=schedules[machine],half=.004;let passed=0,active=null;
 for(const e of schedule.events){if(turns>=e.at+half)passed+=e.weight;else if(turns>e.at-half){passed+=e.weight*smooth((turns-e.at+half)/(2*half));active=e;break;}else break;}
 const energyMeV=m.ein+passed*schedule.gain,orbit=orbitAtEnergy(machine,energyMeV),gaps=CYCLOTRON_GAPS[machine].map(g=>{const offset=((g.angleDeg-m.startDeg+360)%360)/360,phase=TAU*m.h*(g.harmonic||1)*(turns-offset),enabled=!g.innerM||orbit.radiusM>=g.innerM;return {...g,frequencyMHz:RF_MHZ*(g.harmonic||1),phase,enabled,crossing:!!active&&active.cavity===g.cavity&&active.angleDeg===g.angleDeg,acceleratingField:enabled?Math.cos(phase)*(g.weight??1):0};});
 return {machine,turns,turnNumber:Math.min(Math.ceil(m.turns),Math.floor(turns)+1),angle:(m.startDeg+turns*360)*DEG,energyMeV,...orbit,gaps,gainPerGapMeV:schedule.gain,activeGap:active};
}
export function flatTopVoltage(phase,enabled=true){return Math.cos(phase)-(enabled?Math.cos(3*phase)/9:0);}
export function frontEndState(stage,local){if(stage==='source'){const ionized=local>=4,extracted=local>=8;return {ionized,extracted,energyKeV:60*smooth((local-8)/6),progress:clamp(local/14)};}return {ionized:true,extracted:true,energyKeV:60+810*clamp(local/16),progress:clamp(local/16)};}
export function surfaceMuon(){const pion=139.57039,muon=105.6583755,p=(pion*pion-muon*muon)/(2*pion);return {muonEnergyMeV:pion-p,muonKineticMeV:pion-p-muon,muonMomentumMeV:p,neutrinoEnergyMeV:p};}
// Positive phase denotes the head of the selected interval. A thin-gap,
// zero-current illustration, not a measurement of the operating voltage.
// Separate the two gaps in space and use the *arriving* phase for CW3B.
export const BUNCH_GAPS=[.23,.5];
export function bunchingState(local){
 const u=clamp(local/18),[a,b]=BUNCH_GAPS;
 const advance=(K,L)=>2*Math.PI*RF_MHZ*1e6*L/299792458*(1/betaFromMeV(.87)-1/betaFromMeV(K*.001));
 const gap=(u,x)=>smooth((u-x+.016)/.032);
 return Array.from({length:35},(_,i)=>{
  const initial=(i-17)/17,here=u+initial*.059;
  const first=-8.5*Math.sin(initial),before=870+first;
  const atSecond=initial+advance(before,1.2);
  const third=1.2*Math.sin(3*atSecond);
  const v=u+atSecond*.059,energyKeV=870+gap(here,a)*first+gap(v,b)*third;
  const phase=initial+advance(before,1.2*clamp((here-a)/(b-a)))+
    advance(before+third,3*clamp((v-b)/(1-b)));
  const x=u+phase*.059;
  return {i,initial,phase,energyKeV,x,first,third,atSecond,progress:u};
 });
}
// Freeze the cavity azimuth and follow successively later slices of the
// same bunch. A 3f field sees three times each slice's arrival phase.
export function flatTopPass(t){
 const degrees=70*clamp(t/20)-35,phase=degrees*DEG;
 const turns=40.25+degrees/(360*MACHINES.ring.h);
 return {degrees,phase,turns,plain:flatTopVoltage(phase,false),corrected:flatTopVoltage(phase)/(8/9)};
}
// One capture, then one drift. These two chapters share the boundary state.
export function captureClock(stage,t){
 return stage==='detection'?3+1.9*clamp((t-4)/18):4.9+15.1*clamp((t-1.2)/18.8);
}
// Three straight rays through the same helical opening: the vane rotates, the neutron does not.
export const SELECTOR={twist:TAU/3,blades:18,halfOpening:TAU/3*.05,lengthM:.25,wavelengthNm:.6};
export const neutronSpeed=lambdaNm=>395.604/Math.max(.001,lambdaNm);
export function selectorState(local,ratio=1){const clock=(local-3)/10,delta=Math.abs(ratio-1),stopClock=delta<1e-12?Infinity:SELECTOR.halfOpening/(SELECTOR.twist*delta),stop=ratio*stopClock,accepted=stop>=1,raw=clock*ratio,positionFraction=accepted?Math.min(1.4,raw):Math.min(stop,raw),blocked=!accepted&&clock>=stopClock;return {ratio,accepted,transmitted:accepted&&raw>=1,blocked,stoppedAt:accepted?null:stop,positionFraction,rotation:-SELECTOR.twist*clock,phaseMismatch:SELECTOR.twist*clock*(ratio-1),speed:neutronSpeed(.6)*ratio};}
export const SANS={lambdaNm:.6,distanceM:8,pixels:128,pitchM:.0075,beamstopM:.03,radiusNm:20};
export const qFromPixel=(xM,yM,distanceM=SANS.distanceM,lambdaNm=SANS.lambdaNm)=>4*Math.PI/Math.max(.001,lambdaNm)*Math.sin(Math.atan2(Math.hypot(xM,yM),distanceM)/2);
export function sphereIntensity(q,radiusNm=SANS.radiusNm){const x=q*radiusNm;if(Math.abs(x)<1e-5)return 1;return (3*(Math.sin(x)-x*Math.cos(x))/(x*x*x))**2;}
const random=i=>{let x=(i+1)*2654435761>>>0;x^=x>>>16;x=Math.imul(x,2246822507);x^=x>>>13;x=Math.imul(x,3266489909);return ((x^(x>>>16))>>>0)/4294967296;};
const pixelPositions=[],cdf=[];let weightSum=0;
for(let iy=0;iy<128;iy++)for(let ix=0;ix<128;ix++){const xM=(ix-63.5)*SANS.pitchM,yM=(iy-63.5)*SANS.pitchM,q=qFromPixel(xM,yM),open=Math.hypot(xM,yM)>SANS.beamstopM;const weight=open?sphereIntensity(q)+.002:0;weightSum+=weight;pixelPositions.push({ix,iy,xM,yM,q,weight});cdf.push(weightSum);}
export function sansEvent(index){for(let attempt=0;;attempt++){const seed=index+attempt*104729,desired=random(seed*13+7)*weightSum;let lo=0,hi=cdf.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(cdf[mid]<desired)lo=mid+1;else hi=mid;}const p=pixelPositions[lo],xM=p.xM+(random(seed*13+8)-.5)*.006,yM=p.yM+(random(seed*13+9)-.5)*.006;
 // Test the actual ray on the upstream absorbing disk, after subpixel jitter.
 if(Math.hypot(xM,yM)*(SANS.distanceM-.125)/SANS.distanceM<=SANS.beamstopM)continue;
 return {index,xM,yM,q:qFromPixel(xM,yM),lambdaNm:SANS.lambdaNm,distanceM:SANS.distanceM,azimuth:Math.atan2(yM,xM)};}}
export function wireCharges(coordinateM){const channel=coordinateM/SANS.pitchM+63.5,center=Math.round(channel),signals=[];for(let i=Math.max(0,center-2);i<=Math.min(127,center+2);i++)signals.push({channel:i,adc:Math.round(3500*Math.exp(-.5*((i-channel)/.6)**2))});return signals;}
export function reconstructChannels(xSignals,ySignals){const centroid=signals=>signals.reduce((s,a)=>s+a.channel*a.adc,0)/Math.max(1,signals.reduce((s,a)=>s+a.adc,0)),pixelX=clamp(Math.round(centroid(xSignals)),0,127),pixelY=clamp(Math.round(centroid(ySignals)),0,127),xM=(pixelX-63.5)*SANS.pitchM,yM=(pixelY-63.5)*SANS.pitchM;return {pixelX,pixelY,xM,yM,q:qFromPixel(xM,yM)};}
export function detectorReadout(local,event=sansEvent(17)){const captured=local>=3,drift=clamp((local-5)/3),avalanche=smooth((local-8)/2),xSignals=local>=11?wireCharges(event.xM):[],ySignals=local>=11?wireCharges(event.yM):[],record=local>=16?{...reconstructChannels(xSignals,ySignals),index:event.index}:null;
 const samples=Array.from({length:Math.floor(clamp((local-10)/5)*25)},(_,i)=>{const ns=i*20,x=(ns-60)/85;return {ns,adc:Math.max(0,Math.round(x>0?3700*x*x*Math.exp(2-2*x):0))};});
 return {captured,drift,avalanche,xSignals,ySignals,record,samples,captureEnergyKeV:764,protonEnergyKeV:573,tritonEnergyKeV:191};
}
const binsTemplate=Array.from({length:48},(_,i)=>({q:(i+.5)/60,lo:i/60,hi:(i+1)/60,area:0}));
for(const p of pixelPositions)if(p.weight>0){const i=Math.floor(p.q*60);if(i<48)binsTemplate[i].area++;}
export function fitSphereRadius(bins){let best={radiusNm:0,score:-Infinity};for(let r=12;r<=28;r+=.25){const predicted=bins.map(b=>b.area*(sphereIntensity(b.q,r)+.002)),norm=predicted.reduce((a,b)=>a+b,0);let score=0;bins.forEach((b,i)=>{if(b.count)score+=b.count*Math.log(Math.max(1e-15,predicted[i]/norm));});if(score>best.score)best={radiusNm:r,score};}return best.radiusNm;}
let recordCache=null;
export function sansRecords(local){const n=Math.floor(clamp((local-2)/22)*3600);if(recordCache?.n===n)return recordCache;const events=Array.from({length:n},(_,i)=>detectorReadout(18,sansEvent(i)).record),bins=binsTemplate.map(b=>({...b,count:0,intensity:0}));for(const e of events){const i=Math.floor(e.q*60);if(i>=0&&i<48)bins[i].count++;}for(const b of bins)b.intensity=b.area&&n?b.count*weightSum/(n*b.area):0;return recordCache={n,events,bins,fitRadiusNm:n>=500?fitSphereRadius(bins):null,axes:{qMin:0,qMax:.8,intensityMin:0,intensityMax:1.6}};}
