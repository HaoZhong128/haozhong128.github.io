import {clamp,lerp,add,sub,mul,unit,mix,smooth,fraction} from './fermi-time.js';
// Maznev et al. APL 119, 044102, figs. 1–3 and Eqs. 1–3. Units for
// the dynamical model are nm, ps and pm. Drawing coordinates are metres.
const pi=Math.PI,rad=pi/180,two=2*pi,pump=39.9,probe=13.3,half=13.8*rad,tilt=10*rad;
const pitch=pump/(2*Math.sin(half)),beta=Math.asin(probe/(2*pitch)),period=1000/51.7,tau=472,omega=two/period;
const q=two/pitch,cols=64,rows=48,shots=500,sensorWidth=.036;
export const SAW={pump,probe,half,pitch,beta,tilt,period,tau,omega,q,cols,rows,sensorWidth,shots,rate:50,mirrorR:.69};
// Tilt by -10° about x. The +1 order conserves the vertical in-plane
// wavevector and reverses the horizontal component at this Bragg angle.
const direction=a=>[Math.sin(a),0,Math.cos(a)];
const outgoing=x=>[Math.sin(x),-Math.cos(x)*Math.sin(2*tilt),-Math.cos(x)*Math.cos(2*tilt)];
const first=outgoing(beta),mirror=mul(first,.282),ccd=[.023,-.154,.122];
const normal=[0,-Math.sin(tilt),-Math.cos(tilt)];
const reflected=unit(sub(ccd,mirror)),mirrorNormal=unit(sub(reflected,first));
const detectorNormal=mul(reflected,-1);
const screen=add(ccd,[-.074,0,0]);
export const paths={A:direction(half),B:direction(-half),probe:direction(-beta),normal,signal:first,specular:outgoing(-beta),mirror,mirrorNormal,ccd,detectorNormal,screen};
export const fringe=x=>.5*(1+Math.cos(q*x));
export const temperature=(x,depth)=>fringe(x)*Math.exp(-depth/8);
export const volume=(x,d)=>({x,y:d*Math.sin(tilt),z:d*Math.cos(tilt)});
export function signal(t){
 // Illustrative amplitudes and heat-relaxation time, with measured acoustic
 // frequency and amplitude lifetime. There is no absolute efficiency scale.
 const thermal=12*Math.exp(-t/65),waveEnvelope=8*Math.exp(-t/tau);
 const wave=waveEnvelope*Math.cos(omega*t),total=thermal+wave;
 return {thermal,waveEnvelope,wave,total,intensity:(total/20)**2,baseline:(thermal**2+waveEnvelope**2/2)/400};
}
export function stationary(x,t){
 const a=signal(t),u=q*x;
 const outbound=a.waveEnvelope*.5*Math.cos(u-omega*t),returning=a.waveEnvelope*.5*Math.cos(u+omega*t);
 const wave=outbound+returning,thermal=a.thermal*Math.cos(u);
 return {outbound,returning,wave,thermal,height:wave+thermal};
}
// Synthetic binned detector image with the integrated intensity following the
// same signal as the scan. The deterministic hit order makes scrubbing exact.
const peak=24000,sequence=new Uint16Array(peak);
{
 let seed=714311;
 const uniform=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed+.5)/4294967296;};
 for(let i=0;i<peak;i++){
  const a=two*uniform(),r=Math.sqrt(-2*Math.log(uniform()));
  const col=Math.round(clamp((cols-1)/2+5.7*r*Math.cos(a),0,cols-1));
  const row=Math.round(clamp((rows-1)/2+3.2*r*Math.sin(a),0,rows-1));
  sequence[i]=col+cols*row;
 }
}
export function frame(t,count=shots){
 const hits=Math.round(peak*signal(t).intensity*clamp(count/shots)),data=new Uint16Array(cols*rows);
 // Different delays sample different regions in the deterministic event sequence.
 const offset=Math.floor(t*2713)%peak;
 for(let i=0;i<hits;i++)data[sequence[(i+offset)%peak]]++;
 return {data,hits,last:hits?sequence[(hits+offset-1)%peak]:-1};
}
export const sampleDelay=4*period,pumpGap=.115;
export const delayTrace=Float64Array.from({length:601},(_,t)=>frame(t).data.reduce((a,b)=>a+b,0)/peak);
// Estimate the slow term from the integer counts alone. Gaussian smoothing
// (σ 9 ps) with reflected endpoints, no injected thermal or acoustic envelope.
export const smoothCounts=Float64Array.from(delayTrace,(_,i)=>{
 let sum=0,w=0;
 for(let j=-36;j<=36;j++){
  let n=Math.abs(i+j);if(n>600)n=1200-n;
  const a=Math.exp(-.5*(j/9)**2);
  sum+=a*delayTrace[n];w+=a;
 }
 return sum/w;
});
// Hann window, 1 ps samples and zero padding. Only the slow background is
// removed. No peak locations are assigned to the transformed data.
function spectrum(start,end){
 const n=8192,df=1000/n,re=new Float64Array(n),im=new Float64Array(n);
 for(let t=start;t<=end;t++){
  const i=t-start;
  re[i]=(delayTrace[t]-smoothCounts[t])*(.5-.5*Math.cos(two*i/(end-start)));
 }
 for(let i=1,j=0;i<n;i++){
  let mask=n>>1;
  for(;j&mask;mask>>=1)j^=mask;
  j^=mask;
  if(i<j)[re[i],re[j]]=[re[j],re[i]];
 }
 for(let span=2;span<=n;span*=2){
  const half=span>>1;
  for(let j=0;j<half;j++){
   const a=-two*j/span,c=Math.cos(a),s=Math.sin(a);
   for(let i=j;i<n;i+=span){
    const k=i+half,x=c*re[k]-s*im[k],y=c*im[k]+s*re[k];
    re[k]=re[i]-x;im[k]=im[i]-y;
    re[i]+=x;im[i]+=y;
   }
  }
 }
 const values=Float64Array.from({length:Math.ceil(150/df)+1},(_,i)=>Math.hypot(re[i],im[i]));
 const top=Math.max(...values),k=values.indexOf(top);
 const correction=(values[k-1]-values[k+1])/(2*(values[k-1]-2*values[k]+values[k+1]));
 return {start,end,df,peak:(k+correction)*df,values:values.map(v=>v/top)};
}
export const fftSpectra={first:spectrum(0,120),last:spectrum(360,600)};
// Recover the decay without passing the acoustic lifetime into the fit.
// In each two-cycle window of the detected harmonic, project the measured
// trace onto sine and cosine and fit a line to the log amplitude.
function tail(trace,frequency){
 const samples=[],dt=2000/frequency,N=96;
 for(let a=360;a+dt<=600;a+=dt){
  let c=0,s=0;
  for(let i=0;i<N;i++){
   const t=a+dt*i/N,k=Math.floor(t),y=lerp(trace[k],trace[k+1],t-k),p=2*two*i/N;
   c+=y*Math.cos(p);s+=y*Math.sin(p);
  }
  samples.push([a+.5*dt,2*Math.hypot(c,s)/N]);
 }
 const mean=samples.reduce((v,[x])=>v+x,0)/samples.length;
 const xx=samples.reduce((v,[x])=>v+(x-mean)**2,0);
 const xy=samples.reduce((v,[x,y])=>v+(x-mean)*Math.log(y),0);
 const decay=-xx/xy;
 return {samples,decay,amplitudeDecay:2*decay};
}
export const tailFit=tail(delayTrace,fftSpectra.last.peak);
export const sawStages=['cross','fringes','heat','launch','standing','probe','diffract','fold','integrate','scan','early','late','fourier'];
const ease=(t,a=0,b=1)=>smooth(fraction(t,a,b)),origin=[0,0,0];
const stage=(p,d,r)=>[p,unit(d),r],face=stage(origin,[-.34,.26,-1],.078),profile=stage(origin,[-.33,.83,-.66],.079);
const sensor=stage(ccd,[.033,.19,-1],.076),display=stage(mix(ccd,screen,.58),[.06,.26,-1],.164);
const keys=[
 stage([0,0,-.115],[-.8,1,-.42],.58),stage(origin,[-.57,.66,-1],.137),face,
 stage(origin,[-.78,.38,-.51],.116),profile,profile,
 stage([0,0,-.026],[-1,.62,-.49],.175),
 stage(mirror,[-1,.54,.36],.211),sensor,sensor,display,profile,profile,display
];
function camera(i,f){
 const [p,u,r]=keys[i],[q,v,R]=keys[i+1];
 const t=ease(f,...[[.22,.81],[0,.61],[0,.46],[0,.39],[0,.33],[.06,.53],[.06,.89],[.12,.91],[.01,.53],[0,.32],[0,.36],[0,.25],[.01,.39]][i]);
 const d=lerp(r,R,t)+(i===6?.24:i===7?.38:i===10||i===12?.3:0)*Math.sin(pi*t)**2;
 return {focus:mix(p,q,t),direction:unit(mix(u,v,t)),distance:d,travel:t};
}
export function sawState(stage,f){
 const i=sawStages.indexOf(stage);
 if(i<0)return null;
 f=clamp(f);
 const pos=camera(i,f),at=(a,b)=>ease(f,a,b);
 const heat=i<2?0:i===2?at(.19,.88):1;
 const launch=i<3?0:i===3?at(.04,.26):1;
 const delay=sampleDelay;
 const time=i<3?0:i===3?2*period*f:i===4?(2+2*f)*period:i<9?delay:i===9?Math.round(600*at(.06,.98)):i===10?120*fraction(f,.30,.98):i===11?360+240*f:600;
 const count=i<8?0:i===8?Math.round(shots*at(.02,.94)):shots;
 const pathDelay=i<=8?sampleDelay:time;
 const values=signal(time),amplitude=heat*values.thermal+launch*values.wave;
 const scan=i===9?time:600;
 const freq=i===12?150*at(.32,.97):0;
 return {stage,f,i,...pos,time,pathDelay,values,heat,launch,amplitude,shots:count,seconds:count/50,scan,freq,
  pumpTravel:i===0?at(0,.84):1,contrast:i<1?0:i===1?at(.03,.82):1,
  probeTravel:i<5?0:i===5?at(.08,.87):1,
  towardMirror:i<6?0:i===6?at(.025,.9):1,
  towardCCD:i<7?0:i===7?at(.07,.94):1};
}
