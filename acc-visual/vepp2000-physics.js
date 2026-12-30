// SI / GeV numerical model. Demonstration timing is separate from the real RF clock.
export const TAU=2*Math.PI,DEG=Math.PI/180,C=299792458,ELECTRON_MASS=.00051099895,PION_MASS=.13957039;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
export const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
export const wrap=x=>((x%1)+1)%1;
export const MACHINE={
 sourceMeV:430,driverMeV:280,dampingCircumference:27.4,dampingRFHz:10.94e6,
 bepCircumference:22.35,bepRadius:1.28,bepHarmonic:13,
 circumference:24.388,bendRadius:1.4,harmonic:14,beamGeV:.500,
 detectorT:1.3,finalFocusMaxT:13,
 reference:'IPAC25 Fig.1 charge-direction drawing; not a live November 2026 polarity snapshot'
};
export const momentum=(energy,mass=ELECTRON_MASS)=>Math.sqrt(Math.max(0,energy*energy-mass*mass));
export const beta=(energy,mass=ELECTRON_MASS)=>energy>0?momentum(energy,mass)/energy:0;
export function sourceState(species,progress){
 const positron=species==='positron',f=clamp(progress);
 return {species,charge:positron?1:-1,targetInserted:positron,driverMeV:280,
  outputMeV:430*f,rfPhaseSign:positron?1:-1,transportPolarity:positron?1:-1};
}
export function bepRamp(progress){
 const f=smooth(progress),energyGeV=.430+.070*f,p=momentum(energyGeV);
 const revolutionHz=beta(energyGeV)*C/MACHINE.bepCircumference;
 return {energyGeV,pGeV:p,rigidityTm:p/.299792458,dipoleT:p/(.299792458*MACHINE.bepRadius),
  revolutionHz,rfHz:revolutionHz*MACHINE.bepHarmonic,progress:clamp(progress)};
}
export function colliderTiming(energy=MACHINE.beamGeV){
 const revolutionHz=beta(energy)*C/MACHINE.circumference,turnNS=1e9/revolutionHz;
 return {revolutionHz,turnNS,ipSeparationNS:turnNS/2,rfHz:revolutionHz*MACHINE.harmonic};
}
// Coordinate increases clockwise in the labeled IPAC25 plan. Two bunches
// start at CMD-3, meet at SND half a turn later, then return to CMD-3 together.
export function storedBeams(turns,origin=0){return [{species:'electron',charge:-1,turn:wrap(origin+turns)},{species:'positron',charge:1,turn:wrap(origin-turns)}];}
export function roundBeam(z,{betaStar=.085,emittance=1.4e-7}={}){
 const betaM=betaStar+z*z/betaStar,sigma=Math.sqrt(emittance*betaM);
 return {betaM,sigmaX:sigma,sigmaY:sigma,divergence:Math.sqrt(emittance)*z/(betaStar*Math.sqrt(betaM)),referenceEnergyGeV:1};
}
export function dampingState(progress){
 const f=clamp(progress),a=Math.exp(-2.2*f),sigmaX=.32*a,sigmaDelta=.24*a;
 return {meanMeV:430,sigmaX,sigmaDelta,particles:Array.from({length:40},(_,i)=>({
  x:sigmaX*Math.cos(i*2.4),px:sigmaX*Math.sin(i*2.4),delta:sigmaDelta*Math.sin(i*1.7),phase:wrap(i*.618)
 }))};
}
export function pionEvent(beamGeV=MACHINE.beamGeV){
 const p=momentum(beamGeV,PION_MASS),theta=75*DEG,phi=35*DEG;
 const v=[p*Math.sin(theta)*Math.cos(phi),p*Math.sin(theta)*Math.sin(phi),p*Math.cos(theta)];
 return {energyCM:2*beamGeV,vertex:[0,0,0],synthetic:true,tracks:[1,-1].map((charge,i)=>({
  id:i,charge,massGeV:PION_MASS,energyGeV:beamGeV,pGeV:p,momentum:v.map(x=>x*charge),
  fieldT:MACHINE.detectorT,vertex:[0,0,0]
 }))};
}
export function trackRadius(track){return Math.hypot(...track.momentum.slice(0,2))/(.299792458*Math.abs(track.charge*track.fieldT));}
// s is transverse arc length in metres, x/y transverse, z along the beam.
export function trackPoint(track,s){
 const [px,py,pz]=track.momentum,pt=Math.hypot(px,py),phi=Math.atan2(py,px),sign=-Math.sign(track.charge*track.fieldT);
 const r=trackRadius(track),a=sign*Math.max(0,s)/r;
 const x=r/sign*(Math.sin(phi+a)-Math.sin(phi)),y=r/sign*(-Math.cos(phi+a)+Math.cos(phi));
 return [x,y,Math.max(0,s)*pz/pt].map((x,i)=>x+track.vertex[i]);
}
export function trackTangent(track,s){
 const [px,py,pz]=track.momentum,pt=Math.hypot(px,py),phi=Math.atan2(py,px)-Math.sign(track.charge*track.fieldT)*s/trackRadius(track);
 return [Math.cos(phi),Math.sin(phi),pz/pt];
}
export function invariantMass(tracks){
 const e=tracks.reduce((n,t)=>n+t.energyGeV,0),p=[0,1,2].map(k=>tracks.reduce((n,t)=>n+t.momentum[k],0));
 return Math.sqrt(Math.max(0,e*e-p.reduce((n,x)=>n+x*x,0)));
}
export const STAGES=[
 ['gun',16],['driver',20],['conversion',24],['capture',22],['dr-injection',22],['damping',22],
 ['transfer',22],['bep-injection',24],['bep-ramp',22],['bep-extraction',22],['positron-injection',22],
 ['electron-bypass',22],['electron-chain',26],['electron-injection',22],['storage',22],['round-beams',24],
 ['encounters',22],['annihilation',24],['drift',24],['transverse-fit',24],['longitudinal',24],
 ['calorimeter',26],['event',26],['snd',26]
].map(([id,duration])=>({id,duration}));
let clock=0;export const STARTS={};for(const s of STAGES){s.start=clock;STARTS[s.id]=clock;clock+=s.duration;}export const DURATION=clock;
export function veppFrame(time){const t=clamp(time,0,DURATION),s=STAGES.find(s=>t<s.start+s.duration)||STAGES.at(-1);return {stage:s.id,local:t-s.start};}

