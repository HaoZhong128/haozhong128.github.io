// SOLEIL · DESIRS · wavefront-division VUV Fourier-transform spectroscopy.
import {TAU,rad,unit,add,sub,mul,mix,ease,clamp,pose,lerp} from './soleil-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],shift=(p,d,l)=>add(p,mul(d,l));
export const dot=(a,b)=>a.reduce((v,x,j)=>v+x*b[j],0);
const turn=a=>[Math.cos(rad*a),0,Math.sin(rad*a)],mirrors=[];
function node(id,s,out){
 const last=mirrors.at(-1),d=last?.out||X,p=shift(last?.p||[0,0,0],d,s-(last?.s||0));
 const t=unit(add(d,out)),n=unit(sub(out,d)),m={id,s,p,d,t,n,out};
 mirrors.push(m);return m;
}
const m1=node('M1',20.3,turn(-40)),m2=node('M2',20.44,X),mtf=node('MTF',42.7,turn(-40));
const D=mtf.out,H=[D[2],0,-D[0]],V=Y;
const monitor=26.8,filter=28.5,aperture=33.4,cell=44,slit=45.1,roof=46.4,C=47.7;
const span=.030,one=roof-span/2,two=roof+span/2,returnLength=C-two;
const previous=s=>{for(let j=2;j>=0;j--)if(s>=mirrors[j].s)return mirrors[j];};
function forward(s){
 const m=previous(s);return m?shift(m.p,m.out,s-m.s):[s,0,0];
}
const at=forward(one),after=shift(at,H,span),P=shift(after,D,-returnLength);
export function endPort(s){
 if(s<=one)return forward(s);
 return s<=two?shift(at,H,s-one):shift(after,D,two-s);
}
export const endPath={C,end:C,mirrors,at:endPort,dir:s=>s<one?previous(s)?.out||X:s<two?H:mul(D,-1)};
export const endWorld=p=>[...p],endDirection=p=>[...p];
const gap=.0001,sep=.00032;
const tilt=.5*Math.atan(sep/(returnLength+.5*span));
const levels=[-sep*.5,sep*.5],sensor=shift(P,V,levels[0]),beam=(s,y)=>shift(endPort(s),V,y);
export const rotate=(a,b,q)=>add(mul(a,Math.cos(q)),mul(b,Math.sin(q)));
// Mobile lower roof, fixed tilted upper roof. Each surface normal bisects incoming and outgoing rays.
export function arm(fixed,move=0){
 const a=fixed?tilt:0,along=rotate(D,V,a),x=fixed?0:move;
 const dir1=unit(sub(H,along)),dir2=unit(add(H,along));
 const reflected=(d,n)=>add(d,mul(n,-2*dot(d,n)));
 const t=reflected(D,dir1),out=reflected(t,dir2);
 const start=beam(slit,levels[fixed?1:0]),first=shift(beam(one,levels[fixed?1:0]),D,x);
 const last=shift(first,t,span/dot(t,H));
 const end=shift(last,out,dot(sub(sensor,last),D)/dot(D,out));
 return {fixed,x,t,out,start,first,last,end,n1:dir1,n2:dir2,along,points:[start,first,last,end]};
}
const axis=shift(mix(at,after,.5),D,span/2);
const mobileBack=shift(shift(axis,D,.011),V,-.008);
const laserBase=shift(mobileBack,D,.064);
export const ribs=[[43.48,.0075,.0045],[43.88,.007,.004],[44.12,.007,.004],[44.52,.006,.002]];
export const DS={X,Y,Z,D,H,V,P,mirrors,m1,m2,mtf,C,monitor,filter,aperture,cell,slit,roof,one,two,at,after,span,gap,axis,tilt,mobileBack,laserBase,sensor,levels};
// Table 1 of Niu et al., J. Mol. Spectrosc. 315 (2015), J'=1 e parity. Select only R(0).
export const features=[100819.84,101454.460,102154.82];
const base=1e5,fwhm=.07*base,lambda=1e7/base,E=1239.841984/lambda;
const N=32768,n=N/2,p=11,nyquist=172752,dx=1/(2*nyquist),ds=nyquist/n,maxOpd=n*dx;
export const sampling={base,lambda,E,fwhm,N,n,p,nyquist,dx,ds,maxOpd};
// A rectangular detector slit averages the spatial fringes. At 100 nm the
// geometrical fringe pitch is approximately 406 μm, wider than the 50 μm slit.
export const slitHeight=50e-6;
export const fringePitch=x=>.01/(x*Math.sin(2*tilt));
export function visibility(x){
 const z=Math.PI*slitHeight/fringePitch(x);
 return Math.abs(z)<1e-10?1:Math.sin(z)/z;
}
export const verticalSize=x=>x<m2.s?.0057*x/m2.s:x<filter?.0003+.0054*(filter-x)/(filter-m2.s):
 x<mtf.s?.0003+.0036*(x-filter)/(mtf.s-filter):.0004+.0035*(slit-x)/(slit-mtf.s);
