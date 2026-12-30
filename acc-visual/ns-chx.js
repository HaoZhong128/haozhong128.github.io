// NSLS-II CHX. Nominal stations and thin-optics example, in metres. Local
// x follows the 11-ID tangent, y is vertical, z points into the ring.
// Configuration after J. Synchrotron Rad. 31 (2024) 517–526, Fig. 1 & §3.
import {unit,sub,add,mul,rad,TAU,ease,lerp,pose,mix,clamp} from './ns-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],step=(p,d,h)=>add(p,mul(d,h));
const turn=(a,b,d)=>add(mul(a,Math.cos(d)),mul(b,Math.sin(d)));
const energy=9.65,lambda=1.239841984/energy,spacing=.31356,bragg=Math.asin(lambda/(2*spacing));
const graze=.00314,F=turn(X,Z,-2*graze),H=[-F[2],0,F[0]],N=mul(F,-1),bend=turn(F,Y,2*bragg);
const sample=48.7,flight=16.715,end=sample+flight,mirrors=[];
const at=(id,s,out,L)=>{
 const prev=mirrors.at(-1),d=prev?.out||X,p=step(prev?.p||[0,0,0],d,s-(prev?.s||0));
 const q={id,s,L,p,d,out,t:unit(add(d,out)),n:unit(sub(out,d))};mirrors.push(q);return q;
};
at('HDM',27.4,F,.94);at('Si1',31.55,bend,.047);at('Si2',31.60,F,.047);
function last(s){for(let j=2;j>=0;j--)if(s>=mirrors[j].s)return mirrors[j];}
export function chxPort(s){const k=last(s);return k?step(k.p,k.out,s-k.s):[s,0,0];}
export const chxPath={C:sample,end,mirrors,at:chxPort,dir:s=>last(s)?.out||X};
const P=chxPort(sample),screen=chxPort(end);
const apertures=[['WBS',20.5,600,1000],['PBS',29.9,600,1200],['MBS',34.3,100,400],['PKS',44.6,200,100],['PSS',48,29,29]];
const curvature=[1.5,.5,.5,.5,.5,.5,.5,.5]; // mm
const fV=35.4*12.6/48,fH=45*3/48,delta=1/(2*fV*curvature.reduce((u,r)=>u+1000/r,0));
export function focusAfter(n){return 1/(2*delta*curvature.slice(0,n).reduce((u,r)=>u+1000/r,0)-1/35.4);}
export function halfWidth(s,j){ // accepted fan, illustrative µm
 const lens=j?35.4:45,angle=j?4.52:1.25;
 if(s<lens)return angle*s;
 if(s<=48)return lerp(angle*lens,4,clamp((s-lens)/(48-lens)));
 return 4+(s-48)/.7;
}
export const braggAt=E=>Math.asin(1.239841984/(E*2*spacing));
const temp=297.15,viscosity=.000929,radius=.125,dt=.0001;
const D=1.380649e-23*temp/(3*TAU*viscosity*radius*1e-6)*1e12; // µm²/s
const sigma=Math.sqrt(2*D*dt),pixel=75e-6,size=52,frames=168;
let seed=204711;
const random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
const normal=()=>Math.sqrt(-2*Math.log(random()))*Math.cos(TAU*random());
const initial=Array.from({length:size},()=>[(random()-.5)*8.4,(random()-.5)*8.4,(random()-.5)*2]);
export const motion=[initial];
for(let j=1;j<frames;j++)motion.push(motion.at(-1).map(p=>p.map(x=>x+sigma*normal())));
const measuredMSD=motion.map(row=>row.reduce((u,p,j)=>u+sub(p,initial[j]).reduce((a,x)=>a+x*x,0),0)/size);
export const atSample=(x,y,z)=>step(step(step(P,H,x*1e-6),Y,y*1e-6),F,z*1e-6);
export function particleAt(t,j){
 const u=clamp(t,0,frames-1),i=Math.min(frames-2,Math.floor(u));
 return atSample(...mix(motion[i][j],motion[i+1][j],u-i));
}
export const onScreen=(x,y)=>step(step(screen,H,x*pixel),Y,y*pixel);
export const qAt=r=>2*TAU*1e3/lambda*Math.sin(.5*Math.atan(r*pixel/flight));
export const form=q=>{
 const x=radius*q;
 return Math.abs(x)<1e-3?1:(3*(Math.sin(x)-x*Math.cos(x))/x**3)**2;
};
const contrast=.61;
// Single scattering, projected positions, coherent term plus an incoherent
// background to model finite contrast. Detector coordinates in pixel pitches.
export function amplitude(row,qx,qy){
 let re=0,im=0;
 for(let j=0;j<row.length;j++){
  const u=qx*row[j][0]+qy*row[j][1];re+=Math.cos(u);im+=Math.sin(u);
 }
 return {re,im,I:1-contrast+contrast*(re*re+im*im)/row.length};
}
export function intensity(frame,x,y){
 const r=Math.hypot(x,y),q=qAt(r),k=q/(r||1);
 return form(q)*amplitude(motion[frame],x*k,y*k).I;
}
const beamstop=8,pitch=2,grid=175;
const cache=new Map(),projection=new Float32Array(grid*grid);
const midpoint=(grid-1)/2;
for(let i=0;i<=Math.floor(grid*grid/2);i++){
 const r=Math.hypot(i%grid-midpoint,Math.floor(i/grid)-midpoint)*pitch;
 projection[i]=projection[grid*grid-1-i]=r<beamstop?0:form(qAt(r));
}
const angularCache=[];
function factors(frame){
 if(angularCache[frame])return angularCache[frame];
 const row=motion[frame],stride=grid*size,mid=midpoint*size,k=qAt(1)*pitch;
 const C=new Float32Array(stride*4);
 for(let j=0;j<size;j++)for(let a=0;a<2;a++){
  const u=k*row[j][a],v=mid+j+2*a*stride;let x=1,y=0;
  const c=Math.cos(u),s=Math.sin(u);
  for(let n=0;n<=midpoint;n++){
   const h=n*size;
   C[v+h]=C[v-h]=x;
   C[v+stride+h]=y;C[v+stride-h]=-y;
   const t=x*c-y*s;y=x*s+y*c;x=t;
  }
 }
 return angularCache[frame]=C;
}
function signal(C,x,y){
 const ix=x+grid*y;
 if(!projection[ix])return 0;
 const stride=grid*size;
 let a=0,b=0;
 for(let j=0;j<size;j++){
  const u=size*x+j,v=size*y+j;
  a+=C[u]*C[2*stride+v]-C[stride+u]*C[3*stride+v];
  b+=C[stride+u]*C[2*stride+v]+C[u]*C[3*stride+v];
 }
 return projection[ix]*(1-contrast+contrast*(a*a+b*b)/size);
}
// The image and the correlation rings evaluate the same particles, form
// factor and phases. Separable paraxial phases accelerate the live image.
export function detectorFrame(frame){
 if(cache.has(frame))return cache.get(frame);
 const C=factors(frame),buf=new Float32Array(grid*grid);
 for(let y=0;y<=midpoint;y++)for(let x=0;x<grid;x++){
  const i=x+y*grid;
  buf[i]=buf[grid*grid-1-i]=signal(C,x,y);
 }
 cache.set(frame,buf);if(cache.size>14)cache.delete(cache.keys().next().value);
 return buf;
}
const bandPixels=[48,72,96,124],maxLag=55;
export const qBands=bandPixels.map(r=>({r,q:qAt(r)}));
const seriesCache=[];
function fitRate(g2){
 // Least squares in intensity space. For each rate profile out the
 // contrast analytically. Do not initialize or constrain by the true D.
 function fit(k){
  let b=0,n=0;
  for(let i=0;i<g2.length;i++){const y=Math.exp(-2*k*dt*i);b+=(g2[i]-1)*y;n+=y*y;}
  const beta=b/n;let err=0;
  for(let i=0;i<g2.length;i++)err+=(g2[i]-1-beta*Math.exp(-2*k*dt*i))**2;
  return {rate:k,beta,err};
 }
 let a=1,b=4500;
 for(let j=0;j<37;j++){
  const lo=(2*a+b)/3,hi=(a+2*b)/3;
  if(fit(lo).err<fit(hi).err)b=hi;else a=lo;
 }
 return fit((a+b)/2);
}
export function analyse(i){
 if(seriesCache[i])return seriesCache[i];
 const {r,q}=qBands[i];
 // A half-circle avoids counting conjugate Fourier samples twice.
 // Enumerate actual pixel centres in a one-sample-wide half annulus.
 // Rounding uniformly spaced polar angles gave some pixels double weight.
 const px=[];
 for(let y=0;y<=r;y+=pitch)for(let x=-r;x<=r;x+=pitch){
  if(!y&&x<=0)continue;
  if(Math.abs(Math.hypot(x,y)-r)<pitch/2)px.push([x,y]);
 }
 const angle=([x,y])=>Math.atan2(y,x)*180/Math.PI;
 px.sort((a,b)=>angle(a)-angle(b));
 const count=px.length,azimuth=px.map(angle);
 const speckles=motion.map((row,t)=>{
  const table=factors(t);
  return px.map(([x,y])=>signal(table,midpoint+x/pitch,midpoint+y/pitch));
 });
 const scaled=speckles.map(row=>{
  const mean=row.reduce((u,v)=>u+v,0)/count;
  return row.map(v=>v/mean);
 });
 const C=Array.from({length:frames},()=>new Float64Array(frames));
 for(let k=0;k<frames;k++)for(let j=k;j<frames;j++){
  let a=0;
  for(let u=0;u<count;u++)a+=scaled[k][u]*scaled[j][u];
  C[k][j]=C[j][k]=a/count;
 }
 const g2=Array.from({length:maxLag+1},(_,n)=>{
  let a=0;for(let j=0;j<frames-n;j++)a+=C[j][j+n];
  return a/(frames-n);
 });
 return seriesCache[i]={i,r,q,px,azimuth,speckles,C,g2,...fitRate(g2)};
}
export function diffusion(n=4){
 let num=0,den=0;
 for(let i=0;i<n;i++){const a=analyse(i);num+=a.q*a.q*a.rate;den+=a.q**4;}
 return num/den;
}
export const CHX={P,F,H,N,Y,screen,energy,spacing,lambda,bragg,graze,mirrors,apertures,fV,fH,curvature,delta,
 sample,flight,end,pixel,grid,pitch,beamstop,frames,size,temp,viscosity,radius,sigma,D,dt,measuredMSD,maxLag};
