import {feedLine as sac,gun,BC1,BC2,BC3,mid,compressors,modules,columns} from './sac-feed-orbit.js';
export {gun,BC1,BC2,BC3,mid,compressors,modules,columns};
import {add,sub,unit,mul,TAU,clamp,rad} from './sp8-time.js';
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

export const layout={C:603,junction:304,offset:-.0217,bump:-.0124,h:2436,rate:508.58,master:238,drop:9};
const downward=[135.36,140.131],V=1.941,sep=4.771;
function elev(y,k,delta){
 return [[y,k],[y+sep,k],[y+delta,-k],[y+delta+sep,-k]];
}
const z0=orbit(81,[0,0,0],0,elev(1,-5,52).map(([x,a])=>['v',x,V,a,'V']));
const delta=52+(9+z0.at(81)[1])/sin(10*rad);
const firstV=elev(downward[0],-5,delta),lastV=elev(495,5,delta);
const route0=[
 ['Switch',.55,.95,1.5],
 ...[15.4,34.032,45.289,60.69,71.95,87.377,98.634,114.135,123.843].map((s,i)=>['BH'+(i+1),s,2.252,i?6:5.7]),
 ...firstV.map(([s,a],i)=>['BV'+(i+1),s,V,a,'V']),
 ['Merge',304.9,2.82,-6.8],['H1',313.71,3.16,-7.2],['H2',322.91,3.16,-7.2],['H3',331.73,2.82,-6.8],
 ...[445.5,454.64,464.11,473.23].map((s,i)=>['H'+(i+4),s,3.12,6.73]),
 ...lastV.map(([s,a],i)=>['U'+(i+1),s,V,a,'V']),
 ['H8',571.35,3.54,-8.0],['H9',580.23,3.54,-8.0],['H10',591.67,2.44,-4.4],
 ['Septum 5',596.71,1.73,-3.21],['Septum 6',598.544,1.61,-2.94],
 ['Septum 7',600.243,.884,-1.36],['Septum 8',602.35,1.30,-.92]
];
const yaw0=-route0.reduce((x,m)=>m[4]?x:x+m[3]*rad,0);
export const feedTR=backward(layout.C,[0,0,layout.offset],yaw0,route0);
export const origin=feedTR.at(0),center=feedTR.at(layout.junction);
const pturn=v=>axis(yaw0,0,v);
export const atLocal=([x,y,z])=>add(origin,pturn([x-sac.C,y,z]));
export const feedLine={...sac,at:s=>atLocal(sac.at(s)),dir:s=>pturn(sac.dir(s)),
 local:(s,z=0,y=0)=>atLocal(sac.local(s,z,y)),axis:(s,v)=>pturn(sac.axis(s,v)),heading:s=>yaw0+sac.heading(s)};
export const gunPort=feedLine.at(0),feedEnd={focus:[0,0,layout.offset],direction:unit([-.24,1,.52]),distance:.182};
// Station order follows the optical functions and monitor totals in
// IPAC'21 FRXA01. Local drifts between sampled stations are fitted.
const reserved=feedTR.mag.map(m=>[m.s,m.L]);
function place(x,L,margin=.198){
 let r=x;
 for(let j=0;j<3200;j++){
  r=x+(j%2?1:-1)*Math.ceil(j/2)*.021;
  if(r<=2.21||r>=595.49)continue;
  if(reserved.every(([s,d])=>Math.abs(s-r)>(L+d)*.5+margin)){reserved.push([r,L]);return +r.toFixed(5)}
 }
 throw Error('XSBT placement '+x);
}
const seq=(a,b,n)=>Array.from({length:n},(_,i)=>a+i*(b-a)/(n-1));
export const XQ=[
 ...[4.82,8.71,12.82,18.03,20.81,23.05,25.92,28.21].map(x=>[place(x,.2),.2,'QA']),
 ...[...seq(32.8,129,22),132.3,141.88,144.89,185,187.9,194.52,197.51,201].map(x=>[place(x,.2),.2,'QB']),
 ...seq(210.42,298.11,16).map(x=>[place(x,.2),.2,'QC']),
 ...[...seq(311,424,14),...seq(433,552,22),559,567,576,584,588].map((x,j)=>[place(x,.38),.38,j%2?'QF':'QD'])
].sort((a,b)=>a[0]-b[0]);
export const XB=[5.73,27,53,78,104,128,154,191.84,227,272,
 300.6,312,324,338,365,399,434,459,481,504,533,553,567,575,589].map(x=>place(x,.126));
export const XC=[3.36,130.87,301.78,337.72,480.73,557.2,594.83].map(x=>place(x,.062));
export const XP=[...seq(8.31,298.46,19),...seq(310.64,593.41,24)].map(x=>place(x,.23));
export const Xtrim=[...seq(8.13,296.6,20),...seq(312.42,590.39,16)].map(x=>place(x,.20));
export const Xslope=[firstV,lastV];
