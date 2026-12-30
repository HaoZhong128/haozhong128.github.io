import {clamp,rad,add} from './nt-time.js';
// Centers extracted from Kan et al. (2025), Fig. 3 and Obara et al.
// (2025), Fig. 2. Axial stations, not a surveyed beam-path length.
export const length=112.4,gun={grid:.0026,anode:.044,gunRF:.282,exit:.486,shb:1.27,
 collimator:2.54,sband:2.907,capture:3.146,final:4.907,lenses:[.604,.828,1.013,1.58,1.98,2.329]};
export const solenoids=gun.lenses;
export const rf=[12.96551724,15.17241379,18.06896552,20.20689655,23.10344828,25.24137931,31.5862069,33.79310345,35.93103448,38.06896552,45.24137931,47.44827586,49.51724138,51.72413793,53.79310345,56,58.89655172,61.03448276,63.17241379,65.37931034,67.44827586,69.65517241,71.72413793,73.93103448,76.82758621,78.96551724,81.10344828,83.31034483,85.37931034,87.5862069,89.72413793,91.86206897,94.75862069,96.96551724,99.03448276,101.24137931,103.31034483,105.51724138,107.72413793,109.79310345].map((s,i)=>{
 const region=[6,10,16,24,32,40].findIndex(n=>i<n),start=[0,6,10,16,24,32][region];
 const name='CB'+(region+1)+'-'+(1+Math.floor((i-start)/2))+'AB'[i%2];
 return {s,a:s-.997,b:s+.997,name,region:region+1,unit:1+(i>>1),i};
});
export const quads=[5.17241379,5.5862069,6,6.4137931,10.55172414,10.96551724,11.37931034,11.65517241,16.62068966,21.72413793,26.55172414,26.96551724,27.37931034,27.79310345,30.55172414,39.37931034,42,42.4137931,42.96551724,43.93103448,57.5862069,75.51724138,93.44827586,111.37931034,111.65517241];
export const transferQ=[1.1,2.43462702,3.80738624,5.18014546,6.51477248,7.8493995,12.371233,16.58477052,20.83159844,25.06645363,26.41570862,27.79322612,29.89707331,31.95267835,34.05652554,36.18818035,38.29754946,41.6927812,45.18002132,48.95966439,52.37730287,54.47874111,55.81064162,57.17968852,59.00446473,60.40293426,61.73483477,63.76161425,66.51926895,69.30503641,72.06973544,74.80556463,76.0222149,77.2];
export const chicane=[6.82758621,7.79310345,9.03448276,10].map((s,j)=>({s,name:'B'+(j+1),L:.29,angle:[1,-1,-1,1][j]*.121}));
export const bends=[[10.26651183,"BT1-B1",2.25,10.5],[14.47540141,"BT1-B2",2.25,10.5],[18.69891945,"BT1-B3",2.25,10.5],[22.81446465,"BT1-B4",2.25,10.5],[39.92343065,"BT2-B1",1.66,-7.5],[43.35405024,"BT2-B2",1.66,-7.5],[47.29489793,"BT2-B3",1.66,-7.5],[50.64784887,"BT2-B4",1.66,-7.5],[53.34948704,"VB1",0.54,0],[62.86408884,"VB2",0.54,0],[65.16786032,"BT3-B1",1.1,4.925],[67.93016037,"BT3-B2",1.1,4.925],[70.72209794,"BT3-B3",1.1,4.925],[73.45146876,"BT3-B4",1.1,4.925],[77.88,"DC1",0.4,2.75019742],[78.91,"DC2",0.4,2.75019742],[79.75,"Pulse",0.5,4.01070457]].map(([s,name,L,a],j)=>({s,name,L,angle:j===16?.07:j>=14?.048:a*rad}));
export const [vb1,vb2]=bends.slice(8,10);
const half=vb1.L/2,slope=.6/(vb2.s-vb1.s);
function lift(s){
 const ramp=x=>x< -half?0:x>half?x:(x+half)**2/(4*half);
 return -.6+slope*(ramp(s-vb1.s)-ramp(s-vb2.s));
}
function pitch(s){
 const f=x=>clamp(.5+x/(2*half));
 return Math.atan(slope*(f(s-vb1.s)-f(s-vb2.s)));
}
function horizontal(magnets,x0,y,C){
 let p=x0,z=0,t=0,prev=0;const table=[];
 for(const b of magnets){
  const {L,angle}=b;if(!angle)continue;
  const a=b.s-L/2,k=angle/L;
  p+=(a-prev)*Math.cos(t);z-=(a-prev)*Math.sin(t);
  const row={a,b:a+L,p,z,t,k};table.push(row);
  p+=(Math.sin(t+angle)-Math.sin(t))/k;
  z+=(Math.cos(t+angle)-Math.cos(t))/k;t+=angle;
  prev=a+L;
 }
 function evalAt(s){
  for(let j=table.length-1;j>=0;j--){
   const m=table[j];if(s<m.a)continue;
   const d=Math.min(s,m.b)-m.a,t=m.t+d*m.k,r=Math.max(0,s-m.b);
   return [m.p+(Math.sin(t)-Math.sin(m.t))/m.k+r*Math.cos(t),
    m.z+(Math.cos(t)-Math.cos(m.t))/m.k-r*Math.sin(t),t];
  }
  return [s+x0,0,0];
 }
 const heading=s=>evalAt(s)[2],tilt=s=>y?pitch(s):0;
 const axis=(s,v)=>{
  const t=heading(s),a=tilt(s),f=Math.cos(a)*v[0]-Math.sin(a)*v[1];
  return [Math.cos(t)*f+Math.sin(t)*v[2],Math.sin(a)*v[0]+Math.cos(a)*v[1],-Math.sin(t)*f+Math.cos(t)*v[2]];
 };
 const at=s=>{const [x,z]=evalAt(s);return [x,y?lift(s):-.6,z];};
 const local=(s,h=0,v=0)=>add(at(s),axis(s,[0,v,h]));
 return {C,at,dir:s=>axis(s,[1,0,0]),axis,local,heading,tilt};
}
// Use the cathode ruler for the front-end sketch. Its total x extent is
// slightly shorter because the four small bends add path length.
const correction=horizontal(chicane,0,false,length).at(length)[0];
export const feedLine=horizontal(chicane,-correction,false,length);
export const feedTR=horizontal(bends,0,true,80);
export const path={
 C:length+80,
 at:s=>s<=length?feedLine.at(s):feedTR.at(s-length),
 dir:s=>s<=length?feedLine.dir(s):feedTR.dir(s-length),
 local:(s,h=0,v=0)=>s<=length?feedLine.local(s,h,v):feedTR.local(s-length,h,v),
 axis:(s,v)=>s<=length?feedLine.axis(s,v):feedTR.axis(s-length,v)
};
export const reference=[71.08405685,0,-30.08078069];
export const ringLocal=(s,h=0,v=0)=>add(reference,feedTR.axis(80,[s,v,h]));
export const localZ=p=>(p[0]-reference[0])*Math.sin(feedTR.heading(80))+(p[2]-reference[2])*Math.cos(feedTR.heading(80));
// First-order dispersion of each four-dipole section. A sector bend carries
// a curvature source, drifts propagate D', and three thin quads close D,D'.
// Solve the outer strengths with fixed central defocusing. Demonstration
// values are independent of live or commissioning machine settings.
// Three horizontal achromats are modeled separately.
function model(j){
 const bs=bends.slice([0,4,10][j],[0,4,10][j]+4),a=bs[0].s-bs[0].L/2,b=bs[3].s+bs[3].L/2;
 const qs=transferQ.filter(x=>x>a&&x<b),events=[...bs,...qs.map((s,i)=>({s,i,L:0}))].sort((x,y)=>x.s-y.s);
 const strengths=[1,-.48,1].map(k=>k*13/(b-a));
 function at(s){
  let D=0,Dp=0,last=a;
  if(s<a)return [0,0];
  for(const m of events){
   const x=m.s-m.L/2;if(x>s)break;
   D+=Dp*(x-last);last=x;
   if(m.L){
    const k=m.angle/m.L,l=Math.min(m.L,s-x),c=Math.cos(k*l),u=Math.sin(k*l);
    [D,Dp]=[c*D+u*Dp/k+(1-c)/k,-k*u*D+c*Dp+u];last+=l;
   }else Dp-=strengths[m.i]*D;
  }
  return [D+Dp*(s-last),Dp];
 }
 // In a four-bend, three-quad cell, choose the first strength to close
 // D at the last quad after back-propagating the final sector to that quad.
 const final=bs[3],k=final.angle/final.L,goalD=(1-Math.cos(final.angle))/k+(final.s-final.L/2-qs[2])*Math.sin(final.angle);
 strengths[0]=strengths[2]=0;
 const d0=at(qs[2])[0];strengths[0]=1;
 const d1=at(qs[2])[0];strengths[0]=(goalD-d0)/(d1-d0);
 const y=at(qs[2]);strengths[2]=(y[1]+Math.sin(final.angle))/y[0];
 return {a,b,at,qs,strengths,bs};
}
export const achromats=[0,1,2].map(model);
export const dispersion=s=>achromats.find(a=>s>=a.a&&s<=a.b)?.at(s)??[0,0];
export function beamEnergy(s){
 if(s<=gun.anode)return .05*clamp((s-gun.grid)/(gun.anode-gun.grid));
 if(s<=gun.sband)return .05+.45*clamp((s-.09)/(gun.exit-.09));
 if(s<=gun.capture)return .5+1.5*(s-gun.sband)/(gun.capture-gun.sband);
 if(s<=gun.final)return 2+38*(s-gun.capture)/(gun.final-gun.capture);
 let e=40;
 for(const m of rf){
  if(s<=m.a)break;
  e+=73.95*clamp((s-m.a)/(m.b-m.a));
 }
 return e;
}
export const cells=114,unitGain=147.9;
