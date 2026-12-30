import {add,sub,unit,mul,TAU,clamp,rad} from './ssrf-time.js';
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
// the same local tangent used by the neighbouring element.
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
// SSRF. Distances in metres, angles in degrees below. FODO stations
// reconstructed from WEPC083 Figs 2, 5 and TUPMA022 Figs 5–8.
export const gun={grid:.0021,gap:.066,pb:.649,b1:1.52,l1:1.35,c1:3.39,c2:6.96,c3:10.94,c4:14.67,len:3,
 fct:[.291,1.274,3.14,10.183,17.997],scm:[1.407,3.018,6.773,10.451,18.715],bpm:[6.558,10.69,18.285],end:17.67};
const step=180/56;
export const layout={C:180,h:300,period:1000/499.654,phase:.499654,rf:2.5*step,rf2:180-2.5*step,inS:-1.298,aim:-.012};
const idx=Array.from({length:56},(_,k)=>k);
export const synQ=idx.map(k=>[k*step,k%2?.26:.36,k%2?'QD':'QF']);
export const synB=idx.filter(k=>![0,2,25,27].includes(k%28)).map(k=>(k+.5)*step);
export const synS=idx.filter(k=>![0,1,3,25,27,28,29,30,52,55].includes(k)).map(k=>[k*step+.379,k%2?-1:1]);
export const synC=idx.map(k=>[(k*step+180-.364)%180,k%2?-1:1]);
export const synBPM=idx.filter(k=>![0,1,27,28,29,55].includes(k)).map(k=>[(k*step+180-.519)%180]);
export const injS=1.562,kickS=84.413,exitS=90.481,bump=[85.284,92.64,96.067];
export const Lq=[1.057,1.967,3.141,4.802,6.064,9.612,10.628,12.33,13.615,14.879,16.087],
 Lscm=[.66,8.12,17.028],Lcorr=[1.295,1.53,2.806,5.132,10.898,12.636,16.48,16.744],
 lbtSlit=2.409;
export const h0=4.241,hLimit=h0+43.898;
export const Hq=[3.093,5.382,7.706,10.822,13.762,17.93,18.913,22.026,23.701,29.883,30.51,33.382,38.902,40.285],
 Hcorrect=[3.528,3.837,8.419,11.519,19.645,20.242,29.008,31.592,40.814,41.235],
 Hbpm=[4.032,14.977,22.531,34.02,41.571],Hscm=[2.325,9.087,24.119,42.055],Hslit=31.139;
const Htheta=.00231;
const Hmag=[['SP1',.2,.40,.32],['SP2.1',3.045,.6,3.285],['SP2.2',3.76,.6,3.285],
 ...[16.306,25.095,27.186,35,37.044].map((x,i)=>['HTB'+(i+1),h0+x,1.9,-9]),
 ['SEP2',hLimit-1.386,.8,-.052/rad],['SEP1',hLimit-.4,.8,-.052/rad]];
const psi=-Hmag.reduce((a,m)=>a+m[3]*rad,0);
export const feedTR=backward(hLimit,[0,0,-.0245],psi,Hmag);
const brYaw=psi-Htheta+Math.PI,ex=.0224;
const arc=synB.map((x,j)=>['BD'+(j+1),x,1.9,-7.5]);
const br0=orbit(layout.C,[0,0,0],brYaw,arc,true);
export const feedBooster=orbit(layout.C,sub(feedTR.at(0),br0.local(exitS,ex)),brYaw,arc,true);
export const center=mul(add(feedBooster.at(0),feedBooster.at(90)),.5);
const slope=-.0169;
export const injX=x=>Math.max(0,(x<0?x*slope:0)+Math.min(0,x-injS)*layout.aim);
const lb=[['LAB1',.22,.44,-15],['LTB1',4.234,.42,-15],['LTB2',11.203,.42,15],['SI',17.616,.4,15+Math.atan(slope)/rad]];
export const feedLBT=backward(17.816,feedBooster.local(layout.inS,injX(layout.inS)),brYaw,lb);
export const feedLine=backward(19.394,feedLBT.at(0),brYaw,[]);
export const gunPort=feedLine.at(0);
const joint=feedLBT.at(0);
export const feedDump=orbit(4.991,joint,brYaw);
export const feedSpectro=orbit(2.927,joint,brYaw-45*rad);
export const feedEnd={focus:[0,0,-.0245],distance:.182,direction:unit([-.24,1,.52])};
