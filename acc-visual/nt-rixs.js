// BL02U. Metres from ID02U, +y vertical, +z away from the ring. Source to
// sample: Yamamoto et al. 2025 Fig.1. Spectrometer: Miyawaki 2026 Tables
// III, V and VI. The folding angles, central groove equation and synthetic
// counting model below illustrate the optics. They are not survey data.
import {unit,mix,add,sub,mul,rad,TAU,clamp,ease,lerp,pose} from './nt-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],tilt=25*rad,energy=853,sample=76,end=88,aperture=11;
const photon=1.239841984e-3; // eV mm
const along=(p,d,l)=>add(p,mul(d,l)),rot=(a,b,d)=>add(mul(a,Math.cos(d)),mul(b,Math.sin(d)));
const axis=a=>rot(X,Z,a),across=f=>unit([-f[2],0,f[0]]);
const inc=.9*rad,bl=2*900*photon,sa=1.05*rad,spec=3*1000*photon,specE=850.8;
const diffract=(gi,k,E)=>Math.acos(Math.cos(gi)-k/E);
const exit=diffract(inc,bl,energy),exitS=diffract(sa,spec,specE);
const az=-5.4*rad,arrival=axis(az),H=across(arrival),hump=4.6*rad;
const scatter=az-Math.acos(Math.cos(150*rad)/Math.cos(hump)),arm=axis(scatter),armH=across(arm);
const toM4=rot(arm,Y,hump),toCCD=axis(scatter+sa+exitS),side=across(toCCD);
const T=rot(side,toCCD,-Math.PI/2+tilt),normal=rot(mul(side,-1),toCCD,-tilt);
const mirrors=[],nodes=[];
function append(id,s,out,L=0,t=null,n=null){
 const prev=nodes.at(-1),d=prev?.out||X,p=along(prev?.p||[0,0,0],d,s-(prev?.s||0));
 const o={id,p,s,L,d,out,t:t||unit(add(d,out)),n:n||unit(sub(out,d))};
 nodes.push(o);if(L)mirrors.push(o);return o;
}
const m0=append('M0',20,axis(2.4*rad),.18),m1=append('M1',22,X,.18);
const m2=append('M2',54.28,rot(X,Y,inc+exit),.38);
const blG=append('BL-G900',54.5,X,.18,rot(X,Y,exit),rot(X,Y,exit-Math.PI/2));
const m3a=append('M3a',76-.3682,axis(-2.52*rad),.239),m3b=append('M3b',76-.1471,arrival,.139);
const P=append('NiPS3',sample,toM4).p;
const m4a=append('M4a',76+.15072,rot(arm,Y,2.44*rad),.217),m4b=append('M4b',76+.38114,arm,.161);
const sg=append('Spec-G1000',79.4,toCCD,.18,rot(arm,armH,sa),rot(arm,armH,sa+Math.PI/2));
const detector=append('CCD',88,toCCD).p;
function last(s){for(let j=nodes.length-1;j>=0;j--)if(nodes[j].s<=s)return nodes[j];}
export function rixsPort(s){const m=last(s);return m?along(m.p,m.out,s-m.s):[s,0,0];}
const direction=s=>last(s)?.out||X;
export const rixsPath={nodes,mirrors,at:rixsPort,dir:direction,C:sample,end};
export const transverse=s=>across(direction(s));
export const heightAt=E=>1e6*(sample-blG.s)*Math.tan(exit-diffract(inc,bl,E)); // µm
export const inputAt=y=>bl/(Math.cos(inc)-Math.cos(exit-Math.atan(y*1e-6/(sample-blG.s))));
export const shiftAt=E=>{
 const k=Math.tan(diffract(sa,spec,E)-exitS);
 return (end-sg.s)*k/(Math.sin(tilt)+k*Math.cos(tilt));
};
export const outputAt=x=>spec/(Math.cos(sa)-Math.cos(exitS+Math.atan2(x*Math.sin(tilt),end-sg.s-x*Math.cos(tilt))));
export const sensor=(x,y)=>along(along(detector,T,x),Y,y);
const pixel=16e-6,W=1608,V=1650,M=43;
export function hit(y,loss){
 const ein=inputAt(y),eout=ein-loss,dx=shiftAt(eout),dy=-y*M*1e-6;
 return {y,loss,ein,eout,dx,dy,col:dx/pixel+W/2,row:V/2-dy/pixel,p:sensor(dx,dy)};
}
export function recover(col,row){
 const y=(row-V/2)*pixel*1e6/M,dx=(col-W/2)*pixel;
 const ein=inputAt(y),eout=outputAt(dx);return {ein,eout,y,loss:ein-eout};
}
// The 5 × 5 Gaussian cloud is separable. Evaluating its two marginals
// gives exactly the same centroid as summing the 25 samples, for every hit.
const sigma=.64;
export function centroid1(v,limit){
 let n=0,d=0;
 for(let i=-2;i<=2;i++){
  const x=Math.floor(v)+i+.5;
  if(x<0||x>=limit)continue;
  const w=Math.exp(-.5*((x-v)/sigma)**2);
  n+=x*w;d+=w;
 }
 return n/d;
}
export function detect(col,row){
 if(!(col>=0&&col<W&&row>=0&&row<V))return null;
 col=centroid1(col,W);row=centroid1(row,V);
 const dx=(col-W/2)*pixel,dy=(V/2-row)*pixel;
 return {...recover(col,row),col,row,dx,dy,p:sensor(dx,dy)};
}
const target=hit(36,1.10);
const charge=[];
for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
 const col=Math.floor(target.col)+i+.5,row=Math.floor(target.row)+j+.5;
 const weight=Math.exp(-((col-target.col)**2+(row-target.row)**2)/(2*sigma**2));
 charge.push({i,j,col,row,weight,p:sensor((col-W/2)*pixel,(V/2-row)*pixel)});
}
const centroid=key=>charge.reduce((s,q)=>s+q.weight*q[key],0)/charge.reduce((s,q)=>s+q.weight,0);
const center=[centroid('col'),centroid('row')],read=recover(...center);
function ramp(s,keys){
 let j=1;while(j<keys.length-1&&s>keys[j][0])j++;
 const [a,v]=keys[j-1],[b,w]=keys[j];return lerp(v,w,clamp((s-a)/(b-a)));
}
export function width(s,vertical){
 return ramp(s,vertical?[[0,15],[20,510],[26,5],[54.5,530],[76,2]]:[[0,130],[22,920],[31.1,60],[75.63,650],[76,.5]]);
}
export function outgoing(q,s){
 if(s<=sample)return along(rixsPort(s),Y,q.y*1e-6*clamp((s-blG.s)/(sample-blG.s)));
 const u=clamp((s-sg.s)/(end-sg.s)),v=ramp(s,[[76,1],[m4a.s,1],[m4b.s,.5],[end,-M]]);
 return along(along(rixsPort(s),T,q.dx*u),Y,q.y*1e-6*v);
}
// A new synthetic sample. All spot counts, centroids, strips and final maps
// derive from the same deterministic events, never from the paper's image.
const nx=45,ny=40,step=8;
export const xAt=i=>(i-(nx-1)/2)*step,yAt=j=>(j-(ny-1)/2)*step;
export function flake(x,y){
 const a=x+.34*y,b=y-.18*x;
 if(a>-100&&a<76&&b>-.55*a-80&&b<94-.18*a&&a+.82*b<124)
  return b>32+.25*a?.98:a<-38?.38:.69;
 if(a>73&&a<141&&b>-.12*a-86&&b<28&&a-.6*b<171)return .44;
 if(a<-80&&a>-140&&b<-41&&b>-.36*a-172&&a+.45*b>-161)return .86;
 return 0;
}
let seed=512805;
const rng=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
const noise=()=>Math.sqrt(-2*Math.log(rng()))*Math.cos(TAU*rng());
export const gate=(loss,k)=>k===0?Math.abs(loss)<.08:loss>=.65&&loss<4.6;
const columns=[];
for(let i=0;i<nx;i++){
 const rows=Array.from({length:ny},()=>[0,0]),events=[],x=xAt(i);
 for(let j=0;j<ny;j++){
  const y=yAt(j),f=flake(x,y);
  for(let k=0;k<20;k++){
   const r=rng(),loss=r<.27+.08*f?.008*noise():r<.29+.65*f?
    (rng()<.54?1.1+.06*noise():2.55+.61*noise()):null;
   if(loss===null)continue;
   const truth=hit(y+step*(rng()-.5),loss),q=detect(truth.col,truth.row);
   if(!q)continue;
   const bin=Math.floor(q.y/step+ny/2);
   if(bin<0||bin>=ny)continue;
   events.push(q);for(let g=0;g<2;g++)if(gate(q.loss,g))rows[bin][g]++;
  }
 }
 for(let k=events.length-1;k>0;k--){const n=Math.floor(rng()*(k+1));[events[k],events[n]]=[events[n],events[k]];}
 columns.push({x,rows,events});
}
export const scanData=columns,events=columns[(nx-1)/2].events;
// Follow one elastic event away from the central row. Comparing its raw
// and calibrated energy at the same pixel makes the correction visible.
export const calibrationHit=events.filter(q=>Math.abs(q.loss)<.003).reduce((a,b)=>b.y>a.y?b:a);
export const excitationHit=events.reduce((a,b)=>{
 const d=q=>Math.hypot(q.loss-1.1,.004*(q.y-target.y));
 return d(a)<d(b)?a:b;
});
export const adjustedLoss=(q,u)=>lerp(energy,q.ein,u)-q.eout;
export const RIXS={energy,aperture,inc,exit,sa,exitS,tilt,sg,blG,m0,m1,m2,m3a,m3b,m4a,m4b,P,H,Y,arrival,arm,armH,toM4,toCCD,
 detector,normal,T,pixel,W,V,M,specE,charge,center,read,target,nx,ny,step};
