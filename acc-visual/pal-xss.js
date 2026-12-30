// PAL-XFEL hard-line, using the XSS 9 keV optics and time-resolved
// diffraction parameters in J. Synchrotron Rad. (2026), doi:10.1107/S1600577526007927.
// All coordinates in metres relative to HX1's last undulator exit.
import {TAU,unit,sub,add,mul,clamp,lerp,mix,pose,ease} from './pal-time.js';
const F=[1,0,0],Y=[0,1,0],H=[0,0,1],move=(p,d,h)=>add(p,mul(d,h));
const E=9,lambda=1.239841984/E,Si=.31356,bragg=Math.asin(lambda/(2*Si)),lift=.03;
const a=[58.84,0,0],b=[a[0]+lift/Math.tan(2*bragg),lift,0],tilt=unit(sub(b,a));
const C=90.34,crl=C-8.1,P=[C,lift,0],NCI=106.68;
export function xssPort(x){
 return [x,lift*clamp((x-a[0])/(b[0]-a[0])),0];
}
export const xssAxis=x=>x>=a[0]&&x<b[0]?tilt:F;
// 0.314 Å⁻¹ is the reported q_z centre. This reduced geometry takes
// the projection to define the nominal reflection in a vertical plane.
const G=3.14,theta=Math.asin(G*lambda/(2*TAU)),D=[Math.cos(2*theta),Math.sin(2*theta),0];
const U=unit(sub(D,F)),V=[-D[1],D[0],0],N=mul(D,-1),L=1.3,pitch=.000075,screen=move(P,D,L);
export const xssWorld=([x,y,z])=>[x+912.05,y,z-.125],xssDirection=p=>[...p];
export const screenAt=(x,y)=>move(move(screen,H,x*pitch),V,y*pitch);
export const atCrystal=(x,y)=>move(move(P,H,x*1e-9),U,y*1e-9);
export const delays=[0,30,80,130];
export const pulseBand=w=>Math.exp(-4*Math.LN2*(w/.50)**2),dcm=w=>Math.exp(-4*Math.LN2*(w/1.22)**2);
export const width=(x,j)=>{
 const w=j?10.34:9.35;
 return Math.hypot(w,(C-x)*(j?16:13));
};
// Scalar Fraunhofer approximation on the tangent detector plane. A 64²
// detector crop determines the object sampling by discrete Fourier duality.
const n=64,N2=n*n,half=n/2,dx=lambda*L/(pitch*n),dq=TAU/(n*dx);
const grid=Array.from({length:N2},(_,j)=>[j%n-half,Math.floor(j/n)-half]);
const site=(x,y)=>(y+half)*n+x+half;
const support=grid.map(([u,v])=>{
 const x=u*dx/243,y=v*dx/237;
 return Math.abs(x)<1&&Math.abs(y)<1&&x+.83*y<1.18&&.6*x-y<1.23&&x+.46*y> -1.26&&y-.43*x<1.13;
});
const indices=support.flatMap((ok,i)=>ok?[i]:[]);
const eps=[0,-.00143,.00089,.00016];
export function displacement(x,y,f){
 const patch=Math.exp(-((x-63)**2+(y+58)**2)/14600)-.254;
 return eps[f]*(y+55*patch+18*Math.sin(x/85)*Math.cos(y/96));
}
const reverse=Array.from({length:n},(_,x)=>{
 let v=0;for(let i=n;i>1;i/=2){v=2*v+(x&1);x>>=1;}return v;
});
const co=reverse.map((_,j)=>Math.cos(TAU*j/n)),si=reverse.map((_,j)=>Math.sin(TAU*j/n));
function axis(re,im,start,stride,sign){
 for(let j=0;j<n;j++)if(j<reverse[j]){
  const a=start+j*stride,b=start+reverse[j]*stride;
  let t=re[a];re[a]=re[b];re[b]=t;t=im[a];im[a]=im[b];im[b]=t;
 }
 for(let k=1;k<n;k*=2)for(let u=0;u<k;u++){
  const h=u*n/(2*k),c=co[h],s=si[h]*sign;
  for(let j=u;j<n;j+=2*k){
   const a=start+j*stride,b=a+k*stride,x=c*re[b]-s*im[b],y=s*re[b]+c*im[b];
   re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y;
  }
 }
}
export function transform(re,im,inverse=false){
 // Checkerboards centre both domains without exchanging array quadrants.
 for(let j=0;j<N2;j++)if((j^Math.floor(j/n))&1){re[j]=-re[j];im[j]=-im[j];}
 const sign=inverse?1:-1;
 for(let k=0;k<n;k++)axis(re,im,k*n,1,sign);
 for(let k=0;k<n;k++)axis(re,im,k,n,sign);
 for(let j=0;j<N2;j++){const a=((j^Math.floor(j/n))&1)?-1/n:1/n;re[j]*=a;im[j]*=a;}
}
const cache=[];
export function diffraction(f){
 if(cache[f])return cache[f];
 const re=new Float64Array(N2),im=new Float64Array(N2),truth=new Float64Array(N2);
 for(const j of indices){
  const x=grid[j][0]*dx,y=grid[j][1]*dx;
  const t=displacement(x,y,f),phase=-G*t,A=.88-.13*(x*x+y*y)/1.2e5+.038*Math.sin(.019*x);
  truth[j]=t;re[j]=A*Math.cos(phase);im[j]=A*Math.sin(phase);
 }
 transform(re,im);
 const I=new Float64Array(N2),row=new Float64Array(n);
 let sy=0,sum=0,peak=0;
 for(let j=0;j<N2;j++){
  const z=re[j]**2+im[j]**2;I[j]=z;
  const [u,v]=grid[j];row[v+half]+=z;
  if(Math.abs(u)<=9&&Math.abs(v)<=9){sy+=v*z;sum+=z;}
  peak=Math.max(z,peak);
 }
 const center=sy/sum,shift=center*dq/Math.cos(theta);
 return cache[f]={f,I,row,truth,peak,center,shift,strain:-shift/G};
}
// Alternating projections. Inference only sees the intensity, an assumed
// faceted support and the peak centroid. No object phases are passed in.
export function reconstruct(I,center,passes=36){
 const re=new Float64Array(N2),im=new Float64Array(N2),A=I.map(Math.sqrt);
 for(const j of indices){
  const v=.35*center*dq*grid[j][1]*dx;
  re[j]=.82*Math.cos(v);im[j]=.82*Math.sin(v);
 }
 const history=[],sum=I.reduce((a,v)=>a+v,0);
 for(let k=0;k<=passes;k++){
  const phase=new Float32Array(N2),amp=new Float32Array(N2),u=new Float32Array(N2);
  let r=0,i=0;
  for(const j of indices){r+=re[j];i+=im[j];}
  const phi=Math.atan2(i,r);
  for(const j of indices){
   const a=Math.atan2(im[j],re[j])-phi;
   phase[j]=Math.atan2(Math.sin(a),Math.cos(a));u[j]=-phase[j]/G;
   amp[j]=Math.hypot(re[j],im[j]);
  }
  transform(re,im);
  let residual=0;
  for(let j=0;j<N2;j++){
   const m=Math.sqrt(re[j]**2+im[j]**2),k=A[j]/(m||1);
   residual+=(m-A[j])**2;re[j]*=k;im[j]*=k;
  }
  history.push({phase,amp,u,error:Math.sqrt(residual/sum)});
  if(k===passes)break;
  transform(re,im,true);
  for(let j=0;j<N2;j++)if(!support[j])re[j]=im[j]=0;
 }
 return history;
}
const solved=[];
export const retrieve=f=>solved[f]??=(reconstruct(diffraction(f).I,diffraction(f).center));
export const XSS={F,H,Y,E,lambda,Si,bragg,lift,a,b,tilt,C,P,NCI,crl,G,theta,D,U,N,V,L,pitch,screen,
 n,grid,support,indices,dx,dq,site,eps};