export const source=x=>Math.exp(-4*Math.LN2*((x-base)/fwhm)**2);
export const depth=x=>features.reduce((s,z,j)=>s+[.49,.82,.61][j]*Math.exp(-.5*((x-z)/24)**2),0);
export const transmission=x=>Math.exp(-depth(x));
// Real part of an unnormalised FFT. The spectra and zero-phase interferograms are even.
export function cosine(input){
 const re=Float64Array.from(input),len=re.length,im=new Float64Array(len);
 if(len<2||(len&(len-1)))throw Error('FFT needs a power of two');
 for(let i=1,j=0;i<len;i++){
  let bit=len>>1;while(j&bit){j^=bit;bit>>=1;}j^=bit;
  if(i<j){const a=re[j];re[j]=re[i];re[i]=a;}
 }
 for(let step=2;step<=len;step*=2){
  const q=step/2,cr=Math.cos(TAU/step),si=-Math.sin(TAU/step);
  for(let lo=0;lo<len;lo+=step){
   let c=1,s=0;
   for(let j=lo;j<lo+q;j++){
    const k=j+q,ar=c*re[k]-s*im[k],ai=s*re[k]+c*im[k];
    re[k]=re[j]-ar;im[k]=im[j]-ai;re[j]+=ar;im[j]+=ai;
    const z=c*cr-s*si;s=s*cr+c*si;c=z;
   }
  }
 }
 return re;
}
export function synthesize(sample=true){
 let sum=0;
 const spectrum=Float64Array.from({length:N},(_,j)=>{
  const x=Math.min(j,N-j)*ds;
  const flux=source(x)*(sample?transmission(x):1);sum+=flux;return flux*visibility(x);
 });
 const fringe=cosine(spectrum);
 const dc=sum/N,offset=.0037,detector=new Float64Array(n+1);
 for(let j=0;j<=n;j++){
  const volts=offset+dc+fringe[j]/N;
  detector[j]=Math.round(volts*1e8+.7*Math.sin(1.16*j+(sample?1:0)))/1e8;
 }
 return {dc,offset,detector};
}
export function recover(measurement,limit=n){
 const {dc,offset,detector}=measurement;
 const signal=Float64Array.from({length:N},(_,j)=>{
  const u=Math.min(j,N-j);
  return u<=limit?detector[u]-offset-dc:0;
 });
 const spectrum=cosine(signal);
 for(let k=0;k<N;k++)spectrum[k]/=visibility(ds*Math.min(k,N-k));
 return {signal,spectrum};
}
export function locate(arr){
 const out=[];
 for(let j=Math.ceil(100400/ds);j<Math.floor(102500/ds);j++){
  const a=arr[j-1],b=arr[j],c=arr[j+1];
  if(b>.18&&b>a&&b>=c){
   const d=.5*Math.log(a/c)/Math.log(a*c/(b*b));
   out.push({x:(j+d)*ds,y:b,index:j});
  }
 }
 return out;
}
let packet;
export function result(){
 if(packet)return packet;
 const sample=synthesize(),reference=synthesize(false);
 const A=recover(sample),B=recover(reference),short=recover(sample,119),shortRef=recover(reference,119);
 const bands=Array.from({length:n+1},(_,j)=>B.spectrum[j]>.06?Math.max(.01,A.spectrum[j]/B.spectrum[j]):null);
 const shortTau=Array.from({length:n+1},(_,j)=>shortRef.spectrum[j]>.06&&short.spectrum[j]>0?-Math.log(short.spectrum[j]/shortRef.spectrum[j]):null);
 const tau=bands.map(t=>t===null?null:-Math.log(t));
 const lines=locate(tau);
 const gaps=lines.slice(1).map((l,j)=>l.x-lines[j].x);
 const tailLimit=Math.ceil(1e3*Math.max(...A.signal.slice(166,309).map(Math.abs))/reference.dc);
 packet={sample,reference,A,B,short,shortRef,shortTau,bands,tau,lines,gaps,tailLimit};return packet;
}
export const endStages=["dsBand","dsCopper","dsThermal","dsPair","dsMonitor","dsSuppress","dsAperture","dsTransfer","dsSwitch","dsChamber","dsTube","dsCell","dsAbsorb","dsTransmit","dsSlit","dsSpread","dsSplit","dsReference","dsMobile","dsDelay","dsLaser","dsSteps","dsRejoin","dsDiode","dsDark","dsFringe","dsCarrier","dsEnvelope","dsTail","dsScan","dsMirror","dsFT","dsDivide","dsLog","dsWindow","dsPosition","dsCompare","dsClose"];

