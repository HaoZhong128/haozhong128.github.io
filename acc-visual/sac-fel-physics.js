import {BL2,BL3,fieldLength} from './sac-fel-orbit.js';
// Dimensionless resonant one-slice FEL equations. The drift, centred
// field update and kick conserve mean scaled energy + |A|² per step.
const TAU=Math.PI*2;
const frac=x=>x-Math.floor(x),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function gauss(k,n,r=0){return Math.sqrt(-2*Math.log(.012+.988*frac(.3151*k+.412*r+.76)))*Math.sin(TAU*frac(.7217*k+.62*n+.15*r));}
function initial(n,seed){
 const phase=Array.from({length:n},(_,i)=>TAU*((i+.5)/n+.047*gauss(i,n,seed))-.54);
 const p=phase.map((t,j)=>.065*gauss(n-j,n,seed+2));
 return {phase,p,re:0,im:0};
}
function snapshot(s){
 const {phase,p,re,im}=s,n=p.length;let a=0,b=0,q=0;
 for(let j=0;j<n;j++){
  a+=Math.cos(phase[j]);b+=Math.sin(phase[j]);q+=p[j];
 }
 return {phase:phase.slice(),p:p.slice(),re,im,bunching:Math.hypot(a,b)/n,power:re*re+im*im,mean:q/n};
}
function run(initialValue,duration,N=410){
 const s=snapshot(initialValue),out=[s],phase=s.phase.slice(),p=s.p.slice(),h=duration/N;
 let re=s.re,im=s.im;
 for(let i=0;i<N;i++){
  let x=0,y=0;
  for(let j=0;j<phase.length;j++){
   phase[j]+=h*.5*p[j];x+=Math.cos(phase[j]);y-=Math.sin(phase[j]);
  }
  const a=h*x/phase.length,b=h*y/phase.length;
  for(let j=0;j<phase.length;j++){
   p[j]-=2*h*((re+.5*a)*Math.cos(phase[j])-(im+.5*b)*Math.sin(phase[j]));
   phase[j]+=h*.5*p[j];
  }
  re+=a;im+=b;out.push(snapshot({phase,p,re,im}));
 }
 return out;
}


export const slices=[run(initial(117,14),8.24,389),run(initial(117,19),8.31,453)];
export const atGain=(B,f)=>{const a=slices[B.hard?1:0];return a[Math.round(clamp(f)*(a.length-1))];};
export const gainAt=(B,x)=>atGain(B,fieldLength(B,x)/(B.n*B.periods*B.period));
export const bin=(p,n=24)=>{
 const y=Array(n).fill(0);for(const a of p.phase)y[Math.floor(n*frac(a/TAU))]+=1/p.phase.length;return y;
};
export const bell=(x,c,s)=>Math.exp(-.5*((x-c)/s)**2);
export function spectral(q,k=0){
 // Synthetic fine structure under a specified FWHM envelope.
 const f=q*TAU;
 return bell(q,0,1/2.35482)*(.214+.318*Math.cos(4.5*f+.59*k)**2+.388*Math.cos(f*2.638+.434*k)**2+.08*Math.sin(.931*f+.319)**2);
}
export const pulseEnvelope=t=>bell(t,0,7/2.35482);
export const peakCurrent=.25e3/((18/2.35482)*Math.sqrt(TAU));
export const overlap=d=>Math.exp(-.5*(d/15)**2);
export const interference=d=>Math.cos(d/2)**2;