export const xssStages=["xsPulse","xsYag","xsBpm","xsMirrors","xsBragg","xsOffset","xsBandwidth","xsNormalise","xsLens","xsFocus","xsPosition","xsHuber","xsOverlap","xsDelay","xsPump","xsLattice","xsProbe","xsInterference","xsFlight","xsJungfrau","xsPixels","xsReference","xsContract","xsExpand","xsRelax","xsPeak","xsModulus","xsSupport","xsIterations","xsPhase","xsDisplacement","xsStrain","xsSequence"];

export function imageTint(value){
 const palette=[[6,22,56],[31,70,140],[6,154,180],[92,214,170],[247,182,51],[255,249,212]];
 const x=clamp(value)*5,j=Math.min(4,Math.floor(x));
 return mix(palette[j],palette[j+1],x-j).map(Math.round);
}
export function diverging(value){
 return mix([244,250,245],value<0?[14,98,189]:[216,73,29],clamp(Math.abs(value))).map(Math.round);
}
export function gradient(u,j){
 const up=support[j+n]?j+n:j,down=support[j-n]?j-n:j;
 return (u[up]-u[down])/(dx*(up-down)/n||1);
}
const entry=unit([-.26,.79,1]),side=unit([-.11,.22,1]),above=unit([-.14,.96,.28]),
 east=unit([.23,.23,1]),corner=unit([-.65,.57,.69]),flat=unit([-.04,.016,1]),
 oblique=unit([-.91,.27,.45]),face=unit([-.96,.15,.13]),lens=unit([-.58,.08,.85]);
