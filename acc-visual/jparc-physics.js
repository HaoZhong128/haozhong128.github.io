// Kinetic energies are in GeV. All model clocks are chapter-local: millions
// of revolutions are compressed independently of the physical RF readouts.
export const TAU=2*Math.PI,DEG=TAU/360,C=299792458,MASS=.93827208816;
export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,Number.isFinite(n)?n:lo));
export const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export const wrap=x=>x-Math.floor(x);
export const lerp=(a,b,f)=>a+(b-a)*clamp(f);
export const subtime=(t,a,b)=>clamp((t-a)/(b-a));
export const STAGES=[["source",16],
 ["rfq",20],
 ["drift-tubes",22],
 ["acs",18],
 ["l3bt",18],
 ["stripping",22],
 ["painting",24],
 ["rcs-ramp",24],
 ["destination",20],
 ["transfer",22],
 ["mr-injection",22],
 ["four-batches",30],
 ["kicker-gap",20],
 ["rf-shaping",22],
 ["mr-ramp",26],
 ["fast-extraction",21],
 ["debunch",24],
 ["resonance",26],
 ["septa",26],
 ["spill",22],
 ["a-line",20],
 ["target",22],
 ["neutral",26],
 ["decay",24],
 ["clusters",24],
 ["vertex",24],
 ["veto",26]].map(([id,duration])=>({id,duration}));
let clock=0;for(const s of STAGES){s.start=clock;clock+=s.duration;}
export const DURATION=clock,chapter=Object.fromEntries(STAGES.map(s=>[s.id,s]));
export function frameAt(time){const t=clamp(time,0,DURATION);const s=STAGES.find(s=>t<s.start+s.duration)||STAGES.at(-1);return {stage:s.id,local:t-s.start};}
export const RCS_C=348.333,MR_C=1567.5;
export function ringState(name,progress){
 const rcs=name==='rcs',f=clamp(progress),harmonic=rcs?2:9,length=rcs?RCS_C:MR_C;
 const momentumOf=k=>Math.sqrt(k*(k+2*MASS));
 // RCS follows a resonant magnet cycle. A smooth illustrative MR ramp
 // uses the duration of the April 2025 slow-extraction example.
 const u=rcs?.5-.5*Math.cos(Math.PI*f):smooth(f);
 const p=lerp(momentumOf(rcs?.4:3),momentumOf(rcs?3:30),u);
 const energy=Math.hypot(p,MASS),kinetic=energy-MASS,beta=p/energy,periodUS=1e6*length/(beta*C);
 return {kinetic,beta,p,periodUS,harmonic,rigidity:p/.299792458,rfMHz:harmonic/periodUS,
  bucketNS:1000*periodUS/harmonic,elapsedMS:f*(rcs?20:650)};
}
export function stripState(progress){
 const f=clamp(progress),u=subtime(f,.5,1);
 return {charge:f<.5?-1:1,electrons:f<.5?[]:[-1,1].map(s=>[u*1.11,-.92*u*u,s*u*.18])};
}
export function paintingState(progress){
 const f=clamp(progress),turns=Math.round(307*f),radius=Math.sqrt(.026+.974*f);
 // A fixed foil, moving closed orbit and a sequence of injected actions.
 const samples=Array.from({length:Math.ceil(turns*.5)},(_,i)=>{
  const a=TAU*wrap(i*.381966+f*2),r=Math.sqrt((i+.5)/154);
  return [r*Math.cos(a),r*Math.sin(a)];
 });
 return {turns,elapsedUS:500*f,bunches:2,area:radius**2,samples,bump:1-smooth(f)};
}
// Each new pulse arrives when its first empty bucket reaches the injection
// straight. The second bunch arrives one RF period later. The integer number
// of turns between transfers is reduced for visibility.
export function fillState(progress,initialPhase=0){
 const f=clamp(progress),batchClock=3.36*f,period=2+2/9,phase=period*batchClock+initialPhase*(1-smooth(batchClock/.21));
 const stored=[],approaching=[];
 for(let bucket=0;bucket<8;bucket++){
  const batch=Math.floor(bucket/2),turn=phase-batch*period-(bucket%2)/9;
  const b={bucket,turn,batch,arrivalMS:batch*40+(bucket%2)*ringState('mr',0).bucketNS*1e-6};
  if(turn>=-1e-10)stored.push(b);
  else if(turn>-.23)approaching.push(b);
 }
 return {phase,gap:8,stored,approaching,latestMS:40*Math.min(3,Math.floor(batchClock+1e-10))};
}
export const rfShape=(phi,strength)=>Math.sin(phi)-.42*clamp(strength)*Math.sin(2*phi);
export function debunchState(progress){
 const f=clamp(progress),a=smooth(f/.4),b=smooth((f-.52)/.48),voltage=1-.63*a-.37*b;
 const u=.42*a+.58*b,n=192,turns=[];
 for(let i=0;i<n;i++){
  const slot=Math.floor(i/24),inner=((i%24+.5)/24-.5);
  const t=(slot+inner*.20)/9;
  // Same order as the circulating train. Slot 8 stays empty at
  // the start of the SX replay, then fills as the distribution spreads.
  turns.push(wrap(-lerp(t,(i+.5)/n-1/9,u)));
 }
 const sum=fn=>turns.reduce((s,t)=>s+fn(9*TAU*t),0)/n;
 return {turns,voltage,bunching:Math.hypot(sum(Math.cos),sum(Math.sin))};
}
export function resonanceState(progress){
 const f=clamp(progress),r=1.69-1.42*smooth(f),stable=[],unstable=[];
 const vertices=[0,1,2].map(i=>[r*Math.cos(i*TAU/3),r*Math.sin(i*TAU/3)]);
 for(let i=0;i<144;i++){
  const a=i*2.39996323,rho=Math.sqrt((i+.5)/144)*.81;
  const x=rho*Math.cos(a),p=rho*Math.sin(a);
  // Normalized third-integer separatrix, one symmetry axis along +x.
  const inside=x>=-r/2&&Math.sqrt(3)*Math.abs(p)<=r-x;
  if(inside)stable.push([x,p]);
  else{
   const arm=Math.round(a/(TAU/3))*TAU/3,step=smooth((rho-r*.47)*1.25);
   unstable.push([lerp(x,1.3*Math.cos(arm),step),lerp(p,1.3*Math.sin(arm),step)]);
  }
 }
 return {stable,unstable,vertices,resonance:67/3,stableArea:3*Math.sqrt(3)*r*r/4};
}
export function spillState(progress){
 const f=clamp(progress),total=8.1e13,cycleSeconds=4.24,efficiency=.9967;
 const released=total*f;
 return {stored:total-released,delivered:released*efficiency,loss:released*(1-efficiency),total,
  efficiency,duty:.83,spillSeconds:2*f,cycleSeconds,averageKW:total*30*1.602176634e-10/cycleSeconds/1000};
}
