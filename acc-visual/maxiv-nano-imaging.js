import {NANO} from './maxiv-nano-optics.js';
import {clamp,TAU} from './maxiv-time.js';
// One Fourier sample represents 32 detector pitches along each axis.
// No claim of manufacturing an actual coarse-pixel sensor is intended.
const n=64,crop=2048,bin=crop/n,pitch=75e-6*bin,dx=NANO.lambda*NANO.distance/(pitch*n),width=n+18;
const step=dx*3,zero=47.2,photonBudget=85000;
export const grid={n,crop,bin,pitch,dx,width,step,zero,photonBudget,overlap:1-step/zero};
export const positions=Array.from({length:49},(_,i)=>{
 const row=Math.floor(i/7),col=row%2?6-i%7:i%7;
 const ix=(col-3)*3,iy=(row-3)*3;return {row,col,ix,iy,x:ix*dx,y:iy*dx};
});
export function probeShift(j){const a=positions[j];return {x:-a.x||0,y:-a.y||0};}
const sq=n*n,worksize=2*sq,mid=width/2;
export const sinc=x=>Math.abs(x)<1e-10?1:Math.sin(Math.PI*x)/(Math.PI*x);
const probe=new Float64Array(sq);
let norm=0;
for(let j=0;j<sq;j++){
 const x=j%n-n/2,y=Math.floor(j/n)-n/2;
 const v=sinc(x*dx/zero)*sinc(y*dx/zero);
 probe[j]=v;norm+=v*v;
}
const scale=photonBudget/(norm*sq);
const reverse=Array.from({length:n},(_,j)=>{let v=0;for(let k=1;k<n;k*=2){v=v*2+(j&1);j>>=1;}return v;});
const cos=Array.from({length:n},(_,i)=>Math.cos(TAU*i/n)),sin=Array.from({length:n},(_,i)=>Math.sin(TAU*i/n));
function rowFFT(a,start,stride,inv){
 for(let k=1;k<n;k++)if(k<reverse[k]){
  const i=start+k*stride,j=start+reverse[k]*stride,ar=a[i],ai=a[i+1];
  a[i]=a[j];a[i+1]=a[j+1];a[j]=ar;a[j+1]=ai;
 }
 for(let q=1;q<n;q*=2){
  const rate=n/(2*q);
  for(let k=0;k<q;k++){
   const u=cos[k*rate],v=sin[k*rate]*inv;
   for(let x=k;x<n;x+=q*2){
    const left=start+x*stride,right=left+q*stride;
    const r=u*a[right]-v*a[right+1],i=v*a[right]+u*a[right+1];
    a[right]=a[left]-r;a[right+1]=a[left+1]-i;a[left]+=r;a[left+1]+=i;
   }
  }
 }
}
export function fft(a,inverse=false){
 const sign=inverse?1:-1;
 for(let j=0;j<n;j++)rowFFT(a,j*n*2,2,sign);
 for(let j=0;j<n;j++)rowFFT(a,j*2,n*2,sign);
 if(inverse)for(let j=0;j<worksize;j++)a[j]/=sq;
 return a;
}
const shift=j=>j^(sq/2+n/2);
export function exposure(psi){
 const field=fft(psi.slice()),I=new Float64Array(sq);
 for(let j=0;j<sq;j++)I[shift(j)]=(field[2*j]**2+field[2*j+1]**2)*scale;
 return I;
}
function applyMagnitude(a,I){
 let err=0,total=0;
 for(let j=0;j<sq;j++){
  const k=j*2,r=a[k],i=a[k+1],m=Math.sqrt(r*r+i*i),t=Math.sqrt(I[shift(j)]/scale);
  err+=(m-t)**2;total+=t*t;
  if(m>1e-12){const v=t/m;a[k]*=v;a[k+1]*=v;}
  else{a[k]=t;a[k+1]=0;}
 }
 return err/total;
}
export function projection(psi,I){
 const a=fft(psi.slice());applyMagnitude(a,I);return fft(a,true);
}
function makeObject(blank=false){
 const result=new Float64Array(2*width**2);
 for(let j=0;j<width**2;j++){
  const x=j%width-mid,y=Math.floor(j/width)-mid,r=Math.hypot(x,y),a=Math.atan2(y,x);
  // A Siemens star plus a pair of sectors with phase contrast only.
  const star=r>=1.5&&r<=11.3&&Math.cos(9*a+.18)>0;
  const rim=r>11.55&&r<12.5;
  const bead=Math.hypot(x+9,y-8)<1.8;
  const amp=blank?1:bead?.43:star?.62:rim?.79:1;
  const phi=blank?0:bead?-1.35:star?-.63:rim?-.18:r<10&&r>2&&x>0?-.21:0;
  result[j*2]=amp*Math.cos(phi);result[j*2+1]=amp*Math.sin(phi);
 }
 return result;
}
const offset=(pos,y)=>2*((y+9+pos.iy)*width+9+pos.ix);
export function objectSlice(obj,pos,out=new Float64Array(worksize)){
 for(let y=0;y<n;y++){
  const o=offset(pos,y);
  for(let x=0;x<n;x++){
   const j=y*n+x,k=o+2*x;
   out[2*j]=obj[k]*probe[j];out[2*j+1]=obj[k+1]*probe[j];
  }
 }
 return out;
}
function polar(a){
 const amp=new Float32Array(a.length/2),phase=new Float32Array(a.length/2);
 for(let i=0;i<amp.length;i++){const r=a[2*i],v=a[2*i+1];amp[i]=Math.hypot(r,v);phase[i]=Math.atan2(v,r);}
 return {amp,phase};
}
function build(){
 const object=makeObject(),truth=polar(object);
 const frames=positions.map(p=>exposure(objectSlice(object,p)));
 const limit=Math.max(...frames.map(m=>Math.max(...m))),counts=frames.map(m=>m.reduce((a,b)=>a+b,0));
 return {object,truth,frames,limit,counts,beam:probe};
}
let data;