const up=unit([-.26,.79,1]),over=unit([-.09,.98,.13]),side=unit([-.12,.44,1]);
const rim=unit(add(mul(H,-1),mul(V,.76))),tilted=unit(add(rim,mul(D,-.77))),endOn=unit(add(D,mul(V,.33)));
const face=unit(add(mul(D,-.92),mul(V,.35))),low=unit(add(mul(D,-1),mul(H,-.34)));
const control=shift(shift(mobileBack,D,.034),H,-.002);
const rails=[
 [6,2.2,up],[16.6,4.15,side],[20.158,.94,over],[20.376,.36,over],[23.8,3.16,over],
 [27.68,1.45,side],[29.67,2.08,over],[34,1.22,side],[42.31,1.6,over],[43.1,1.36,over],
 [43.42,1.44,rim],[43.919,.28,tilted],[44,.036,rim],[44,.022,rim],[44.89,.615,tilted],
 [45.1,.009,face],[46.33,.36,over],[at,.0028,low],[axis,.107,over],[axis,.108,over],
 [mobileBack,.029,rim],[control,.177,over],[axis,.148,over],[47.618,.239,rim],
 [sensor,.0019,endOn],[sensor,.013,endOn],[sensor,.00109,endOn],[sensor,.028,endOn],
 [sensor,.036,endOn],[sensor,.021,endOn],[sensor,.038,endOn],[sensor,.033,endOn],[sensor,.035,endOn],
 [sensor,.033,endOn],[sensor,.034,endOn],[sensor,.033,endOn],[sensor,.032,endOn],[sensor,.037,endOn],[sensor,.18,rim]
];
const vias={
 0:[[.44,9,7],[.83,14,6]],1:[[.46,19.53,1.4],[.72,19.97,.245,side]],
 2:[[.38,20.3,.227],[.75,20.34,.256]],3:[[.32,20.44,.255],[.64,21,.97]],
 4:[[.39,25.66,3.41],[.73,26.8,.455]],5:[[.46,28.5,1.73]],6:[[.38,31.72,3.39],[.78,33.4,.31]],
 7:[[.38,36,6.8],[.64,40.21,4.69]],8:[[.44,42.7,.594]],9:[[.5,43.36,2.71]],
 10:[[.29,43.54,.453],[.65,43.73,.95]],11:[[.46,44,.135]],13:[[.31,44.07,.218],[.69,44.49,.543]],
 14:[[.34,45.05,.176],[.72,45.1,.027]],15:[[.27,45.135,.234],[.63,45.78,1.57]],
 16:[[.31,at,.142],[.62,at,.024]],17:[[.42,at,.028]],19:[[.58,axis,.112]],
 20:[[.41,laserBase,.15]],22:[[.28,46.59,.67],[.61,47.173,1.18]],
 23:[[.24,47.689,.089],[.57,47.698,.012]],25:[[.52,sensor,.0041]],
 37:[[.6,sensor,.071]]
};
export const endEntry={focus:endPort(6),direction:up,distance:2.2};
export const endEnd={focus:sensor,direction:rim,distance:.18};
function camera(i,f){
 const A=rails[i],B=rails[i+1];
 const keys=[[0,...A],...(vias[i]||[]),[1,...B]].map(([t,p,d,u])=>[t,Array.isArray(p)?p:i<=15||i===22||i===23?[p,0,0]:endPort(p),Math.log(d),u||unit(mix(A[2],B[2],t))]);
 if(i===22)keys[0][1]=[roof,0,0];
 if(i===23)keys.at(-1)[1]=[C,0,0];
 const a=pose(f,keys),sc=i<=15||i===22||i===23;
 const s=sc?a.focus[0]:i>=24?C:roof;
 let focus=sc?endPort(s):a.focus;
 if(i===22)focus=mix(axis,focus,ease(f,0,.28));
 if(i===23)focus=mix(focus,sensor,ease(f,.57,1));
 return {s,point:focus,focus,distance:Math.exp(a.distance),direction:a.direction};
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);
 const t=ease(f),j=i===19?Math.round(n*t):i===20?Math.round(n*(1-t)):i===21?Math.round(33*Math.sin(Math.PI*t)):
  i===25?Math.round(13*t):i===26?Math.round(13+t*24):i===27?Math.round(37+t*142):
  i===28?Math.round(179+t*116):i===29?Math.round(295+(n-295)*t):i===30?Math.round(n*(1-t)):0;
 const opd=j*dx,move=opd*.005,cam=camera(i,f);
 const k=i>=35?Math.min(2,Math.floor(3*f)):i===12?Math.min(2,Math.floor(3*f)):1;
 const pos=i===31?lerp(91500,108500,t):i>=32&&i<=34?lerp(100500,102500,t):features[k];
 const data=result();
 return {stage,i,f,t,...cam,data,j,opd,move,k,pos,bin:Math.round(pos/ds),volts:data.sample.detector[j]};
}
