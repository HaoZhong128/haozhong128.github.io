import {add,sub,unit,mul,TAU,clamp,rad} from './tps-time.js';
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

// Origin of the coordinates: nominal SR axis at the exit of the last septum.
// Local +z is inward. s=0 on the booster is the injection straight centre.
export const layout={C:496.8,br:499.654,linac:2997.912,h:828,hr:864,alpha:.00247,
 period:1000/499.654,rho:1.6/(7.5*rad),sector:82.8,rise:1000/6,rf:82.8,offset:.0245};
const six=Array.from({length:6},(_,j)=>j*layout.sector);
const stride=8.485;
const array=(n,f)=>Array.from({length:n},(_,j)=>f(j));
const bends=six.flatMap((s,k)=>[
 ['BH'+(2*k+1),s+4.52,.8,3.75],
 ...array(7,j=>['BD'+(k*7+j+1),s+41.4+(j-3)*stride,1.6,7.5]),
 ['BH'+(2*k+2),s+78.28,.8,3.75]
]);
export const synQ=six.flatMap(s=>[
 [s+3.16,.3,'Q1'],[s+3.65,.3,'Q2'],[s+8,.3,'QM'],
 ...array(8,j=>[s+41.4+(j-3.5)*stride,.3,'QF']),
 [s+74.8,.3,'QM'],[s+79.15,.3,'Q2'],[s+79.64,.3,'Q1']
]);
export const synS=six.flatMap(s=>[8.87,10.61,72.19,73.93].map((u,j)=>[s+u,.2,'S'+(1+(j===1||j===2?1:0))]));
export const synBPM=six.flatMap(s=>[5.75,...array(8,j=>40.9+(j-3.5)*stride),77.05].map(u=>s+u)).map((x,j)=>j===57?x+1:x);
export const synScreens=[2.23,84.52,166.55,247.38,331.14,415.06,494.25];
// Distances not tabulated in the 9BA drawing are fitted to the plan.
// Closed sixfold geometry and the SR centre constrain both transfer-line joins.
export const center=[-.8,0,81.76443475841818];
const relative=orbit(layout.C,[0,0,0],0,bends,true);
export const feedBooster=orbit(layout.C,sub(center,mul(relative.at(layout.C*.5),.5)),0,bends,true);
export const injS=-1.03,ki=.28,kickS=[466.02,466.67];
const effective=(a,x)=>x<a-.25?0:x>a+.25?x-a:(x-a+.25)**2;
export const injX=x=>Math.tan(.016)*effective(-ki,-x);
export const outX=x=>-Math.tan(.0026)*.5*(effective(kickS[0],x)+effective(kickS[1],x));
export const hLimit=24.25;
const theta=-11.25*rad-.0026;
const q1=(-theta+.1323-.1183)/2;
const trans=move=>backward(hLimit,[0,0,layout.offset],theta,[
 ['SE-A',.4,.8,-.0555/rad],['SE-C',1.42,1,-.0768/rad],
 ['D1',11+move,1.0457,q1/rad],['D2',18+move,1.0457,q1/rad],
 ['SI-B',hLimit-1.31,.8,.0628/rad],['SI-A',hLimit-.4,.8,.0555/rad]
]);
// Solve for the common shift of D1/D2 and the BR extraction s.
// A pair of equal same-sign bends follows the outward A/C kick.
const match=()=>{
 const r=feedBooster,h=trans(0),s=474;
 const pt=x=>r.local(x,outX(x)),p=pt(s);
 const [u,,v]=sub(pt(s+1),p),[a,,b]=sub(trans(1).at(0),h.at(0)),[m,,n]=sub(p,h.at(0));
 const shift=(v*m-u*n)/(v*a-u*b);
 return [s+(shift*a-m)/u,shift];
};
export const [exitS,dMove]=match();
export const feedTR=trans(dMove);
export const Hq=[2.72,4.09,7.764,10.76,14.07,17.68,20.617];
export const Hcorrect=[3.37,6.34,9.65,13.661,16.65,21.39];
export const Hbpm=[3.07,5.25,8.25,13.143,16.03,21.827];
export const Hscreen=[4.538,7.154,10.051,15.175,20.106];
export const Hct=[2.31,9.057,22.206];
export const Lq=[1.94,3.044,4.142,6.357,8.164,11.162,13.064,14.873,17.462,18.534,19.486];
export const Lcorr=[.49,2.484,4.577,5.927,7.648,10.261,11.626,13.897,15.498,16.835,18.95,20.329];
export const Lbpm=[1.76,3.685,7.136,10.672,13.496,15.98,18.138];
export const Lscreen=[1.128,4.314,12.083,17.084];
export const Lct=[.256,.817,8.918,20.675];
export const slit=11.421;
const angle=-.016-12*rad-11*rad;
export const feedLBT=backward(21.782,feedBooster.local(injS,injX(injS)),angle,[
 ['LTB-11',5.128,.4422,11],['SI',21.382,.8,12]
]);
export const feedDump=orbit(3.568,feedLBT.at(feedLBT.mag[0].a),angle,[['LTD-31',.2233,.4466,31]]);
export const gun={gap:.106,ct1:.212,pre:.641,pbu:1.272,fbu:1.614,lp:.088,lf:.631,len:5.2,
 tube:[2.584,8.726,14.868],screens:[.467,1.147,2.385,8.113,14.26],lens:[.322,.913,1.47]};
export const feedLine=backward(20.721,feedLBT.at(0),angle,[]);
export const gunPort=feedLine.at(0);
export const feedEnd={focus:[0,0,layout.offset],distance:.17,direction:unit([-.24,1,.52])};