export function simulation(){return data??=build();}
// The synthetic centre is a specified clear patch. It fixes a common
// phase origin for display ONLY. No input values enter the iteration.
export function referenced(a){
 const z=polar(a);let r=0,i=0;
 for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
  const j=2*((mid+y)*width+mid+x);
  r+=a[j];i+=a[j+1];
 }
 const baseline=Math.atan2(i,r);
 for(let k=0;k<z.phase.length;k++){
  const p=Math.atan2(a[k*2+1],a[k*2])-baseline;
  z.phase[k]=Math.atan2(Math.sin(p),Math.cos(p));
 }
 return {...z,baseline};
}
// Two Fourier pixels in the last scan position. Their phasors share a
// common rotation. Both phases and counts derive from the complex FFT.
let pair;
export function phaseSweep(theta){
 if(!pair){
  const a=fft(objectSlice(simulation().object,positions[48]));
  pair=[0,(n-5)*n+n-4].map(j=>({x:a[2*j],y:a[2*j+1],pixel:shift(j)}));
 }
 const c=Math.cos(theta),s=Math.sin(theta);
 const q=pair.map(a=>{
  const x=a.x*c-a.y*s,y=a.y*c+a.x*s,r=Math.hypot(x,y);
  return {pixel:a.pixel,x:x/r,y:y/r,counts:r*r*scale};
 });
 const [a,b]=q;
 return {theta,pair:q,relative:Math.atan2(a.x*b.y-a.y*b.x,a.x*b.x+a.y*b.y)};
}
function evaluate(a,truth){
 const z=referenced(a);
 let e=0,w=0;
 for(let i=0;i<z.amp.length;i++){
  if(Math.hypot(i%width-mid,Math.floor(i/width)-mid)>11.5)continue;
  const d=z.phase[i]-truth.phase[i];
  e+=(z.amp[i]-truth.amp[i])**2+Math.atan2(Math.sin(d),Math.cos(d))**2;w++;
 }
 return {...z,objectError:Math.sqrt(e/w)};
}
// Each slice publishes a new cursor only after all its transforms finish.
// A seek that interrupts a slice can resume from the previous cursor.
// Once the seek has committed, discard the older in-flight calculation.
const weight=Float64Array.from(probe,p=>.84*p/(1+1e-7));
let progress={a:makeObject(true),pass:0,validate:true,start:0,error:0,history:[]};
function advanceSolver(){
 const prev=progress;
 if(prev.history.length===15)return;
 const data=simulation(),q=new Float64Array(worksize);
 let {pass,validate,start,error,history}=prev;
 const a=validate?prev.a:prev.a.slice(),end=Math.min(start+(validate?4:2),positions.length);
 if(validate){
  // Compare each frozen object to the amplitudes in all 49 exposures.
  for(let j=start;j<end;j++){
   objectSlice(a,positions[j],q);fft(q);error+=applyMagnitude(q,data.frames[j]);
  }
  start=end;
  if(end===positions.length){
   history=history.concat({...evaluate(a,data.truth),step:pass,error:Math.sqrt(error/end)});
   start=0;validate=false;error=0;
  }
 }else{
  // Recover the complex object only from the known probe and intensities.
  const psi=new Float64Array(worksize);
  for(let h=start;h<end;h++){
   const k=(h*17+pass*11)%49,p=positions[k];
   objectSlice(a,p,psi);q.set(psi);fft(q);applyMagnitude(q,data.frames[k]);fft(q,true);
   for(let y=0;y<n;y++){
    const o=offset(p,y);
    for(let x=0;x<n;x++){
     const j=y*n+x,b=o+2*x;
     a[b]+=weight[j]*(q[j*2]-psi[j*2]);a[b+1]+=weight[j]*(q[j*2+1]-psi[j*2+1]);
    }
   }
  }
  start=end;
  if(end===positions.length){start=0;validate=true;pass++;}
 }
 if(progress===prev)progress={a,pass,validate,start,error,history};
}
export function iterates(step=14){
 const target=Math.min(14,Math.max(0,step));
 while(progress.history.length<=target)advanceSolver();
 return progress.history;
}
function idle(task){
 if(typeof requestIdleCallback==='function'){
  const h=requestIdleCallback(task,{timeout:180});return ()=>cancelIdleCallback(h);
 }
 const h=setTimeout(task,32);return ()=>clearTimeout(h);
}
// Do a small group of transforms per idle slice. The same calculation can
// finish immediately on a seek, then carry on in the background.
export function prepareReconstruction(schedule=idle){
 let cancel=null;
 const step=()=>{
  if(progress.history.length<15)advanceSolver();
  cancel=progress.history.length<15?schedule(step):null;
 };
 if(progress.history.length<15)cancel=schedule(step);
 return ()=>cancel?.();
}
let example;
export function oneStep(){
 if(example)return example;
 const sim=simulation(),j=24,p=positions[j],a=makeObject(true),psi=objectSlice(a,p);
 const before=exposure(psi),after=projection(psi,sim.frames[j]);
 for(let y=0;y<n;y++){
  const o=offset(p,y);
  for(let x=0;x<n;x++){
   const i=y*n+x,k=o+2*x,weight=.84*probe[i]/(1+1e-7);
   a[k]+=weight*(after[2*i]-psi[2*i]);a[k+1]+=weight*(after[2*i+1]-psi[2*i+1]);
  }
 }
 return example={before,after:polar(after),write:polar(a),intensity:sim.frames[j],prior:polar(psi)};
}
export const truth=(i,j)=>simulation().truth.amp[(mid+j)*width+mid+i];
export const displayIntensity=v=>clamp(Math.log1p(v)/Math.log1p(simulation().limit));
export function pixel(d,u,v){
 const i=clamp(Math.floor((u+.5)*n),0,n-1),j=clamp(Math.floor((v+.5)*n),0,n-1);
 return d[j*n+i];
}
