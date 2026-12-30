// SLS 2.0 · XIL-II lithography branch. Lab coordinates in metres, field coordinates in nm.
import {TAU,rad,unit,add,sub,mul,mix,ease,clamp,pose,lerp} from './sls-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],outward=-1;
const shift=(p,t,l)=>add(p,mul(t,l));
export const dot=(p,t)=>p.reduce((s,x,i)=>s+x*t[i],0);
const turn=q=>[Math.cos(q*rad),0,outward*Math.sin(q*rad)];
const mirrors=[];
function node(id,s,angle){
 const m=mirrors.at(-1),d=m?.out||X,out=turn(angle);
 const p=shift(m?.p||[0,0,0],d,s-(m?.s||0)),n=unit(sub(out,d)),t=unit(add(out,d));
 const a={id,s,p,d,out,n,t};mirrors.push(a);return a;
}
// Nominal deflections and filter grazing angles per Ekinci et al., SPIE 9048.
// Unpublished individual longitudinal stations and signs approximated within the 22 m relay.
const m1=node('M1',14.1,-5),m2=node('M2',16.7,7);
const filter=[node('Ru 1',18.5,21),node('Ru 2',18.77,-7),node('Ru 3',19.04,7)];
const previous=s=>{for(let k=4;k>=0;k--)if(s>=mirrors[k].s)return mirrors[k];};
export function endPort(s){
 const m=previous(s);return m?shift(m.p,m.out,s-m.s):[s,0,0];
}
const pin=22,mask=34,gap=.003,C=mask+gap,lambda=13.5,energy=1239.841984/lambda,grating=64;
const D=m2.out,V=Y,H=[D[2],0,-D[0]],P=endPort(C),M=endPort(mask),Q=endPort(pin);
export const endPath={C,end:C,at:endPort,dir:s=>previous(s)?.out||X,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
export const diffract=(w,p=grating)=>Math.asin(w/p);
const theta=diffract(lambda),offset=gap*Math.tan(theta),pitch=lambda/(2*Math.sin(theta)),nm=1e-9;
export const beamAt=(side,t,order=-side,w=lambda)=>shift(endPort(mask+gap*t),V,side*offset+gap*t*Math.tan(diffract(w)*order));
export const frontOffset=(side,d,w=lambda)=>add(mul(V,d),mul(D,side*d*Math.tan(diffract(w))));
export const overlap=w=>2*Math.max(0,.000072-Math.abs(offset-gap*Math.tan(diffract(w))));
export const fullWidth=(z,diam)=>diam*1e-6+(z<m1.s?.00488*z/m1.s:z<pin?.00488*(pin-z)/(pin-m1.s):.00438*(z-pin)/12);
export const field=(u,v=0,h=0)=>shift(shift(shift(P,V,u*nm),H,v*nm),D,-h*nm);
export const XIL={X,Y,Z,D,V,H,P,M,Q,mirrors,m1,m2,filter,pin,mask,gap,C,lambda,energy,grating,theta,offset,pitch,nm,outward};
// Equivalent uniform, incoherent circular aperture. Visibility from the van Cittert-Zernike transform.
// Only the central overlap is modelled. The chosen diameters stay inside the first lobe.
export function visibility(diam=50){
 const x=Math.PI*diam*1e-6*offset*2/(lambda*nm*(mask-pin));
 let s=1,term=1;
 for(let j=1;j<18;j++){term*=-(x*x/4)/(j*(j+1));s+=term;}
 return s;
}
export function wave(u,depth,phase,side,w=lambda){
 const a=diffract(w);
 return Math.cos(TAU*((-side*u*Math.sin(a)-depth*Math.cos(a))/w-phase));
}
export const intensity=(u,V=1,w=lambda)=>1+V*Math.cos(TAU*2*Math.sin(diffract(w))*u/w);
const threshold=1,meanDose=1,film=25;
const smoothstep=(z,b=.04)=>1/(1+Math.exp(-z/b));
export const idealWidth=(dose=meanDose,contrast=visibility())=>dose<=0?0:pitch*Math.acos(clamp((threshold/dose-1)/contrast,-1,1))/Math.PI;
export const latent=(u,dose=meanDose,contrast=visibility())=>smoothstep(dose*intensity(u,contrast)-threshold);
const N=320,rows=64,stride=1,half=N/2;
export const pixel=k=>(k-half+.5)*stride;
const edgeNoise=(n,r,j)=>.59*Math.sin(r*.321+n*2.92+j*.84)+.36*Math.sin(r*1.024+n*5.1+j*2.3)+.25*Math.sin(r*.169+n*1.17-j*1.52);
export function edge(n,r,j,dose=meanDose){
 return n*pitch+j*idealWidth(dose)/2+edgeNoise(n,r,j);
}
export function topo(x,r,dose=meanDose){
 const n=Math.round(x/pitch),l=edge(n,r,-1,dose),h=edge(n,r,1,dose);
 return smoothstep(x-l,.55)*smoothstep(h-x,.55);
}
// Synthetic image, not a material or secondary-electron transport simulation.
export function scanRow(r,dose=meanDose){
 return Array.from({length:N},(_,k)=>{
  const x=pixel(k),h=.23*topo(x-1,r,dose)+.54*topo(x,r,dose)+.23*topo(x+1,r,dose);
  const noise=.024*Math.sin(k*3.775+r*.624)+.016*Math.cos(r*2.98-k*.971);
  return .12+.74*h+noise;
 });
}
export function extract(row){
 const paths=[];
 for(let k=1;k<row.length;k++){
  const y=row[k-1]-.49,x=row[k]-.49;
  if((y>=0)===(x>=0))continue;
  paths.push({x:lerp(pixel(k-1),pixel(k),-y/(x-y)),dir:x>0?1:-1});
 }
 return paths;
}
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
export function regress(centres,first=-4){
 if(centres.length<2)throw Error('Need at least two complete lines');
 const c=mean(centres),j0=(centres.length-1)/2;
 let xy=0,xx=0;
 centres.forEach((x,j)=>{xy+=(x-c)*(j-j0);xx+=(j-j0)**2;});
 return {slope:xy/xx,origin:c-(first+j0)*xy/xx};
}
export function fitImage(data){
 const signal=data[0].map((v,i)=>mean(data.map(row=>row[i]))),dc=mean(signal);
 const power=k=>{
  let a=0,b=0;
  for(let j=0;j<signal.length;j++){
   const arg=TAU*k*j/signal.length,value=signal[j]-dc;
   a+=value*Math.cos(arg);b+=value*Math.sin(arg);
  }
  return 2*Math.hypot(a,b)/signal.length;
 };
 const peaks=Array.from({length:40},(_,j)=>power(j+1)),bin=peaks.indexOf(Math.max(...peaks))+1;
 const edges=data.map(extract);
 if(!edges[0].length||edges.some(e=>e.length!==edges[0].length))throw Error('Unequal number of complete line edges');
 const runs=edges.map(row=>row.flatMap(({x,dir},j)=>dir>0&&row[j+1]?[{x:(x+row[j+1].x)*.5,width:row[j+1].x-x}]:[]));
 const meanEdge=edges[0].map((e,j)=>mean(edges.map(u=>u[j].x)));
 const residuals=edges.map(row=>row.map((q,j)=>q.x-meanEdge[j])).flat();
 const edge3=3*Math.sqrt(mean(residuals.map(d=>d*d)));
 const width=mean(runs.flat().map(p=>p.width));
 const centres=runs[0].map((v,j)=>mean(runs.map(r=>r[j].x)));
 const {slope,origin}=regress(centres,-(centres.length-1)/2);
 return {origin,image:data,edges,runs,signal,peaks,bin,coarse:signal.length*stride/bin,period:slope,width,edge3,centres,meanEdge};
}
let packet;
export function imageResult(){
 if(!packet)packet=fitImage(Array.from({length:rows},(_,i)=>scanRow(i)));
 return packet;
}
export const region={N,rows,stride,half,film,threshold,meanDose};
export const endStages=["xlPink","xlStops","xlFocus","xlSteer","xlReject","xlReturn","xlImage","xlHole","xlSelect","xlCoherence","xlBypass","xlSpread","xlWafer","xlMask","xlRidges","xlBeamstop","xlOrders","xlFirst","xlGap","xlMeet","xlWave","xlSum","xlNodes","xlPeriod","xlBandwidth","xlBlur","xlContrast","xlDose","xlDevelop","xlProfile","xlSEM","xlEdges","xlSpectrum","xlFit","xlWidth","xlRough","xlCheck"];

const up=unit([-.26,.79,1]),side=unit([-.32,.36,1]),over=unit([-.09,.98,.21]);
const front=mul(D,-1),angle=unit(add(mul(front,.83),H)),cuff=unit(add(mul(front,.81),V));
const shallow=unit(add(mul(front,.42),mul(H,.84))),under=unit(add(mul(front,.23),mul(H,-.95)));
const near=unit(add(front,mul(H,.12))),slant=unit(add(add(mul(front,.8),mul(H,.92)),mul(V,.47)));
const cell=beamAt(1,0),meeting=field(0,0,39);
const rails=[
 [4,2.2,up],[10.7,2.62,side],[13.65,1.95,over],[15.4,2.13,over],[17.72,1.73,over],
 [18.79,1.25,over],[19.32,1.19,side],[21.98,.18,angle],[22,.000295,angle],
 [22,.00024,near],[22.31,.77,side],[24.53,1.4,over],[33.61,.95,side],
 [34,.025,slant],[cell,.00047,cuff],[cell,.00000101,near],[34,.00579,angle],
 [34.001,.0064,shallow],[34.0016,.00633,H],[34.0021,.00557,H],[meeting,4.1e-7,shallow],
 [meeting,3.46e-7,H],[meeting,3.5e-7,H],[P,3.85e-7,slant],[P,3.81e-7,near],
 [P,3.81e-7,near],[P,3.81e-7,near],[P,3.83e-7,near],[P,4.16e-7,slant],
 [P,4.18e-7,slant],[P,6.3e-7,angle],[P,6.3e-7,front],[P,6.2e-7,front],
 [P,6.61e-7,front],[P,6.49e-7,front],[P,3.14e-7,cuff],[P,3.46e-7,near],[P,6.6e-7,slant]
];
const vias={
 0:[[.46,7.48,5.4]],1:[[.39,11.34,.74],[.77,12.72,2.03]],2:[[.42,m1.s,.913]],
 3:[[.47,m2.s,.883]],4:[[.37,18.52,.93],[.74,18.729,.48]],5:[[.39,19.04,.62,over]],
 6:[[.43,20.79,2.7],[.73,21.62,.94]],7:[[.36,22,.019],[.71,22,.00161]],
 9:[[.39,22,.0049],[.72,22,.159]],10:[[.43,23.43,.76],[.72,23.94,.73]],
 11:[[.28,26.35,4.83],[.62,30.85,6.41],[.86,33.06,2.1]],
 12:[[.48,33.984,.376],[.79,34,.098]],13:[[.36,34,.0054],[.72,cell,.00114]],
 14:[[.32,cell,.000069],[.64,cell,.00000855]],15:[[.33,cell,.000022],[.63,cell,.000562],[.88,34,.00451]],
 19:[[.23,C,.00039],[.5,C,.000026],[.78,C,.0000023]],22:[[.56,P,3.44e-7,shallow]],
 29:[[.46,P,4.89e-7,shallow]],35:[[.52,field(8,0,0),2.64e-7,front]]
};
export const endEntry={focus:endPort(4),distance:2.2,direction:up};
export const endEnd={focus:P,distance:6.6e-7,direction:slant};
const curve=(i,f)=>{
 const A=rails[i],B=rails[i+1];
 const keys=[[0,...A],...(vias[i]||[]),[1,...B]].map(([t,p,d,u])=>[t,Array.isArray(p)?p:i<=12?[p,0,0]:endPort(p),Math.log(d),u||unit(mix(A[2],B[2],t))]);
 const cam=pose(f,keys);
 const s=i<=12?cam.focus[0]:clamp(C+dot(sub(cam.focus,P),D),mask,C);
 const focus=i<=12?endPort(s):cam.focus;
 return {s,focus,point:focus,distance:Math.exp(cam.distance),direction:cam.direction};
};
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);
 const t=ease(f),cam=curve(i,f),rd=i<=7?100:i===8?100-50*t:i===25?50+50*t:i===26?100-50*t:50;
 const w=i===24?lambda*(1-.02*Math.sin(TAU*t)):lambda;
 const contrast=i>=25?visibility(rd):1;
 const dose=i===27?t:i===29?1+.27*Math.sin(TAU*t):1;
 const row=i===30||i===35?Math.round(63*t):32;
 const fit=imageResult(),used=i===33?2+Math.floor(7*t):9,lines=fit.centres.slice(0,used);
 const {origin,slope}=regress(lines);
 const bins=i===32?1+Math.floor(39*t):40;
 const amplitudes=fit.peaks.slice(0,bins),best=amplitudes.indexOf(Math.max(...amplitudes))+1;
 const left=fit.edges[row][9].x,right=fit.edges[row][10].x;
 const u=i===22?16*t:i===23?32*t:i===31?-76+152*t:i===34?lerp(left,right,t):0;
 const eo=i===16||i===17?t:i>=18?1:0;
 return {stage,i,f,t,...cam,rd,contrast,dose,row,u,eo,w,angle:diffract(w),v:visibility(rd),fit,used,lines,slope,origin,left,right,bins,best,overlap:overlap(w)};
}
