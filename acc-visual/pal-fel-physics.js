import {SX,HX,lengthInField,seed} from './pal-fel-orbit.js';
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

const count=109;
export const softGain=run(initial(count,1),8.17);
export const startGain=run(initial(count,2),5.85,218);
const end=startGain.at(-1);
export const shear=84,relativeScale=shear*HX.lambda/(TAU*seed.R56);
export function mixed(f){
 const phase=end.phase.map((t,j)=>t+shear*f*end.p[j]);
 return snapshot({...end,phase,re:.041,im:0});
}
export const seedGain=run(mixed(1),7.08,336);
export function atGain(data,f){return data[Math.round(clamp(f)*(data.length-1))];}
export function felAt(B,x){
 const n=lengthInField(B,x)/(B.period*B.periods);
 if(B===SX)return atGain(softGain,n/7);
 if(x<seed.start)return atGain(startGain,n/8);
 if(x<seed.start+5)return mixed(clamp((x-seed.start)/5));
 return atGain(seedGain,(n-8)/13);
}
export function bins(m,n=18){
 const a=Array(n).fill(0),v=1/m.phase.length;
 for(const t of m.phase)a[Math.floor(n*frac(t/TAU))]+=v;
 return a;
}
export const bell=(x,c,w)=>Math.exp(-.5*((x-c)/w)**2);
// Illustrative shot spectra. The FEL solver above tracks one slice,
// not a frequency ensemble or diffraction in the diamond.
export function sase(E){
 const p=.52+.24*Math.sin(3.6*E)+.16*Math.cos(1.8*E+.6)+.077*Math.sin(E*6.57);
 return p*p*bell(E,0,7.5);
}
export const reflected=E=>bell(E,0,.36/2.35482);
export const seedBand=E=>.019*sase(E)+.88*bell(E,0,seed.width/2.35482);
export const wake=T=>T<=0?0:.18*(T/seed.delay)**3*Math.exp(3*(1-T/seed.delay));
export const initialPulse=T=>bell(T,0,2.7);
export const overlap=t=>Math.min(1,wake(t)/.18);
export const coherence=angle=>(1+Math.cos(angle))*.5;
// Synthetic transmission experiment at Co L3. Opposite helicities
// have the same nonmagnetic background. A normalized ratio cancels
// per-shot incoming fluence. The transfer factors are illustrative.
export function opticalDepth(E,h){
 const bg=.238+.18/(1+Math.exp((775.8-E)*2));
 return bg+(.69+.061*h)*bell(E,776.16,.58)+.19*bell(E,778.31,.93);
}
export function shot(E,h,j){
 const input=1+.21*Math.sin(j*2.384)+.092*Math.cos(j*1.275)-.051*Math.sin(j*1.546);
 const transmission=Math.exp(-opticalDepth(E,h)),measured=transmission*input*(1+.009*Math.cos(j*3.775-.237));
 return {E,h,j,input,measured,transmission,depth:-Math.log(measured/input)};
}
export const contrast=E=>opticalDepth(E,1)-opticalDepth(E,-1);
export function imageCount(x,y,s){
 const g=bell(x,.3*Math.cos(s.j),2.11)*bell(y,.2*Math.sin(s.j),1.48);
 const background=3+2*Math.cos(x*1.37+y*2.4+s.j*.79);
 return Math.round(background+1024*s.measured*g);
}

// Read exactly the 16×12 bins displayed on the CCD. A dark frame
// and a unit-fluence flat of the same synthetic detector calibrate the sum.
const positions=Array.from({length:192},(_,k)=>[(k%16)-7.5,(k>>4)-5.5]);
export function reduceCCD(data,dark,flat,input){
 let total=0,norm=0;
 for(let k=0;k<data.length;k++){total+=data[k]-dark[k];norm+=flat[k]-dark[k];}
 const measured=total/norm,T=measured/input;
 return {measured,T,depth:-Math.log(T),total};
}
export function acquire(E,h,j){
 const src=shot(E,h,j),pixels=positions.map(([x,y])=>imageCount(x,y,src));
 const dark=positions.map(([x,y])=>imageCount(x,y,{j,measured:0}));
 const flat=positions.map(([x,y])=>imageCount(x,y,{j,measured:1}));
 return {...src,pixels,...reduceCCD(pixels,dark,flat,src.input)};
}
export const edgePoints=Array.from({length:81},(_,i)=>{
 const E=773+i*.1,j=i%29,plus=acquire(E,1,j),minus=acquire(E,-1,(j+11)%29);
 return {E,plus,minus,difference:plus.depth-minus.depth};
});