export const chxStages=["cxFront","cxSource","cxSlit","cxMirror","cxPink","cxCrystal","cxBragg","cxFilter","cxCoherent","cxCRL","cxStack","cxPKS","cxKino","cxWaist","cxPinhole","cxSample","cxWater","cxBrownian","cxField","cxInterfere","cxScatter","cxBeamstop","cxPixel","cxSpeckle","cxTime","cxAnnulus","cxTwoTime","cxLag","cxDecay","cxScale","cxDiffusion"];

const entry=unit([-.26,.79,1]),east=unit([-.27,.28,1]),above=unit([.06,1,.14]),
 west=unit([-.17,.42,-1]),north=unit([-.09,.09,-1]),flat=unit([-.09,.12,1]),
 corner=unit([-.75,.48,.71]),slant=unit([-.9,.1,.3]),close=unit([-.98,.08,.14]);
const rails=[
 [4,2.2,entry],[14,3.36,east],[20.45,.37,corner],[27.06,.95,west],
 [29.75,.55,west],[31.46,.27,north],[31.57,.128,north],[31.69,.321,west],
 [34.3,.018,corner],[35.343,.13,east],[35.366,.055,east],[35.46,.184,east],
 [44.925,.22,above],[45.04,.093,above],[47.94,.283,east],[48.059,.25,corner],
 [sample,.0037,corner],[sample,.000022,close],[sample,.000020,close],[sample,.000022,corner],
 [sample,.000024,east],[end-.131,.176,east],[end,.057,slant],[end,.000897,N],
 [end,.039,N],[end,.042,N],[end,.044,N],[end,.048,N],[end,.048,N],
 [end,.048,N],[end,.047,N],[end,.061,close]
];
const via={
 0:[[.53,9.1,4.1]],1:[[.54,18,2.94]],
 2:[[.28,20.5,.039,corner],[.45,20.606,.336,above],[.73,24.2,3.1,west]],
 3:[[.37,27.4,.95,unit([.01,.96,-.28])],[.72,28.64,1.69]],
 4:[[.22,29.9,.036],[.67,30.65,1.39]],
 5:[[.49,31.55,.117,north]],6:[[.26,31.592,.116,unit([.04,-.11,-1])],[.53,31.603,.11,unit([.03,-.12,-1])]],
 7:[[.28,32.53,2.07,above],[.6,34.15,.73],[.84,34.3,.098]],
 8:[[.22,34.3,.012],[.58,34.69,.97]],
 9:[[.55,35.358,.021,east]],10:[[.54,35.4,.152]],
 11:[[.31,39.78,5.93],[.54,43,2.26],[.75,44.6,.019,corner]],
 12:[[.36,45,.0032,unit([-.26,1,.16])],[.67,45,.0027,unit([.22,1,.12])]],
 13:[[.44,46.41,1.9],[.71,47.52,1.15]],
 14:[[.34,48,.00057,close],[.54,48,.000135,unit([-.998,.04,.035])],[.71,48,.000156,unit([-.994,.01,.085])]],
 15:[[.36,48.44,.71],[.65,sample,.21]],
 16:[[.44,sample,.000128]],20:[[.15,sample,.006],[.26,48.79,.49],[.49,53.95,6.63],[.69,61.82,5.3],[.83,64.9,1.12]],
 21:[[.35,end-.104,.023,flat],[.62,end-.066,.216,corner]],
 22:[[.37,end,.013,close],[.68,end,.0024,N]],23:[[.34,end,.003,N],[.76,end,.029,N]]
};
function camera(j){const [s,distance,direction]=rails[j];return {focus:chxPort(s),distance,direction};}
export const chxEntry=camera(0),chxEnd=camera(chxStages.length);
export function chxState(stage,f){
 const i=chxStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),A=rails[i],B=rails[i+1];
 const keys=[[0,...A],...(via[i]||[]),[1,...B]];
 const cam=pose(f,keys.map(([w,s,d,u])=>[w,[s,0,0],Math.log(d),u||unit(mix(A[2],B[2],w))]));
 const s=cam.focus[0],distance=Math.exp(cam.distance),point=chxPort(s);
 const a=i===22?ease(f,.01,.55):i===23?1-ease(f,.19,.76):0;
 const focus=step(point,H,a*pixel*48);
 const time=i<17?0:i===17?(frames-1)*t:i<24?frames-1:i===24?(frames-1)*f:i===25?(frames-1)*t:i===30?(frames-1)*t:frames-1;
 const band=i<28?0:Math.min(3,Math.floor(f*4));
 const lag=i===26?0:i===27?Math.round(maxLag*t):i===28?Math.round(maxLag*(f*4-band)):maxLag;
 return {stage,i,f,t,s,focus,distance,direction:cam.direction,point,frame:Math.round(time),time,band,lag,
  horizontal:2*halfWidth(Math.min(s,sample),0),vertical:2*halfWidth(Math.min(s,sample),1),
  count:i<9?0:i===9?1:i===10?Math.max(1,Math.min(8,Math.floor((s-35.352)/.012)+1)):8,
  theta:i===5?braggAt(lerp(9.12,10.18,t)):bragg};
}

export function tone(x){
 const ramp=[[7,23,52],[18,77,138],[22,172,177],[157,230,179],[255,212,94],[255,253,220]];
 const n=clamp(x)*5,k=Math.min(4,Math.floor(n));
 return mix(ramp[k],ramp[k+1],n-k).map(Math.round);
}
export const pixelTone=x=>tone(Math.log(1+x*10)/Math.log(34));
export const timeTone=x=>tone((x-.86)/.64);
export const sampleSite=48;
export function phasors(frame,k=sampleSite){
 const q=qAt(k);
 let re=0,im=0;
 return [[0,0],...motion[frame].map(([x])=>[re+=Math.cos(q*x),im+=Math.sin(q*x)])];
}