export const rixsStages=["rxFront","rxAperture","rxM0","rxM1","rxSlitV","rxSlitH","rxTransfer","rxM2","rxGrating","rxSpectrum","rxM3","rxFocus","rxStripe","rxSample","rxExcite","rxRelax","rxScatter","rxM4","rxImage","rxAnalyzer","rxDispersion","rxCCD","rxPixel","rxCentroid","rxEvents","rxLoss","rxWindow","rxScan","rxElastic","rxMap"];

const entry=unit([-.26,.79,1]),sideView=unit([-.28,.34,1]),high=unit([-.42,1,.21]),
 opposite=unit([-.25,.54,-1]),flat=unit([-.16,-.21,1]),face=unit([-.81,.24,.77]),
 micro=unit(add(mul(arrival,-1),mul(H,.22))),below=unit([.2,-.24,1]),diag=unit([.43,.53,.78]),
 slant=unit(add(normal,mul(T,-.5)));
const rails=[
 [4,2.2,entry],[10.68,.72,sideView],[19.61,1.1,sideView],[21.52,1.35,high],
 [25.76,.64,opposite],[30.8,.69,sideView],[31.55,1.25,sideView],[53.98,.91,sideView],
 [54.401,.389,flat],[54.56,.255,flat],[75.415,.83,high],[75.811,.36,opposite],
 [75.985,.045,face],[76,.00172,micro],[76,.00063,micro],[76,.00061,micro],
 [76,.00156,face],[76.091,.31,below],[76.461,.58,sideView],[79.15,.625,opposite],
 [79.57,.55,high],[87.87,.323,slant],[88,.058,normal],[88,.00018,normal],
 [88,.044,normal],[88,.056,normal],[88,.056,normal],[88,.051,normal],
 [76,.00157,micro],[88,.056,normal],[88,.056,normal]
];
// Additional knots lift the camera over long drifts. Smooth zoom in log-scale
// preserves visibility between a 16 µm CCD pixel and the 12 m flight arm.
const way={
 0:[[.51,8.1,3.25]],1:[[.17,11,.205],[.57,14.85,4.7]],
 2:[[.46,20,.438],[.77,20.66,1.47,high]],3:[[.35,22,.472,opposite],[.69,23.87,2.15]],
 4:[[.31,26,.098,opposite],[.63,28.24,2.79,high]],
 5:[[.34,31.1,.086]],6:[[.33,38.1,7.8],[.68,49.1,6.7]],
 7:[[.55,54.28,.422]],8:[[.48,54.5,.279]],
 9:[[.22,56,2.55],[.48,64.1,7.9],[.79,73,4.21]],
 10:[[.42,m3a.s,.365,opposite]],11:[[.23,m3b.s,.152],[.63,75.953,.101]],
 12:[[.52,75.998,.0067]],16:[[.37,76.0014,.0092,face],[.68,76.019,.084,below]],
 17:[[.32,m4a.s,.321,below],[.77,m4b.s,.325,below]],
 18:[[.52,77.91,2.06]],19:[[.55,79.4,.338,opposite]],
 20:[[.45,82.3,4.17],[.7,86,3.18]],
 21:[[.59,87.987,.114]],22:[[.31,88,.0025],[.65,88,.00021]],
 23:[[.57,88,.00018],[.84,88,.017]],
 27:[[.16,88,.38],[.33,85,5.2,diag],[.5,80.5,7,high],[.63,76.15,1.14,sideView],
     [.75,76,.016,face],[.83,76,.00157,micro]],
 28:[[.26,76,.00157,micro],[.41,76,.046,face],[.55,76.5,1.44,sideView],
     [.69,81,7,high],[.83,87,2.45,diag],[.91,88,.245,normal]]
};
const anchor=(s,i)=>{
 if(i<=12||i===28)return rixsPort(s);
 if(i>=24&&i!==28)return detector;
 return outgoing(target,s);
};
function camera(j){
 const [s,distance,direction]=rails[j];return {focus:anchor(s,j),distance,direction};
}
export const rixsEntry=camera(0),rixsEnd=camera(30);
export function rixsState(stage,f){
 const i=rixsStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),A=rails[i],B=rails[i+1];
 const keys=[[0,...A],...(way[i]||[]),[1,...B]];
 const guide=pose(f,keys.map(([w,z,D,u])=>[w,[z,0,0],Math.log(D),u||unit(mix(A[2],B[2],w))]));
 const s=guide.focus[0],distance=Math.exp(guide.distance);
 const point=outgoing(target,s);
 let focus=point;
 if(i<12||i>=24)focus=rixsPort(s);
 if(i===12)focus=mix(rixsPort(s),point,t);
 // Stay on the selected hit while weighing the surrounding pixels.
 if(i===23)focus=mix(point,detector,ease(distance,.009,.044));
 if(i===21||i===22){
  const k=i===21?ease(f,.68,1):1-ease(f,0,.34);
  focus=mix(point,detector,k*.64);
 }
 const ramp=(j,a=0,b=1)=>i<j?0:i===j?ease(f,a,b):1;
 const scan=Math.round((nx-1)*(i<27?0:i===27?.5*ramp(27,.8,1):.5+.5*ramp(28,.01,.31)));
 const written=i<24?0:i===24?Math.round(events.length*ramp(24,.02,.94)):events.length;
 const mode=ramp(29,.06,.8);
 return {stage,i,f,t,s,focus,direction:guide.direction,distance,point,
  horizontal:width(s,false),vertical:width(s,true),target,
  excite:ramp(14,.16,.8),relax:ramp(15,.12,.83),pulse:ramp(22,.27,.96),
  center:ramp(23,.04,.57),written,correct:ramp(25,.08,.92),probe:i===26?excitationHit:calibrationHit,
  cut:ramp(26,.09,.71),scan,mode};
}
