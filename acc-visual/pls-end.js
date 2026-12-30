// Pohang PLS-II 9A · SI units for physical coordinates, nm for the film.
import {TAU,rad,unit,sub,add,mul,mix,clamp,ease,lerp,pose} from './pls-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],shift=(p,d,h)=>add(p,mul(d,h));
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
const turn=(v,w,a)=>add(mul(v,Math.cos(a)),mul(w,Math.sin(a)));
const E=11.08,lambda=1.239841984/E,k=TAU/lambda,d111=.31356,bragg=Math.asin(lambda/(2*d111));
const angle=.0026,mirrors=[];
function optic(label,s,out){
 const m=mirrors.at(-1),v=m?.out||X;
 const p=shift(m?.p||[0,0,0],v,s-(m?.s||0));
 const n=unit(sub(out,v)),t=unit(add(out,v)),b=cross(t,n);
 const q={label,p,s,d:v,out,n,t,b};mirrors.push(q);return q;
}
const a=optic('Si-1',18.45,turn(X,Y,2*bragg));
const b=optic('Si-2',a.s+.031/Math.sin(2*bragg),X);
const v=optic('VFM',21.15,turn(X,Y,-2*angle));
const h=optic('HFM',22.41,turn(v.out,Z,2*angle));
const D=h.out,V=cross(Z,v.out),H=cross(D,V);
const C=28.8,L=4.5,end=C+L,alpha=.12*rad,critical=.092*rad;
const F=turn(D,V,alpha),N=turn(V,D,-alpha);
function prev(s){for(let i=3;i>=0;i--)if(s>=mirrors[i].s)return mirrors[i];}
export function endPort(s){
 const m=prev(s);
 return m?shift(m.p,m.out,s-m.s):[s,0,0];
}
export const endPath={C,end,at:endPort,dir:s=>prev(s)?.out||X,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
const P=endPort(C),S=endPort(end),pitch=41.7,periods=18,vertical=.00006,horizontal=.00045;
const pixel=.000079016,radius=.0815,stop=.00276,q1=TAU/pitch;
const spec=L*Math.tan(2*alpha),band=L*Math.tan(alpha+critical),footprint=vertical/Math.sin(alpha);
export const panelPoint=(x,y)=>shift(shift(S,H,x),V,y);
export const scatter=(n,exit=critical)=>{
 const z=n*lambda/pitch,r=Math.sin(exit),x=Math.sqrt(1-z*z-r*r);
 return add(add(mul(F,x),mul(H,z)),mul(N,r));
};
export function hit(u){
 const l=L/dot(D,u);
 return {x:l*dot(H,u),y:l*dot(V,u),p:shift(P,u,l)};
}
export function qAt(x,y){
 const r=Math.hypot(L,x,y);
 return {qy:k*x/r,qz:k*((y*Math.cos(alpha)-L*Math.sin(alpha))/r+Math.sin(alpha))};
}
const sinc=x=>Math.abs(x)<1e-8?1:Math.sin(x)/x;
// The two half-width stripes have equal and opposite contrast.
export const envelope=(q,d=pitch)=>sinc(q*d/4)**2*Math.sin(q*d/4)**2;
export function interference(q,d=pitch){
 const a=q*d/2;
 return (Math.abs(Math.sin(a))<1e-9?1:Math.sin(periods*a)/(periods*Math.sin(a)))**2;
}
const gauss=(x,w)=>Math.exp(-.5*(x/w)**2);
export const masked=(x,y)=>Math.abs(x)<stop&&y<spec+.0038;
export function intensity(x,y,d=pitch){
 if(masked(x,y)||x*x+y*y>radius*radius)return 0;
 const {qy}=qAt(x,y);
 const lateral=envelope(qy,d)*interference(qy,d);
 const horizon=L*Math.tan(alpha);
 const rod=(.16*gauss(y-band,.016)+.84*gauss(y-band,.00098))*ease(y,horizon-.0008,horizon+.0008);
 return .00053*gauss(y-band,.003)+.00013*gauss(x,.034)+lateral*rod;
}
export const aim=23000,limit=65535;
export function count(x,y,exposure=1,d=pitch){
 const gain=1+.07*Math.sin(3256*x+4)+.022*Math.cos(4252*y);
 const dark=172+13*Math.sin(1633*x-902*y);
 const count=430000*exposure*intensity(x,y,d)*gain;
 const noise=Math.sqrt(count+1)*.62*Math.sin(x*21463-y*10967);
 const raw=clamp(Math.round(dark+count+noise),0,limit);
 return {gain,dark,raw,corrected:Math.max(0,(raw-dark)/gain)};
}
const preview=.02,roi=6;
export const orders=[-5,-3,-1,1,3,5];
const row=Math.round(band/pixel)*pixel,column=Math.round(hit(scatter(1)).x/pixel)*pixel;
export function fit(peaks){
 const slope=peaks.reduce((s,p)=>s+p.n*p.q,0)/peaks.reduce((s,p)=>s+p.n*p.n,0);
 return {slope,d:TAU/slope};
}
export function extract(d=pitch){
 // A preview chooses exposure from measured counts before the long scan.
 let peak=1,offset=0;
 for(let j=-900;j<=900;j++){
   const test=count(pixel*j,row,preview,d);
   if(test.raw>peak){peak=test.raw;offset=test.dark;}
 }
 const exposure=preview*(aim-offset)/(peak-offset),profile=[];
 for(let j=-909;j<=909;j++){
  const x=pixel*j;let raw=0,yieldSum=0;
  for(let h=-roi;h<=roi;h++){
   const sample=count(x,row+h*pixel,exposure,d);
   raw+=sample.raw;yieldSum+=sample.corrected;
  }
  profile.push({x,q:qAt(x,row).qy,raw:raw/(2*roi+1),value:yieldSum/(2*roi+1)});
 }
 return {exposure,preview,peak,offset,roi,profile,...fitProfile(profile)};
}
export function fitProfile(profile){
 const maximum=profile.reduce((v,q)=>Math.max(v,q.value),0);
 // Peak finding with fractional-threshold rejection, no expected pitch.
 const maxima=[];
 for(let j=1;j<profile.length-1;j++){
  const v=profile[j].value;
  if(v>.025*maximum&&v>=profile[j-1].value&&v>profile[j+1].value)maxima.push({j,v});
 }
 const accepted=[];
 for(const d of maxima.sort((a,b)=>b.v-a.v)){
  if(!accepted.some(p=>Math.abs(p.j-d.j)<29))accepted.push(d);
 }
 const peaks=accepted.sort((a,b)=>a.j-b.j).map(({j},i)=>{
  let W=0,Q=0;
  for(const p of profile.slice(j-8,j+9)){W+=p.value;Q+=p.q*p.value;}
  return {j,q:Q/W,n:2*i+1-accepted.length,value:profile[j].value,x:profile[j].x};
 });
 return {peaks,maximum,...fit(peaks)};
}
let cached;
export const measure=()=>cached??=extract();
export const PL={X,Y,Z,E,lambda,k,d111,bragg,a,b,v,h,angle,D,V,H,C,L,P,S,end,alpha,critical,F,N,pitch,periods,
  vertical,horizontal,pixel,row,column,radius,stop,q1,spec,band,footprint,mirrors};
export const endStages=["plSource","plWhite","plHutch","plBragg","plExit","plVertical","plHorizontal","plStop","plAtten","plGuard","plPlatform","plHeight","plTheta","plRefine","plTilt","plPrint","plPattern","plPhase","plReinforce","plCancel","plRod","plDeflect","plFlight","plMask","plScreen","plPixel","plExposure","plBlank","plStrip","plMap","plPeaks","plPitch","plVerify"];

const entry=unit([-.26,.79,1]),side=unit([-.16,.31,1]),near=unit([-.03,.04,1]),high=unit([.02,1,.32]),
 corner=unit([.57,.43,1]),edge=unit([-.41,.19,1]),head=unit([-.95,.44,.16]),face=mul(D,-1),over=unit([-.64,.85,.1]);
const rails=[
 [4,2.2,entry],[10,2.65,side],[14.56,.737,corner],[a.s-.18,.57,side],
 [a.s+.038,.243,near],[b.s,.242,near],[21.62,.96,side],[23.14,1.07,high],
 [24.64,.69,side],[26.31,.53,corner],[C-.25,.279,edge],[C,.156,side],
 [C,.096,near],[C,.097,near],[C,.086,side],[C,.089,edge],[C,.047,high],
 [C,.00000113,over],[C,.00000066,head],[C,.00000071,head],[C,.00000085,over],
 [C,.000005,over],[C+.21,.735,edge],[end-.217,.515,head],[end,.24,face,0,.013],
 [end,.232,face,0,.016],[end,.0046,face,column,row],[end,.25,face,0,.016],
 [end,.225,face,0,.016],[end,.232,face,0,band],[end,.239,face,0,band],
 [end,.24,face,0,band],[end,.247,face,0,band],[end,.304,face,0,band]
];
const vias={
 0:[[.55,7,4.6]],1:[[.52,12.5,3.65],[.72,13.9,.95]],
 2:[[.31,15.19,.65],[.68,16.83,3.79]],
 3:[[.55,a.s,.17,near]],4:[[.45,b.s,.163,near]],
 5:[[.31,19.82,2.68],[.66,v.s,1.35,side]],6:[[.47,h.s,1.07,high]],
 7:[[.46,23.83,.59]],8:[[.52,25.83,.45]],9:[[.39,27.66,2.01],[.73,C-.29,.146]],
 10:[[.47,C,.631,corner]],11:[[.46,C,.061,near]],12:[[.51,C,.108,near]],13:[[.43,C,.053,near]],
 16:[[.32,C,.0034,over],[.63,C,.000028,over]],20:[[.53,C,.0000023,over]],
 21:[[.23,C,.000165,high],[.46,C,.01,high],[.64,C,.053,over],[.82,C+.018,.136,edge]],
 22:[[.26,C+1.13,1.57],[.48,C+2.29,3.25],[.76,end-.73,1.61]],
 23:[[.55,end-.011,.196,head]],25:[[.43,end,.048,face,column,row]],
 26:[[.33,end,.046,face,column,row]]
};
export const endEntry={focus:endPort(4),direction:entry,distance:2.2};
export const endEnd={focus:panelPoint(0,band),direction:face,distance:.304};
// Half-transmission occurs with the highest wafer edge on axis.
export const transmission=(height,tilt)=>1/(1+Math.exp((height+.0195*Math.abs(Math.sin(tilt)))/(vertical*.265)));
export function beamSize(s,axis){
 const mirror=axis==='v'?v.s:h.s,detector=axis==='v'?.00003:.0003,sample=axis==='v'?vertical:horizontal;
 const peak=detector+(sample-detector)*(end-mirror)/L;
 return s<mirror?peak*s/mirror:lerp(peak,detector,clamp((s-mirror)/(end-mirror)));
}
const scan=f=>-ease(f,0,.2)+2*ease(f,.2,.74)-ease(f,.74,1);
export function endState(stage,f){
 const i=endStages.indexOf(stage);
 if(i<0)return null;
 f=clamp(f);const t=ease(f),A=rails[i],B=rails[i+1];
 const keys=[[0,...A],...(vias[i]||[]),[1,...B]].map(([w,x,d,u,r=0,y=0])=>[w,[x,r,y],Math.log(d),u||unit(mix(A[2],B[2],w))]);
 const cam=pose(f,keys),[s,r,y]=cam.focus,distance=Math.exp(cam.distance);
 const focus=shift(shift(endPort(s),H,r),V,y);
 const height=i===11?.00029*(2*ease(f,0,.62)-1-ease(f,.62,1)):i===13?.000042*scan(f):i<=10?-.00029:0;
 const tilt=i===12?.0025*scan(f):i===14?alpha*t:i>14?alpha:0;
 const phase=TAU*(i<=16?.26:i===17?lerp(.26,1,t):i===18?1:i===19?1+t:i===20?2+t:3);
 const array=interference(phase/pitch),contrast=envelope(phase/pitch),strength=array*contrast;
 const m=measure(),exposure=i<26?m.preview:i===26?lerp(m.preview,m.exposure,t):m.exposure;
 const pair=i===31?1+2*Math.min(2,Math.floor(3*f)):5;
 const peaks=i===31?m.peaks.filter(p=>Math.abs(p.n)<=pair):m.peaks;
 const order=i===31?pair:i===24?[-5,-3,-1,5,3,1][Math.min(5,Math.floor(f*6))]:orders[Math.min(5,Math.floor(f*6))],scanX=Math.round(.14*(t-.5)/pixel)*pixel;
 const result=fit(peaks);
 return {stage,i,f,t,s,distance,focus,point:focus,direction:cam.direction,height,tilt,phase,exposure,order,scanX,scanQ:qAt(scanX,row).qy,
  fraction:transmission(height,tilt),array,contrast,strength,peaks,result:result.d,slope:result.slope};
}
