import {add,sub,unit,mul,TAU,clamp,rad} from './soleil-time.js';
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
// Numerical stations in metres reconstructed from atcollab/MML c49a4b4
// machine/Soleil/{Booster,LT1,LT2}/Lattices and EPAC 2002 TUPRI096.
// Treat each split device as a single component at its magnetic centre.
export const gun={grid:.0021,gap:.059,valve:.132,clean:.266,coll:.492,pb:.843,b1:1.304,l1:1,
 c1:2.852,c2:9.418,len:4.5,end:13.918,fct:[.373,1.117,2.417,7.569,14.375],scm:[.718,8.72,14.889]};
export const layout={C:156.6202,h:184,arc:78.3101,offset:.021,wall:.01675,plate:.0035,rf:69.69,
  pulse:300,rate:3,period:1e3/352.202,master:352.202,phase:2.9983,hook:1.5e-3,aim:.01295,inS:-1.29410};
const repeat=c=>c.concat(c.map(x=>x+layout.arc));
export const synB=repeat([5.6311,12.56665,16.1262,19.68575,23.2453,26.80485,30.3644,33.92395,37.4835,41.2266,44.78615,48.3457,51.90525,55.4648,59.02435,62.5839,66.14345,73.079]);
export const synQ=Array.from({length:44},(_,i)=>[.2+i*3.55955,.4,i%2?'QPF':'QPD']);
export const synS=[[14.6382,-1],[18.19775,1],[21.7573,-1],[25.31685,1],[28.8764,-1],[32.43595,1],[35.9955,-1],[42.7146,-1],[46.27415,1],[49.8337,-1],[53.39325,1],[56.9528,-1],[60.51235,1],[64.0719,-1]].flatMap(([x,v])=>[x,x+layout.arc].map(s=>[s+(x<40?.119:-.119),v]));
export const synC=[[0.77,-1],[4.32955,1],[7.8891,-1],[10.52865,1],[13.8682,-1],[17.42775,1],[20.9873,-1],[24.54685,1],[28.1064,-1],[31.66595,1],[35.2255,-1],[38.78505,1],[43.4846,-1],[47.04415,1],[50.6037,-1],[54.16325,1],[57.7228,-1],[61.28235,1],[64.8419,-1],[68.40145,1],[71.041,-1],[74.38055,1]].flatMap(([x,v])=>[[x,v],[x+layout.arc,v]]);
export const synBPM=repeat([4.10955,14.0882,17.64775,28.3264,31.88595,39.00505,46.82415,50.3837,61.06235,64.6219,74.60055]);
export const injS=1.744434,kickS=79.795,exitS=86.255,bump=[80.611,87.946,91.941];
export const Lq=[1.744,2.74815,5.29815,6.39815,10.61183,12.04374,13.33708],Lscm=[1.2892,7.15841,13.06328,16.40135],Lcorr=[1.999,3.00315,6.65315,10.81683,11.78874,15.90135],lbtSlit=10.31563;
export const Hq=[5.13,6.53,17.10487,18.50487,30.58589,31.98589,33.38589],Hbpm=[24.03318,31.28589,37.60589],
 Hscm=[4.3491,12.252435,37.60589],Hcorrect=[1.975,2.275,4.705,17.52987,18.92987,30.16089,32.41089,35.58589];
const injRay=.021,exRay=-.0190,exSlope=-.0021;
const front=4.307; // exit of active extraction septum to LT2
export const h0=front,hLimit=front+41.915867;
const psi=-(4*.193789+.110+.023740-.117);
const bends=[['ESEP',.15,.30,-.007/rad],['EACT',front-.5,1,-.11/rad],
 ...[9.2262175,15.8786525,26.0746375,28.3896725].map((s,j)=>['B'+(j+1),s+front,1.052435,.193789/rad]),
 ['ACTIVE-I',39.66589+front,.50,.055/rad],['ACTIVE-II',40.26589+front,.50,.055/rad],
 ['PASSIVE',41.615867+front,.60,.02374/rad]];
export const feedTR=backward(hLimit,[0,0,injRay],psi,bends);
const brYaw=psi-exSlope-190*rad;
const arc=synB.map((x,j)=>['BD'+(j+1),x,2.16,10]);
const br0=orbit(layout.C,[0,0,0],brYaw,arc,true);
export const feedBooster=orbit(layout.C,sub(feedTR.at(0),br0.local(exitS,exRay)),brYaw,arc,true);
export const center=mul(add(feedBooster.at(0),feedBooster.at(layout.arc)),.5);
// LT1 traverses a common off-centre QPD at +0.2 m. Effective
// deflection is inferred from its field integral and kicker angle.
const run=injS-.2,quadKick=.4*.891375;
const xq=-Math.tan(layout.aim)*run,pre=Math.tan(layout.aim)-xq*quadKick;
const inRay=xq-(.2-layout.inS)*pre;
export const injX=x=>{
 const u=clamp(x,0,.4);
 return x>=injS?0:inRay+(x-layout.inS)*pre+(Math.tan(layout.aim)-pre)*(.5*u*u/.4+Math.max(0,x-.4));
};
const bStart=brYaw+Math.atan(pre)+37.5*rad;
export const feedLBT=backward(17.28517,feedBooster.local(layout.inS,inRay),bStart,[
 ['D1',7.67315,.30,-15],['D2',12.56874,.30,-15],['SEPI',17.13517,.30,-7.5]
]);
export const feedLine=backward(16,feedLBT.at(0),bStart,[]);
export const gunPort=feedLine.at(0),joint=feedLBT.at(0);
export const feedDump=orbit(3.532,feedLBT.at(feedLBT.mag[0].a),bStart,[]);
export const feedEnd={focus:[0,0,.021],distance:.182,direction:unit([-.24,1,.52])};
