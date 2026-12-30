import {add,sub,unit,mul,TAU,clamp,rad} from './sls-time.js';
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
export const gun={grid:.0023,gap:.061,wcm:.142,shb:.478,b1:.817,l1:4*.6*.1/3,b2:1.097,l2:16*.95*.1*4/9,
 ict:2.09,c1:2.269,c2:8.944,len:5.20,end:14.144,ict2:14.434,sm:14.753};
export const layout={C:270,h:450,arc:90,BD:1.26,BF:1,BDdeg:6.441,BFdeg:1.1296,exOffset:-.0147816,
 inOffset:.020,offset:.007,wall:.0055,thick:.0265,plate:.001,angle:1.052753*rad,thin:.01344,rf:90,inS:-1.003};
const arc=[],Bq=[],sext=[],corr=[];
for(let k=0;k<3;k++){
 const d=k*90;
 for(let j=0;j<16;j++){
  const x=d+5.82+5.14*j;
  arc.push(['BD',x+.63,1.26,6.441]);
  if(j<15){
   arc.push(['BF',x+3.20,1,1.1296]);
   if(j%5===1)sext.push([x+1.623,-1],[x+4.121,1]);
   corr.push(x+4.728);
  }
 }
 corr.push(d+2.02,d-2.02,d+.193);
 for(const j of [-1,1])Bq.push([d+j*2.486,.22,'QD'],[d+j*3.057,.40,'QF'],[d+j*4.848,.22,'QE']);
}
export const synQ=Bq,synS=sext,synC=corr;
const temp=orbit(270,[0,0,0],0,arc,true);
export const exitS=arc[86][1]+.63,kickS=exitS-4.419,injS=.973;
const boStart=sub([-23.079143,0,6.40089],temp.at(exitS));
export const feedBooster=orbit(270,boStart,0,arc,true);
export const center=mul(add(add(feedBooster.at(0),feedBooster.at(90)),feedBooster.at(180)),1/3);
export const kickerAngle=.28*rad;
export const injectorAim=-.020/(injS-layout.inS);
const injectorYaw=injectorAim-35*rad;
const LB=[['BY',1.635,.42,15],['BI',8.59,.434,12],['YIN',15.623,.754,8]];
export const feedLBT=backward(16,feedBooster.local(layout.inS,layout.inOffset),injectorYaw,LB);
export const feedLine=backward(15.01,feedLBT.at(0),injectorYaw,[]);
export const gunPort=feedLine.at(0),joint=feedLBT.at(0);
export const feedDump=orbit(3.18,feedLBT.at(feedLBT.mag[0].a),injectorYaw,[]);
export const Lq=[.343,.705,1.052,3.60,4.036,4.491,10.11,10.47,10.91,13.794];
export const Lbpm=[2.206,7.52,12.754],Lscm=[2.411,5.749,8.015,13.354],LIct=[.111,14.601];
export const lbtSlit=6.895;
// The extraction point is the end of BD-6E upstream of YEX.
// Fit the YEX start and final residual drift to the specified Y12 exit.
const y12Projection=1.9;
const y12Angle=6.790418,exDir=-23.12967*rad;
function btrSections(d,l){
 return [['YEX',d+.52,1.04,-6.47],['B1',5.55,1.10,8.2],['B2',11.41,1.1,8.2],
  ['B3',12.84,1.1,23.12967+6.47-16.4-y12Angle-1.052753],['PM1',l-.809,.35,y12Angle/2],['PM2',l-.175,.35,y12Angle/2]];
}
const target=[-1.9,0,layout.thick];
const bdExit=feedBooster.local(exitS,layout.exOffset);
function traceY(d,l){return orbit(l,bdExit,exDir,btrSections(d,l))}
const inv=v=>traceY(...v).at(v[1]);
const seed=[.38,22.388],p=inv(seed),a=sub(inv([seed[0]+1,seed[1]]),p),b=sub(inv([seed[0],seed[1]+1]),p),r=sub(target,p);
const den=a[0]*b[2]-a[2]*b[0],d=seed[0]+(r[0]*b[2]-r[2]*b[0])/den;
export const hLimit=seed[1]+(r[2]*a[0]-r[0]*a[2])/den;
const main=traceY(d,hLimit);
// The first two shared quadrupoles use equivalent finite steering sections.
// Match the coordinates of the 26.5 mm thick septum port to the 7 mm
// injection point beyond the 300 mm, 13.44 mrad thin septum.
const thinStart=-.300*Math.sin(layout.thin)/layout.thin;
const zThin=layout.offset+.300*(1-Math.cos(layout.thin))/layout.thin;
const u0=-Math.tan(layout.angle),u2=-Math.tan(layout.thin);
const u1=(zThin-layout.thick-.26*u0-(thinStart+.69)*u2)/.95;
export const hx=x=>{
 const mean=(z,l,h)=>z<l?0:z<h?(z-l)**2/2/(h-l):z-(l+h)/2;
 const s=x-1.9;
 return layout.thick+x*u0+(u1-u0)*mean(s,-1.7525,-1.5275)+(u2-u1)*mean(s,-.8025,-.5775);
};
const YL=y12Projection+thinStart;
const thin=orbit(.300,[thinStart,0,zThin],-layout.thin,[['Y3',.150,.300,layout.thin/rad]]);
const hEnd=hLimit+YL+.30;
function f(x){
 const u=x-hLimit;
 if(u<0)return {pos:main.at(x),w:main.heading(x)};
 if(u>=YL)return {pos:thin.at(u-YL),w:thin.heading(u-YL)};
 return {pos:[u-1.90,0,hx(u)],w:Math.atan((hx(u+1e-6)-hx(u-1e-6))*5e5)};
}
const to=(x,v)=>axis(f(x).w,0,v);
export const feedTR={C:hEnd,mag:main.mag.concat([{name:'Y3',a:hEnd-.30,b:hEnd,L:.30,s:hEnd-.15,turn:layout.thin}]),
 at:x=>f(x).pos,heading:x=>f(x).w,dir:x=>to(x,[1,0,0]),axis:to,local:(x,z=0,y=0)=>add(f(x).pos,to(x,[0,y,z]))};
export const Hq=[[3.072,.22,'QX'],...[4.22,4.57,6.55,6.88,7.239,7.576].map(x=>[x,.15,'QA']),
 ...[8.312,8.641,9.008,9.34].map(x=>[x,.15,'QB']),
 ...[13.974,15.274,16.299,17.621].map(x=>[x,.40,'QC'])];
export const Hbpm=[3.49,7.961,10.537,15.89,18.812,20.117,hLimit+.013],Hscm=[10.537,15.89,20.117],Hict=9.197;
export const Hblm=[7.72,10.242,16.89,20.44,hLimit+.10];
export const Hcorrect=[2.683,2.872,3.684,3.873,14.332,14.58,18.156,18.455,20.567,20.793];
export const feedEnd={focus:[0,0,.007],distance:.061,direction:unit([-.24,1,.52])};
