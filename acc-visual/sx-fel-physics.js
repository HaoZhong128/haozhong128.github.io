import {fieldLength,modulators,echo,detour} from './sx-fel-orbit.js';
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



// Phase map at a given axial station. Positive theta runs towards
// the bunch head. Positive B is the dispersion magnitude in k sigma_delta units.
export function weights(x){
 const [b,d]=detour(x).progress,[a,c]=modulators.map(([z,q])=>clamp((x-z)/(q-z)));
 return [echo.A1*a,echo.B1*b,echo.A2*c,echo.B2*d];
}
export function echoMap([A,B,C,D],phi,p){
 const e1=p+A*Math.sin(phi),t=phi+B*e1,e2=e1+C*Math.sin(t);
 return {theta:t+D*e2,p:e2,first:t,e1};
}
function J(n,x){
 let sum=0;for(let j=0;j<162;j++){
  const s=TAU*j/162;sum+=Math.cos(n*s-x*Math.sin(s));
 }
 return sum/162;
}
// For n=-1,m=h+1 the two shears cancel to within ~1 sigma.
// Include nearby orders as well. Gaussian damping suppresses the rest.
export function factor([A,B,C,D],h=echo.h){
 if(!B&&!D)return 0;
 let b=0;
 for(let n=-3;n<=3;n++){
  const q=n*B+h*D;
  if(Math.abs(q)>8)continue;
  b+=Math.exp(-q*q/2)*J(n,-q*A)*J(h-n,-h*D*C);
 }
 return Math.abs(b);
}
export const full=weights(18),b46=factor(full),echoSource=Array.from({length:269},(_,j)=>{
 const p=frac(.3819660113*(j+.5)),u=frac(.56984029099*j+.32),v=frac(.754877666247*j+.67);
 return [TAU*p,Math.sqrt(-2*Math.log(.003+.997*u))*Math.cos(TAU*v)];
});
// A quiet start carries the projected Fourier component at 46ω through U30.
function coherent(n){
 const s=initial(n,1);
 s.phase=s.phase.map((_,i)=>{
  const a=TAU*(i+.5)/n;let y=a;
  for(let j=0;j<6;j++)y=a-2*b46*Math.sin(y);
  return y;
 });return s;
}
export const slices=[run(coherent(137),4.83,297),run(initial(123,19),8.32,399)];
export const atGain=(B,f)=>{const a=slices[B.hard?1:0];return a[Math.round(clamp(f)*(a.length-1))];};
export const gainAt=(B,x)=>atGain(B,fieldLength(B,x)/B.magnetic);
export const bin=(p,n=24)=>{
 const y=Array(n).fill(0);for(const a of p.phase)y[Math.floor(n*frac(a/TAU))]+=1/p.phase.length;return y;
};
export const bell=(x,c,s)=>Math.exp(-.5*((x-c)/s)**2);
export function spectral(q,k=0){
 // Synthetic fine structure under a specified FWHM envelope.
 const f=q*TAU;
 return bell(q,0,1/2.35482)*(.214+.318*Math.cos(4.5*f+.59*k)**2+.388*Math.cos(f*2.638+.434*k)**2+.08*Math.sin(.931*f+.319)**2);
}

export const current=t=>700*bell(t,0,600/(.7*Math.sqrt(TAU)));
export const loss=t=>1.48*bell(t,-220,200/2.35482);
export function streak(t,delta){
 // Time -> horizontal, relative momentum -> vertical in this schematic.
 const x=7.3e-6*t,y=.584*delta;
 return {x,y,t:x/7.3e-6,delta:y/.584};
}
export const power=t=>current(t)*loss(t);

// Synthetic two-shot screen readout, 50 fs per column. Both traces
// are binned to a 5 µm energy-direction pixel before taking centroids.
// Common chirp cancels in the comparison. Current comes from the
// independently prescribed 600 pC envelope, not the number of markers.
const screenY=d=>5e-6*Math.round(streak(0,d).y/5e-6);
export function traceBin(t){
 const I=current(t),n=1+Math.round(14*I/700),x=streak(t,0).x;
 const rows=Array.from({length:n},(_,j)=>{
  const d=2.8e-7*t+.00029*gauss(j,n,13);
  return {x,off:screenY(d),on:screenY(d-loss(t)/1350)};
 });
 const centroid=k=>rows.reduce((q,m)=>q+m[k],0)/n;
 const off=centroid('off'),on=centroid('on'),energy=1350*(off-on)/.584;
 return {t,x,I,energy,power:I*energy,off,on,rows};
}
export const traceBins=Array.from({length:37},(_,k)=>traceBin(-900+50*k));
export const screenBin=u=>traceBins[Math.round(clamp(u)*36)];
