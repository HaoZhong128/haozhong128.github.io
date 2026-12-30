// Deterministic illustrative dynamics. SI relations are retained where displayed.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const CSNS_STAGES=['source','chopper','rfq','dtl','foil','painting','rcs','extraction','target','moderator','tof','diffraction'];
export const CSNS_LENGTHS=[14,14,18,20,16,20,24,18,18,22,20,24];
export const CSNS_STARTS=CSNS_LENGTHS.map((_,i)=>CSNS_LENGTHS.slice(0,i).reduce((a,b)=>a+b,0));
export const CSNS_DURATION=CSNS_LENGTHS.reduce((a,b)=>a+b,0);
export function csnsFrame(t){t=clamp(t,0,CSNS_DURATION);let index=CSNS_STAGES.length-1;for(let i=0;i<index;i++)if(t<CSNS_STARTS[i+1]){index=i;break;}return {stage:CSNS_STAGES[index],local:t-CSNS_STARTS[index],index};}
export function chopperState(t){const phase=((t%1)+1)%1,q=phase%.5,transmitted=q>=.08-1e-10&&q<.38-1e-10;return {phase,transmitted,deflection:transmitted?0:1};}
export function stripIon(distance){return distance<0?{species:'H−',charge:-1,boundElectrons:2,freeElectrons:0}:{species:'p',charge:1,boundElectrons:0,freeElectrons:2};}
export const PROTON_MASS_MEV=938.27208816;
export function rcsState(f){f=clamp(f);const p0=Math.sqrt(80*(80+2*PROTON_MASS_MEV)),p1=Math.sqrt(1600*(1600+2*PROTON_MASS_MEV)),momentum=mix(p0,p1,.5-.5*Math.cos(Math.PI*f)),total=Math.hypot(momentum,PROTON_MASS_MEV),beta=momentum/total;return {kineticMeV:total-PROTON_MASS_MEV,momentumMeVC:momentum,beta,frequencyMHz:2*beta*299792458/227.92/1e6,fieldRatio:momentum/p0,bunches:2};}
const speedIntegral=[0];for(let i=1;i<=400;i++)speedIntegral.push(speedIntegral[i-1]+(rcsState((i-1)/400).beta+rcsState(i/400).beta)/800);
export function rampProgress(f){const x=clamp(f)*400,i=Math.min(399,Math.floor(x));return mix(speedIntegral[i],speedIntegral[i+1],x-i)/speedIntegral[400];}
export function linacEnergy(x){if(x<.25)return mix(.055,3,clamp(x/.25));return mix(3,80,clamp((x-.25)/.75));}
let rfqCache;
export function rfqPhaseState(f){
 if(!rfqCache){const n=72,h=.02,steps=800;let phase=Array.from({length:n},(_,i)=>(i/(n-1)-.5)*2.2),momentum=Array.from({length:n},(_,i)=>.06*Math.sin(i*2.4));rfqCache=[{phase:[...phase],momentum:[...momentum]}];
  // Scaled longitudinal phase focusing; kick-drift-kick is symplectic.
  for(let step=0;step<steps;step++){const k0=.06+1.2*(step/steps)**2,k1=.06+1.2*((step+1)/steps)**2;for(let i=0;i<n;i++){momentum[i]-=h/2*k0*Math.sin(phase[i]);phase[i]+=h*momentum[i];momentum[i]-=h/2*k1*Math.sin(phase[i]);}if((step+1)%8===0)rfqCache.push({phase:[...phase],momentum:[...momentum]});}
 }const x=clamp(f)*100,i=Math.min(99,Math.floor(x)),q=x-i;return {phase:rfqCache[i].phase.map((v,j)=>mix(v,rfqCache[i+1].phase[j],q)),momentum:rfqCache[i].momentum.map((v,j)=>mix(v,rfqCache[i+1].momentum[j],q))};
}
export function moderateCollision(velocity,scatteringDirection){const speed=Math.hypot(...velocity),n=Math.hypot(...scatteringDirection),neutron=velocity.map((v,i)=>(v+speed*scatteringDirection[i]/n)/2),recoil=velocity.map((v,i)=>v-neutron[i]);return {neutron,recoil};}
let moderationCache;
export function moderationHistory(){if(moderationCache)return moderationCache;let velocity=[Math.sqrt(1e6),0,0],position=[0,0,0],history=[{position:[...position],energyEV:1e6,velocity:[...velocity],recoil:[0,0,0]}];
 for(let i=0;i<44&&velocity.reduce((s,v)=>s+v*v,0)>.003;i++){
  const speed=Math.hypot(...velocity),axis=velocity.map(v=>v/speed),helper=Math.abs(axis[1])<.8?[0,1,0]:[0,0,1],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],a0=cross(axis,helper),an=Math.hypot(...a0),a=a0.map(v=>v/an),b=cross(axis,a),ct=-.15+.48*Math.sin(i*2.399),st=Math.sqrt(1-ct*ct),phi=i*2.399,n=axis.map((v,k)=>ct*v+st*(Math.cos(phi)*a[k]+Math.sin(phi)*b[k]));
  const c=moderateCollision(velocity,n);position=position.map((v,k)=>v+axis[k]*.24);velocity=c.neutron;history.push({position:[...position],velocity:[...velocity],recoil:c.recoil,energyEV:velocity.reduce((s,v)=>s+v*v,0)});
 }moderationCache=history;return history;
}
export const GPPD={primaryM:30,secondaryM:1.5,secondaryIllustrative:true,bankLengths:[2,2,1.4],angles:[30,90,150],dSpacings:[1.5,2,2.6],lambdaMin:.7,lambdaMax:4.7};
// The scalar L2 is retained for older, explicitly uncalibrated calculations.
// A timed event always uses its detector bank, never that generic fallback.
export const bankPathM=angle=>GPPD.bankLengths[angle<60?0:angle<120?1:2];
export const CHOPPERS=[7.5,10.3,11.6,14.1];
export function windowAngle(timeMS,distance,disk=0){
 const lo=tofMicroseconds(GPPD.lambdaMin,distance)/1000,hi=tofMicroseconds(GPPD.lambdaMax,distance)/1000;
 const excursion=timeMS<lo?.32+(lo-timeMS)*.17:timeMS>hi?-.32-(timeMS-hi)*.17:.32-.64*(timeMS-lo)/(hi-lo);
 return Math.max(-2.5,Math.min(2.5,excursion))*(disk?-1:1);
}
export function paintingState(t){
 // Follow the stripped seed for the first 0.025 turn, then add packets
 // on alternate half-turns. Last interval closes the bump with no new ions.
 const f=clamp(t/20),turn=mix(.025,5,f),n=Math.min(9,Math.floor(2*turn+1e-10));
 const loads=[1+Math.floor(n/2),Math.ceil(n/2)];
 return {f,turn,loads,n,active:n<9,progress:clamp(2*turn-n),amplitude:1-f};
}
export const targetDelayNS=1000/rcsState(1).frequencyMHz;
const H=6.62607015e-34,MN=1.67492749804e-27;
export function tofMicroseconds(lambdaA,pathM){return MN/H*pathM*lambdaA*1e-4;}
export function wavelengthFromTOF(timeUS,pathM){return timeUS/(MN/H*pathM*1e-4);}
export function spacingFromTOF(timeUS,twoThetaDeg,secondaryM=GPPD.secondaryM){return wavelengthFromTOF(timeUS,GPPD.primaryM+secondaryM)/(2*Math.sin(twoThetaDeg*Math.PI/360));}
export function neutronEnergyMilliEV(lambdaA){return 81.8042/(lambdaA*lambdaA);}
export const GPPD_EVENTS=GPPD.angles.flatMap((bank,bankIndex)=>GPPD.dSpacings.flatMap((d,di)=>Array.from({length:9},(_,i)=>{
 const twoTheta=bank+(i-4)*.22,lambda=2*d*Math.sin(twoTheta*Math.PI/360),arrivalMS=tofMicroseconds(lambda,GPPD.primaryM+bankPathM(bank))/1000,sampleMS=tofMicroseconds(lambda,GPPD.primaryM)/1000;return {bank,bankIndex,d,lambda,twoTheta,azimuth:(i-4)*.018,arrivalMS,sampleMS,id:`${bank}-${di}-${i}`};
}).filter(e=>e.lambda>=GPPD.lambdaMin&&e.lambda<=GPPD.lambdaMax))).sort((a,b)=>a.arrivalMS-b.arrivalMS);
export function diffractionState(timeMS){const records=GPPD_EVENTS.filter(e=>e.arrivalMS<=timeMS).map(e=>({...e,inferredD:spacingFromTOF(e.arrivalMS*1000,e.twoTheta,bankPathM(e.bank))})),flying=GPPD_EVENTS.filter(e=>timeMS>=0&&timeMS<e.arrivalMS).map(e=>({...e,phase:timeMS<e.sampleMS?'incident':'scattered',fraction:timeMS<e.sampleMS?timeMS/e.sampleMS:(timeMS-e.sampleMS)/(e.arrivalMS-e.sampleMS)}));return {timeMS,records,flying};}
