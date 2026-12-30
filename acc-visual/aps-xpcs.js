import {clamp,lerp,unit,smooth,fraction,mix} from './aps-time.js';

// Lengths are in µm in the object plane. Pixel pitch is in µm, distance
// in m, wavelength in nm, diffusion coefficient in µm²/s and time in s.
export const XPCS={distance:11.5,pitch:75,width:6,lambda:1.239841984/9,dt:.005,side:137,count:64,frames:640,input:.10};
const {distance,pitch,width,lambda,dt,side,count,frames,input}=XPCS;
const half=(side-1)/2,tau=2*Math.PI;
export const qForRadius=r=>4*Math.PI/lambda*Math.sin(.5*Math.atan(r*pitch/(1e6*distance)));
export const excluded=(x,y)=>x*x+y*y<=7*7||(y<0&&Math.abs(x)<=1);
const qStep=tau*pitch/(1e3*distance*lambda); // paraxial phase in rad per µm per pixel
export const shells=[20,40,60].map((radius,j)=>{
 // Sample one pixel per speckle width in the upper half-plane. The other
 // half is redundant in this projection of a real scatterer density.
 const n=Math.round(Math.PI*radius/(lambda*distance*1000/(pitch*width)));
 const pixels=Array.from({length:n},(_,i)=>{
  const a=Math.PI*i/n;return [Math.round(radius*Math.cos(a)),Math.round(radius*Math.sin(a))];
 }).filter(([x,y])=>!excluded(x,y));
 return {radius,pixels,q:qForRadius(radius),color:['#007772','#8043ba','#c85414'][j],bright:[0x46efd1,0xe2a7ff,0xff9b43][j]};
});

// Projected, independent Brownian point scatterers. A finite initial
// patch evolves without reflections, interactions or beam-edge weighting.
let sequence;
function walks(){
 let seed=804115;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)+.5)/4294967296;
 const step=Math.sqrt(2*input*dt),path=[Array.from({length:count},()=>{
  const r=.5*width*Math.sqrt(random()),a=tau*random();
  return [r*Math.cos(a),r*Math.sin(a),1.3*(random()-.5)];
 })];
 for(let i=1;i<frames;i++)path.push(path[i-1].map(([x,y,z])=>{
  const a=tau*random(),r=step*Math.sqrt(-2*Math.log(random()));
  return [x+r*Math.cos(a),y+r*Math.sin(a),z];
 }));
 return path;
}
export const particlesAt=i=>(sequence??=walks())[Math.round(clamp(i,0,frames-1))];
export function intensityAt(frame,x,y){
 if(excluded(x,y))return 0;
 let re=0,im=0;
 for(const [a,b]of particlesAt(frame)){
  const p=qStep*(x*a+y*b);re+=Math.cos(p);im+=Math.sin(p);
 }
 return (re*re+im*im)/count;
}

// Factor each plane wave into x and y phase ramps. Only two trig calls
// per direction and particle are needed for a complete detector image.
function ramp(k,re,im){
 const c=Math.cos(k),s=Math.sin(k);let a=1,b=0;
 for(let i=0;i<=half;i++){
  re[half+i]=re[half-i]=a;im[half+i]=b;im[half-i]=-b;
  const u=a*c-b*s;b=a*s+b*c;a=u;
 }
}
const scratch=Array.from({length:4},()=>new Float64Array(side));
const packed=shells.flatMap(s=>s.pixels.map(([x,y])=>[x+half,y+half]));
const iX=Uint16Array.from(packed,p=>p[0]),iY=Uint16Array.from(packed,p=>p[1]);
function projected(frame,selected){
 const n=selected?packed.length:half*side+half+1;
 const re=new Float64Array(n),im=new Float64Array(n),[cx,sx,cy,sy]=scratch;
 for(const [x,y]of particlesAt(frame)){
  ramp(qStep*x,cx,sx);ramp(qStep*y,cy,sy);
  if(selected){
   for(let i=0;i<n;i++){
    const a=iX[i],b=iY[i];
    re[i]+=cx[a]*cy[b]-sx[a]*sy[b];im[i]+=cx[a]*sy[b]+sx[a]*cy[b];
   }
  }else{
   for(let j=0;j<=half;j++){
    const C=cy[j],S=sy[j],end=j===half?half+1:side;
    for(let k=0,idx=j*side;k<end;k++,idx++){re[idx]+=cx[k]*C-sx[k]*S;im[idx]+=sx[k]*C+cx[k]*S;}
   }
  }
 }
 const out=new Float32Array(selected?n:side*side);
 for(let i=0;i<n;i++){
  const I=(re[i]*re[i]+im[i]*im[i])/count;
  if(selected)out[i]=I;
  else out[i]=out[out.length-1-i]=I;
 }
 if(!selected)for(let y=-half;y<=7;y++)for(let x=-7;x<=7;x++)if(excluded(x,y))out[(half+y)*side+half+x]=0;
 return out;
}
const images=new Map();
export function specklesAt(frame){
 if(!images.has(frame)){
  if(images.size>=4)images.delete(images.keys().next().value);
  images.set(frame,projected(frame,false));
 }
 return images.get(frame);
}

