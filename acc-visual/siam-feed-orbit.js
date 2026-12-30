import {add,sub,unit,mul,TAU,clamp,rad} from './siam-time.js';
const {cos,sin}=Math;
const axis=(yaw,tilt,[x,y,z])=>{
 const u=x*cos(tilt)-y*sin(tilt);
 return [u*cos(yaw)-z*sin(yaw),x*sin(tilt)+y*cos(tilt),u*sin(yaw)+z*cos(yaw)];
};
const advance=(p,d,y,t,a=0,b=0)=>{
 const r=(a+b)/2;
 return add(p,axis(y+a/2,t+b/2,[d*(r?sin(r)/r:1),0,0]));
};
// Angles in the drawing turn from +x to +z. Bends are circular in either
// the local vertical or the horizontal plane. All points on a drift use
// the same surveyed tangent, including the inclined part of the HBT.
function orbit(C,start,angle,bends=[],loop=false){
 let x=0,p=[0,0,0],w=angle,h=0;
 const parts=[],mag=[];
 function append(b,name='',dg=0,plane='H'){
  const L=b-x;if(L<1e-9)return;
  const a=plane==='H'?dg:0,d=plane==='V'?dg:0;
  const r={a:x,b,L,s:(x+b)/2,name,plane,start:p,yaw:w,pitch:h,turn:dg,dw:a,dh:d};
  parts.push(r);if(name)mag.push(r);
  p=advance(p,L,w,h,a,d);w+=a;h+=d;x=b;
 }
 for(const [name,s,L,deg,plane]of bends){append(s-L/2);append(s+L/2,name,deg*rad,plane)}
 append(C);
 const local=s=>loop?((s%C)+C)%C:s;
 function frame(s){
  s=local(s);
  const j=parts.find(m=>m.b>=s)||parts.at(-1),r=clamp((s-j.a)/j.L),a=j.dw*r,b=j.dh*r;
  const pos=advance(j.start,s-j.a,j.yaw,j.pitch,a,b);
  return {pos:add(pos,start),w:j.yaw+a,h:j.pitch+b};
 }
 const vec=(s,v)=>{const r=frame(s);return axis(r.w,r.h,v)};
 return {parts,C,start,mag,at:s=>frame(s).pos,heading:s=>frame(s).w,tilt:s=>frame(s).h,
  dir:s=>vec(s,[1,0,0]),axis:vec,local:(s,z=0,y=0)=>add(frame(s).pos,vec(s,[0,y,z]))};
}
const backward=(C,end,angle,bends)=>{
 const r=orbit(C,[0,0,0],angle,bends);return orbit(C,sub(end,r.at(C)),angle,bends);
};
export const layout={length:10.85,HBT:45.94,C:43.19,h:17,rho:3.03,offset:.032,bump:.018,wall:.024,
 approach:13*rad,injection:-.024,extraction:-.025,exit:[0,0,.032],Slen:.91};
export const cell=layout.C/6,exitS=2*cell-.426,kickS=cell+.026;
const extL=3.333*15*rad,V=3.3356*17.5*rad,HB=layout.HBT;
const hh=[['EX',extL/2,extL,-15],['H-BH1',5.47,7.162*4*rad,-4],
 ['H-BV1',27.70,V,17.5,'V'],['H-BV2',42.18,V,-17.5,'V'],
 ['H-BH2',43.67,7.162*2*rad,2],['IS',HB-layout.Slen/2,layout.Slen,13]];
export const feedTR=backward(HB,layout.exit,4*rad,hh);
const arc=[],Blen=layout.rho*30*rad;
export const synQ=[];
for(let i=0;i<6;i++){
 const m=(i+.5)*cell;
 for(const j of [-1,1]){
  arc.push(['B'+(2*i+(j<0?1:2)),m+1.209*j,Blen,30]);
  synQ.push([m+j*2.448,.253,1]);
 }
 synQ.push([m,.246,-1]);
}
const temp=orbit(layout.C,[0,0,0],4*rad-2*cell*TAU/layout.C,arc);
export const feedBooster=orbit(layout.C,sub(feedTR.at(0),temp.local(exitS,layout.extraction)),temp.heading(0),arc,true);
export const feedSyn=feedBooster;
export const center=mul(add(feedBooster.at(0),feedBooster.at(3*cell)),.5);
export const syn={dc:3*cell,RF:4*cell,strip:5*cell-.422,pickup:5*cell+.402,
 bump:[-1.427,-.755,.755,1.427],sm:[cell+.61,3*cell-.53,4*cell-.687,5*cell+.695]};
const LB=layout.length,BL=.5*50.5*rad;
const lb=[['L-BM1',3.674,BL,50.5],['L-BM2',5.965,BL,50.5],['IN',LB-.447,.894,-22]];
export const feedLBT=backward(LB,feedBooster.local(.393,layout.injection),-195*rad,lb);
export const gun={grid:.0024,gap:.057,PB1:.244,CM1:.382,PB2:.705,b:.91,e:1.255,lens:1.49,CM2:1.692,sm:1.875,
 c1:2.052,c2:5.31,lin:2.30,CM3:8.66,BM:9.017};
export const feedLine=backward(gun.BM,feedLBT.at(0),-195*rad,[]);
export const feedSpectrometer=orbit(1.016,feedLine.at(gun.BM),-195*rad,[['BM',.4025*Math.PI/4,.4025*Math.PI/2,-90]]);
export const LQ=[.437,.83,2.547,2.972,4.566,5.038,7.014,7.436,8.353,9.291,9.68];
export const LSt=[1.21,2.256,3.29,6.544,8.646],LSM=[1.74,4.092,8.92,9.87],LCT=9.977;
export const HQ=[[4.148,.4,-1],[4.879,.3,1],[16.612,.3,-1],[17.369,.4,1],
 [29.206,.4,1],[29.933,.3,-1],[40.515,.3,1],[41.246,.3,-1]];
export const HSt=[2.915,6.132,15.67,18.12,25.97,31.091,39.49],HSM=[2.18,7.65,18.876,32.225,43.195];
export const HCT=[1.638,8.591,44.37];
export const feedBTF=orbit(5.21,feedTR.at(feedTR.mag[2].a),feedTR.heading(feedTR.mag[2].a),[]);
export const feedEnd={focus:layout.exit,distance:.205,direction:unit([-.24,1,.52])};
export const joint=feedLine.at(gun.BM),gunPort=feedLine.at(0);
