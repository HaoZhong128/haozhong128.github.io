import {add,sub,unit,mul,TAU,clamp,rad} from './tls-time.js';
const {cos,sin}=Math;
const axis=(yaw,tilt,[x,y,z])=>{
 const u=x*cos(tilt)-y*sin(tilt);
 return [u*cos(yaw)-z*sin(yaw),x*sin(tilt)+y*cos(tilt),u*sin(yaw)+z*cos(yaw)];
};
const advance=(p,d,y,t,a=0,b=0)=>{
 const avg=(x,w,f)=>f(x+.5*w)*(w?sin(.5*w)/(.5*w):1);
 return add(p,mul([.5*(avg(y+t,a+b,cos)+avg(y-t,a-b,cos)),avg(t,b,sin),.5*(avg(y+t,a+b,sin)+avg(y-t,a-b,sin))],d));
};
// Angles in the drawing turn from +x to +z. Bends are circular in either
// the local vertical or the horizontal plane. All points on a drift use
// the same local tangent used by the neighbouring element.
function orbit(C,start,angle,bends=[],loop=false){
 let x=0,p=[0,0,0],w=angle,h=0;
 const parts=[],mag=[];
 function append(b,name='',dg=0,plane='H'){
  const L=b-x;if(L<1e-9)return;
  const a=plane==='V'?0:dg,d=plane==='V'?dg:typeof plane==='number'?plane*rad:0;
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

// Station 0 is the booster injection septum exit. +z points inward in both rings.
const idx=Array.from({length:12},(_,j)=>6*j);
export const layout={C:72,h:120,br:499.654,rfSR:499.654,linac:2997.924,period:1000/499.654,
 rho:2.4/(30*rad),inS:0,rf:12,offset:.0287,rise:50,step:4,bunches:25};
export const synQ=idx.flatMap(s=>[[s+1.42,.3,'QD'],[s+4.58,.3,'QF']]);
export const synS=idx.flatMap(s=>[[s+1.07,.10,'SD'],[s+4.93,.10,'SF']]);
export const synB=idx.map(s=>s+3);
export const synBPM=idx.flatMap(s=>[s+1.676,s+4.324]).filter((v,j)=>j!==11);
export const injS=6,kickS=41.41,exitS=47.69;
export const bumps=[42.108,48.728,54.41],ctB=[36.386,53.66];
export const injNodes=[[0,29.5],[1.42,17.6],[4.58,13],[6,0]];
export const bumpNodes=[[41.41,0],[42.108,0],[43.42,7.8],[46.58,24.4],[47.69,22],[48.728,7.4],[49.42,6.7],[52.58,11.8],[54.41,0]];
function interp(m,s){
 const j=m.findIndex(([x])=>x>=s);
 if(j<=0)return j===0?m[0][1]:m.at(-1)[1];
 const [a,b]=m[j-1],[c,d]=m[j];
 return b+(d-b)*(s-a)/(c-a);
}
export const injX=s=>.001*interp(injNodes,s);
export const bumped=s=>-.001*interp(bumpNodes,s);
export const outX=s=>bumped(s)-.007*interp([[kickS,0],[43.42,.32],[46.58,1.29],[exitS,1]],s);
export const hLimit=69.774,h0=0;
const vL=1.2,vA=15*rad,v1=44.77;
const v2=v1+vL+(4.15-2*vL*(1-cos(vA))/vA)/sin(vA);
export const Hq=[4.16,5.76,14.56,16.37,24.17,28.09,31.69,38.89,40.64,42.10,48.61,50.88,59.08,62.73,63.46,66.34,67.02];
export const Hcorrect=[1.542,13.06,20.749,43.049,45.618,61.738,64.962,68.013];
export const Hbpm=[6.31,17.55,28.79,43.784,58.322,63.079,67.516];
export const Hscreen=[1.104,10.61,23.42,43.325,51.409,62.5,67.297,68.452];
export const hBends=[
 ['B1',.414,.828,-10],['B2',12.42,.8,-10],['B3',19.85,.8,-11.5],
 ['B4',v1,vL,15,'V'],['B5',v2,vL,-15,'V'],
 ['B6',64.264,.8,10],['B7',65.534,.8,10],['B8',hLimit-.45,.9,10]
];
const yawExit=1.5*rad;
export const feedTR=backward(hLimit,[0,0,layout.offset],yawExit,hBends);
const arc=synB.map((s,j)=>['D'+(j+1),s,2.4,30]);
const turn=yawExit-240*rad;
const relative=orbit(72,[0,0,0],turn,arc,true);
export const feedBooster=orbit(72,sub(feedTR.at(0),relative.local(exitS,outX(exitS))),turn,arc,true);
export const center=mul(add(feedBooster.at(0),feedBooster.at(36)),.5);
export const Lq=[.467,.942,1.441,2.824],Lcorr=[.263,.706,1.195,2.465];
export const gun={gap:.106,L1:.316,L2:.652,L3:1.006,chop:.778,pre:.866,ct1:.187,ct2:.947,stem:.476,
 start:1.115,len:28*299.792458/layout.linac};
gun.end=gun.start+gun.len;gun.ct3=gun.end+.129;
const direction=turn-80*rad-.00836;
export const feedLBT=backward(3.416,feedBooster.local(0,injX(0)),direction,[['LTB',2.019,.649,60],['SI',3.22,.392,20]]);
export const feedLine=backward(gun.ct3,feedLBT.at(0),direction,[]);
export const gunPort=feedLine.at(0);
export const feedDump=orbit(3.624,feedTR.at(v1-vL/2),feedTR.heading(v1-vL/2));
export const feedEnd={focus:[0,0,layout.offset],distance:.17,direction:unit([-.24,1,.52])};