// Rows hold time traces for individual pixels. No product ever crosses
// between two pixels and the two truncated windows have separate means.
export function correlate(rows,lag){
 const n=rows[0].length-lag;let a=0,b=0,ab=0;
 for(const row of rows)for(let t=0;t<n;t++){
  const p=row[t],q=row[t+lag];a+=p;b+=q;ab+=p*q;
 }
 return ab*n*rows.length/(a*b);
}
export function fitRate(g2){
 let n=0,x=0,y=0,xx=0,xy=0;
 for(let i=1;i<g2.length;i++){
  const v=g2[i]-1;
  if(v<.28*(g2[0]-1))break;
  const a=i*dt,b=Math.log(v);
  n++;x+=a;y+=b;xx+=a*a;xy+=a*b;
 }
 if(n<2)return null;
 const slope=(n*xy-x*y)/(n*xx-x*x);
 return {rate:-slope/2,contrast:Math.exp((y-slope*x)/n),used:n};
}
export function fitDiffusion(series){
 let xx=0,xy=0;
 for(const {q,rate}of series){const x=(q*1000)**2;xx+=x*x;xy+=x*rate;}
 return xy/xx;
}
let result;
export function analysis(){
 if(result)return result;
 const traces=packed.map(()=>new Float32Array(frames));
 for(let frame=0;frame<frames;frame++){
  const values=projected(frame,true);
  for(let p=0;p<values.length;p++)traces[p][frame]=values[p];
 }
 let start=0;
 const series=shells.map(shell=>{
  const rows=traces.slice(start,start+shell.pixels.length);start+=rows.length;
  const g2=Array.from({length:41},(_,lag)=>correlate(rows,lag));
  return {...shell,rows,g2,...fitRate(g2)};
 });
 return result={series,D:fitDiffusion(series)};
}
export const pixelP=shells[1].pixels[Math.round(.72*shells[1].pixels.length)];
// Sum exactly the same complex amplitudes as a frame of the synthetic sensor.
// n is the number of terms displayed, not a particle creation clock.
export function fieldAtP(frame,n=count){
 const points=[[0,0]],particles=particlesAt(frame);
 let re=0,im=0;
 for(let i=0;i<Math.min(count,n);i++){
  const [x,y]=particles[i],phi=qStep*(x*pixelP[0]+y*pixelP[1]);
  re+=Math.cos(phi)/Math.sqrt(count);im+=Math.sin(phi)/Math.sqrt(count);
  points.push([re,im]);
 }
 return {points,re,im,n:points.length-1,intensity:re*re+im*im};
}
export const referenceFrame=108;
const initial=unit([-1,.49,.09]),portrait=unit([-.33,.12,-1]),normal=unit([-.028,.044,-1]);
const ease=(f,a,b)=>smooth(fraction(f,a,b));
export function xpcsState(stage,position){
 const f=clamp(position),lag=Math.round(40*f),zone=Math.min(2,Math.floor(f*3));
 let focus=[0,0,distance],direction=normal,d=.344,frame=0;
 let travel=1,scan=0,series,D=null,pair=null;
 if(stage==='sample'){
  const u=ease(f,.08,1);d=lerp(.54,.145,u);direction=unit(mix(initial,portrait,u));
  focus=[0,0,0];travel=0;
 }else if(stage==='brownian'){
  d=.145;direction=portrait;focus=[0,0,0];frame=Math.round(60*f);travel=0;
 }else if(stage==='speckle'){
  // Increase the standoff before the target leaves the cell. A linear sine
  // lift retains enough room at both ends for the tube and detector nose.
  travel=ease(f,.04,.7);const lift=Math.sin(Math.PI*travel);
  focus=[0,0,distance*travel];d=lerp(.145,.344,travel)+13.4*lift;
  direction=unit(mix(mix(portrait,normal,travel),[-1,.27,-.18],lift));
  frame=60+Math.round(48*fraction(f,.66,1));
 }else if(stage==='pairs'){
  const start=referenceFrame;frame=start+lag;
  pair=[intensityAt(start,...pixelP),intensityAt(frame,...pixelP)];
 }else if(stage==='shells'){
  frame=148+Math.round(48*f);scan=f*3;
 }else if(stage==='relax'||stage==='diffusion'){
  series=analysis().series;scan=3;
  if(stage==='relax')frame=196+lag;
  else {frame=236+Math.round(64*f);D=fitDiffusion(series.slice(0,zone+1));}
 }else return null;
 const particles=particlesAt(frame),zero=particlesAt(0);
 const msd=particles.reduce((v,[x,y],j)=>v+(x-zero[j][0])**2+(y-zero[j][1])**2,0)/count;
 const field=stage==='sample'?fieldAtP(frame,1+Math.floor(63*ease(f,.12,.96))):null;
 return {stage,f,focus,direction,distance:d,travel,frame,particles,msd,lag,zone,scan,pair,series,D,field};
}