const end=C+L,rails=[
 [4,2.2,entry],[27,3,side],[39.88,.57,corner],[54.51,1.17,east],
 [58.74,.78,side],[58.865,.241,flat],[59.01,.266,flat],
 [66.5,.84,side],[82.081,.89,corner],[82.47,.71,side],
 [89.87,.96,above],[C,.69,corner],[C,.275,side],[C,.005,oblique],[C,.000293,side],
 [C,.0000035,corner],[C,.00000148,face],[C,.0000028,flat],[C,.0013,side],
 [end,.13,side],[end,.00165,N],[end,.00136,N],[end,.0121,N],
 [end,.0121,N],[end,.0121,N],[end,.0121,N],[end,.0121,N],
 [end,.0123,N],[end,.0123,N],[end,.0123,N],[end,.0123,N],[end,.0123,N],
 [end,.0123,N],[end,.0246,N]
];
const knots={
 0:[[.32,9.6,4.7],[.59,18,9.53]],1:[[.19,29,.474],[.66,35.1,5.81]],
 2:[[.19,40,.094,oblique],[.54,46.41,6.81],[.76,52,2.71]],
 3:[[.31,55.5,1.63],[.67,57.41,2.66]],
 4:[[.42,a[0],.294,flat]],5:[[.42,b[0],.217,flat]],
 6:[[.3,60.5,1.66],[.63,63.75,3.9]],
 7:[[.21,67,.122,corner],[.59,74.4,7.9]],
 8:[[.48,crl,.043,lens],[.67,crl+.02,.151]],
 9:[[.28,84.6,4.1],[.54,87.94,2.93],[.75,89.21,.45]],
 10:[[.53,C-.13,.75]],11:[[.48,C,.433,east]],
 12:[[.45,C,.045,corner]],13:[[.47,C,.00112,side]],
 14:[[.4,C,.000058],[.64,C,.000019]],
 16:[[.36,C,.0000017,lens]],17:[[.42,C,.000016],[.68,C,.000092]],
 18:[[.17,C+.0017,.017],[.39,C+.18,.71],[.61,C+.8,1.14],[.84,C+1.23,.443]],
 19:[[.15,end,.074,unit([-.32,.29,1])],[.46,end,.0045,oblique],[.69,end,.00187,N]],
 20:[[.48,end,.00151,N]],21:[[.44,end,.0068]],32:[[.20,end,.0246,N]]
};
// A row-resolved time slice of detector charge integration, illustrated
// with 13×9 central bins. Values are relative to the strongest pixel.
export const exposure=(i,f)=>i===19?ease(f,.38,.87):i>=20?1:0;
export function integratedPixel(frame,x,y,fraction=1){
 const d=diffraction(frame);
 return fraction*d.I[site(x,y)]/d.peak;
}
export const xssEntry={focus:xssPort(4),direction:entry,distance:2.2};
export const xssEnd={focus:screen,direction:N,distance:.0246};
export function xssState(stage,f){
 const i=xssStages.indexOf(stage);
 if(i<0)return null;
 f=clamp(f);const t=ease(f),A=rails[i],B=rails[i+1];
 const keys=[[0,...A],...(knots[i]||[]),[1,...B]];
 const cam=pose(f,keys.map(([w,x,d,u])=>[w,[x,0,0],Math.log(d),u||unit(mix(A[2],B[2],w))]));
 const x=cam.focus[0],distance=Math.exp(cam.distance),point=x<=C?xssPort(x):move(P,D,x-C);
 const step=i<22?0:i<=24?i-21:i===25||i===32?Math.min(3,Math.floor(f*4)):1;
 const frame=i>=14&&i<21?1:step;
 const pass=i<28?0:i===28?Math.round(36*t):36;
 const delay=i===13?30*t:delays[frame],strain=i===14?.16*ease(f,.42,.98):i===15?.16+.84*ease(f,.05,.94):i>=16&&i<21?1:0;
 const u=i===13?0:i===14?ease(f,.02,.37):i>=15?1:0;
 const probe=i===16?ease(f,.07,.78):i>16?1:0;
 return {stage,i,f,t,s:x,point,focus:point,distance,direction:cam.direction,
  frame,pass,delay,strain,exposure:exposure(i,f),pump:u,probe,
  photonShift:(t-.5)*3.6,lensWidth:width(x,0),lensHeight:width(x,1),
  centroid:diffraction(frame).center};
}
