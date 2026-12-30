import * as L from './cryring-layout.js';
import {TAU,clamp,smooth,ringRamp,displayedTurns,coastSpeed,coolerState,cooledCloud,detuningState,throughDrift,gunEnergy,expandedBeam} from './cryring-physics.js';
const frac=x=>x-Math.floor(x),plus=(p,x,y,z)=>L.add(p,[x,y,z]);
const source=L.SOURCE.position;
export function stripping(s){
 const f=s.progress,q=Math.min(6,Math.floor(6.54*f)),phase=6.54*f-q;
 s.focus=source;s.charge=q;s.markerRadius=.075;s.electronRadius=.036;
 s.particles.ions.push(source);
 const at=(j,t)=>{
  const r=j<2?.147:.286,angle=TAU*(j<2?j/2:j/7)+t*.7;
  return plus(source,r*Math.sin(angle),r*Math.cos(angle),.08*Math.cos(angle*2));
 };
 for(let j=0;j<9-q;j++)s.particles.electrons.push(at(j,s.local));
 if(q>0&&phase<.47){
  const p=at(9-q,q*18/6.54),r=phase/.47;
  s.particles.electrons.push(L.add(p,L.mul(L.norm(L.sub(p,source)),.63*r)));
 }
 if(q<6){
  const p=at(8-q,(q+1)*18/6.54);
  s.particles.electrons.push(plus(p,.76*(1-phase),-.34*(1-phase),0));
 }
 // Microwave-heated plasma electrons and the active collision are
 // distinguished by radius. The atomic positions encode occupations.
 for(let j=0;j<11;j++){
  const t=s.local*3+j*2.4;
  s.particles.electrons.push(plus(source,.64*Math.cos(t),.51*Math.sin(t),.35*Math.cos(t*1.2)));
 }
 const wave=Array.from({length:23},(_,k)=>frac(k/23+f*6));
 s.particles.photons=wave.map(u=>plus(source,0,1.49-u*1.4,.10*Math.sin(u*TAU*4)));
}
const analyzerStart=L.INJECTOR.parts[0].length+L.INJECTOR.parts[1].length;
export function selection(s,distance){
 const f=(distance-analyzerStart)/L.SPECTROMETER[1].length;
 s.selection=clamp(f);
 if(f<0||f>1.06)return;
 for(const p of [L.SPECTROMETER[0],L.SPECTROMETER[2]]){
  for(let j=0;j<11;j++){
   const u=f-j*.006;
   if(u>=0&&u<=1)s.particles.neutral.push(L.add(p.point(u),[0,.022*Math.sin(2.4*j),0]));
  }
  if(f>=1)s.particles.photons.push(p.stop);
 }
}
export function inRFQ(s,f){
 const p=L.RFQ.point(f),d=L.RFQ.tangent(0),n=[-d[2],0,d[0]];
 s.focus=p;s.rfOn=true;s.markerRadius=.025;
 // Positive phase denotes a later particle, behind the centre.
 s.particles.ions=s.rfq.particles.map((q,i)=>{
  const w=.053-.036*smooth(f),k=2.4*i;
  return L.add(L.add(L.add(p,L.mul(d,-q.phase*.298)),L.mul(n,w*Math.cos(k))),[0,w*Math.sin(k),0]);
 });
}
// One continuous population through capture, ramp and debunching.
const samples=Array.from({length:64},(_,i)=>{
 const birth=i/16,age=4-birth,phase=frac(age+.25),bucket=phase<.5?0:.5;
 return {birth,age,bucket,delta:phase-bucket-.25};
});
function injected(t,birth){
 const age=t-birth,turn=L.INJECTION_TURN+age,d=L.orbitTangent(turn),normal=[-d[2],0,d[0]];
 const paint=.42*birth/4*Math.cos(TAU*.28*age);
 return L.add(L.injectionOrbit(turn,.42*(1-t/4)),L.mul(normal,paint));
}
export function inject(s,u){
 const turns=4*clamp(u);s.injectedTurns=turns;s.bump=.42*(1-u);s.markerRadius=.098;
 for(const {birth}of samples)if(birth<=turns)s.particles.ions.push(injected(turns,birth));
}
export function ringMotion(s){
 const {stage,progress:f,local:t}=s,capture=stage==='capture',coast=stage==='coast';
 const turns=capture?.18*t:.18*18+displayedTurns(coast?1:f)+(coast?t*coastSpeed:0);
 const center=L.INJECTION_TURN+turns;
 s.focus=[0,0,0];s.rfOn=!coast;s.markerRadius=.105;
 s.phaseWidth=capture?1-.96*smooth(f):coast?.04+.96*smooth(f/.75):.04;
 s.bucketCenters=[center,center+.5];
 s.phase=TAU*2*(center-(L.INJECTION_TURN+4/12));
 if(stage==='ramp')s.acceleration=ringRamp(f);
 for(const {birth,bucket,delta}of samples){
  const phase=(delta+(Math.floor(birth)-1.5)/64*(capture?smooth(f):1))*s.phaseWidth;
  const turn=center+bucket+phase,d=L.orbitTangent(turn),normal=[-d[2],0,d[0]];
  const damp=capture?1-smooth(f):0,amp=.42*birth/4*Math.cos(TAU*.28*(4-birth+turns));
  s.particles.ions.push(L.add(L.orbitPoint(turn),L.mul(normal,amp*damp)));
 }
}
// The accelerated electrons spread along the guide field. Rotate the
// beam profile in the local transverse plane, including both toroids.
const ePath=L.ELECTRON,half=ePath.length/2;
function ePoint(x,j){
 const u=clamp(x/ePath.length),p=ePath.point(u),[a,b]=ePath.tangent(u);
 const w=.00265*expandedBeam(x/2).diameterMM*Math.sqrt(frac((j+.5)*.618)),h=2.4*j;
 return plus(p,-b*w*Math.cos(h),a*w*Math.cos(h),w*Math.sin(h));
}
export function coolMotion(s){
 const {stage,progress:f,local:t}=s,gun=stage==='gun',expand=stage==='expansion',detune=stage==='detune';
 const length=gun?1.06*smooth(f):expand?1.06+(ePath.length-1.06)*smooth(f):ePath.length;
 const clock=t+({gun:0,expansion:18,merge:36,cooling:56,detune:80})[stage];
 const probe=gun?length/1.06:1,scale=expand?f:gun?0:1;
 s.cooler=coolerState(scale);s.markerRadius=.045;s.electronRadius=.017;
 if(gun){s.gunEnergy=gunEnergy(probe);s.focus=L.COOLER.gunLine.point(length/2);}
 else if(expand)s.focus=L.COOLER.gunLine.point(.53+.47*f);
 else s.focus=L.COOLER.center;
 for(let j=0;j<217;j++){
  let x=frac(j/217+.6*clock/ePath.length)*ePath.length;
  if(detune)x=half+throughDrift(x-half,t);
  if(x>length)continue;
  s.particles.electrons.push(ePoint(x,j));
 }
 if(gun||expand){
  if(length<ePath.length)s.particles.electrons.push(ePoint(length,7));
  return;
 }
 const cloud=cooledCloud(stage==='cooling'?f:detune?1:0);
 if(stage==='cooling')s.cooling=cloud;
 if(detune)s.detuning=detuningState(f);
 for(const q of cloud.particles){
  const x=frac(q.phase+.6*clock/2.2);
  s.particles.ions.push(plus(L.COOLER.interaction.point(x),0,q.y*.57,q.x*.57));
 }
 if(stage==='merge'||detune){
  // A tagged pair enters the common section at the same speed.
  const x=frac(.6*t/1.8+.5)*1.8-.9;
  s.tags=[plus(s.focus,x,.13,0),plus(s.focus,detune?throughDrift(x,t):x,-.13,0)];
 }
}
export function recombine(s){
 const {progress:f}=s;
 s.focus=L.COOLER.center;s.markerRadius=.083;s.electronRadius=.031;
 const captured=f>=.42,stabilized=f>=.64,coreExcited=captured&&!stabilized;
 s.charge=captured?5:6;s.reaction={captured,stabilized,coreExcited};
 (captured?s.particles.products:s.particles.ions).push(s.focus);
 const a=.4,factor=smooth((f-.42)/.057)*(1-smooth((f-.64)/.05)),r=.243+.27*factor;
 // Spectroscopic symbols for 1s² 2s → 1s² 2p 6p → 1s² 2s 6p.
 s.particles.electrons.push(plus(s.focus,r*Math.cos(a),r*Math.sin(a),.02));
 for(const sign of [-1,1])s.particles.electrons.push(plus(s.focus,.103*sign,-.054*sign,0));
 const incoming=smooth(f/.42);
 s.particles.electrons.push(plus(s.focus,-1.01+.39*incoming,.35*(1-incoming),0));
 if(stabilized){
  const travel=(f-.64)/.36;
  for(let j=0;j<16;j++){
   const h=travel*1.22-.105*j/16;
   if(h>=0)s.particles.photons.push(plus(s.focus,.44+.76*h,.193+.65*h+.038*Math.sin(TAU*2*j/16),.022));
  }
 }
}
