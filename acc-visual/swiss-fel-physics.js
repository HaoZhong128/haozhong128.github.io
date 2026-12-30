import {fieldLength,ATHOS,aramisDump} from './swiss-fel-orbit.js';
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


export const slices=[run(initial(117,14),8.24,389),run(initial(117,19),8.31,453),run(initial(117,11),8.27,380)];
export const atGain=(B,f,second=false)=>{const a=slices[B.hard?1:second?2:0];return a[Math.round(clamp(f)*(a.length-1))];};
export function gainAt(B,x){
 const n=fieldLength(B,x)/(B.n*B.periods*B.period);
 const next=!B.hard&&x>=25.2;
 return atGain(B,B.hard?n:next?2*n-1:2*n,next);
}
export const bin=(p,n=24)=>{
 const y=Array(n).fill(0);for(const a of p.phase)y[Math.floor(n*frac(a/TAU))]+=1/p.phase.length;return y;
};
export const bell=(x,c,s)=>Math.exp(-.5*((x-c)/s)**2);
export function spectral(q,k=0){
 // Synthetic fine structure under a specified FWHM envelope.
 const f=q*TAU;
 return bell(q,0,1/2.35482)*(.214+.318*Math.cos(4.5*f+.59*k)**2+.388*Math.cos(f*2.638+.434*k)**2+.08*Math.sin(.931*f+.319)**2);
}
export const pulseEnvelope=t=>bell(t,0,50/2.35482);
export const peakCurrent=.2e3/(20*Math.sqrt(TAU));
export const overlap=d=>Math.exp(-.5*(d/15)**2);
export const interference=d=>Math.cos(d/2)**2;

// Athos: horizontal RF streak, positive vertical dispersion at the
// screen after the downward bend. ηy=0.35 m is a published example,
// the horizontal calibration and detector bins are illustrative.
export const streakScale=20e-6,dispersion=.35,magnify=24;
export function streak(t,delta){
 const x=streakScale*t,y=dispersion*delta;
 return {x,y,t:x/streakScale,delta:y/dispersion};
}
export const screenLoss=t=>.00153*bell(t,-10,4)+.00131*bell(t,10,4.4);
export function cameraImage(on,loss=screenLoss){
 return Array.from({length:61},(_,i)=>{
  const t=2*i-60,x=streakScale*t,centre=dispersion*(t*9e-6-(on?loss(t):0));
  const values=Array.from({length:51},(_,j)=>{
   const y=(j-25)*.00005;
   const charge=bell(t,0,20)*bell(y,centre,dispersion*(on?.00034:.00029));
   const count=18+Math.round(3600*charge*(on?29/34:1));
   return {y,count};
  });
  return {x,values};
 });
}
export function readColumn({x,values}){
 const bg=(values[0].count+values.at(-1).count)*.5;
 let mass=0,moment=0;
 for(const v of values){const q=Math.max(0,v.count-bg);mass+=q;moment+=q*v.y;}
 return {t:x/streakScale,y:moment/mass,mass};
}
export function readScreen(off,on){
 const a=off.map(readColumn),b=on.map(readColumn),total=a.reduce((s,p)=>s+p.mass,0);
 return a.map(({t,y,mass},j)=>{
  const loss=(y-b[j].y)/dispersion*ATHOS.energy*1000; // MeV
  const current=200*mass/(total*2); // 200 pC over 2 fs time cells in kA
  return {t,y,yLasing:b[j].y,current,loss,power:loss*current}; // GW
 });
}
export const screenOff=cameraImage(false),screenOn=cameraImage(true),slicesOnScreen=readScreen(screenOff,screenOn);
// Aramis: an unstreaked energy spectrum, not the two slices of Athos.
// First-order sector bend and downstream drift, no optics correction.
const d=aramisDump;
export const aramisEta=d.rho*(1-Math.cos(d.angle))+(d.screen-d.a-d.L)*Math.sin(d.angle);
export const energies=Array.from({length:61},(_,i)=>{
 const delta=(i-30)*.00008,y=delta*aramisEta;
 return {delta,y,intensity:bell(delta,-.00032,.00054)};
});
export function twoPulse(t,lag=80){return [bell(t,0,7),bell(t,lag,9)];}
