import {softPort,hardPort} from './pal-feed.js';
import {TAU,clamp,add,mul,sub,unit,ease} from './pal-time.js';
const hc=1.239841984e-6,step=6.05;
function branch(hard){
 const origin=hard?hardPort:softPort,energy=hard?8.23:3.15,photon=hard?9000:776,period=hard?.026:.035;
 const gamma=energy/.00051099895,lambda=hc/photon,K=Math.sqrt(2*(2*lambda*gamma**2/period-1)),n=hard?21:7;
 const periods=hard?192:142,margin=(5-periods*period)*.5;
 const field=K/(93.3729*period),amplitude=K*period/(TAU*gamma);
 const modules=Array.from({length:n},(_,j)=>{
  const a=(j+(hard&&j>=8?1:0))*step;
  return {a,b:a+5,start:a+margin,end:a+5-margin,i:j+1,c:a+2.5};
 });
 const length=modules.at(-1).b,axis=x=>add(origin,[x,0,0]),end=axis(length);
 const gaps=Array.from({length:hard?21:6},(_,i)=>i*step+5);
 return {origin,energy,photon,period,gamma,lambda,K,n,periods,field,amplitude,margin,modules,length,axis,end,gaps,hard};
}
export const SX=branch(false),HX=branch(true);
export const sxExit=SX.end,hxExit=HX.end,hxWorld=p=>add(hxExit,p),sxWorld=p=>add(sxExit,p);
export const seed={start:8*step,L:5,center:8*step+2.5,delay:20,thickness:.0001,
 theta:Math.asin(HX.lambda*2/3.567e-10),width:.5,delta:.299792458e-6*20};
const b=.48,c=.86,X=seed.start+.23;
export const chicane=[[X,1],[X+b+c,-1],[X+5-.46-2*b-c,-1],[X+5-.46-b,1]].map(([a,n])=>({a,n,b:a+b,c:a+b/2,l:b}));
// Four symmetric finite magnets with linear slope ramps. Solve for
// peak slope using the extra path length, not a transverse guess.
function excess(m){
 let v=c*(Math.sqrt(1+m*m)-1);
 for(let j=0;j<128;j++)v+=2*b*(Math.sqrt(1+((j+.5)*m/128)**2)-1)/128;
 return 2*v;
}
let lo=0,hi=.01;
for(let j=0;j<46;j++){const h=(lo+hi)*.5;if(excess(h)>seed.delta)hi=h;else lo=h;}
seed.angle=lo;seed.offset=(b+c)*lo;seed.R56=2*seed.delta;
export function detour(x){
 if(x<=X||x>=chicane[3].b)return {z:0,dz:0};
 let z=0,dz=0;
 for(const m of chicane){
  const t=clamp(x-m.a,0,b),k=m.n*lo/b;
  z+=k*t*(x-m.a-.5*t);dz+=k*t;
 }
 return {z,dz};
}
// Excess trajectory length from the upstream face. Integrate the
// paraxial m²/2 exactly on every linear slope ramp, then rescale to
// the path-length solution used to set the full chicane delay.
export function delayAt(x){
 let q=0,p=0,at=X;
 for(const magnet of chicane){
  q+=p*p*clamp(x-at,0,magnet.a-at);
  const u=clamp(x-magnet.a,0,b),end=p+u*magnet.n*lo/b;
  q+=u*(p*p+p*end+end*end)/3;
  p=end;at=magnet.b;
 }
 return seed.delay*clamp(q/(2*lo*lo*(c+2*b/3)));
}
export const scale=b=>b.hard?4200:1800;
export function pathPoint(B,x,magnify=1){
 if(B.hard&&x>=seed.start&&x<=seed.start+5)return add(B.axis(x),[0,0,detour(x).z]);
 const m=B.modules.find(d=>d.start<x&&x<d.end);
 if(!m)return B.axis(x);
 const phase=TAU*(x-m.start)/B.period,edge=ease(x,m.start,m.start+.38*B.period)*ease(x,m.end,m.end-.38*B.period);
 return add(B.axis(x),[0,0,B.amplitude*magnify*edge*Math.cos(phase)]);
}
export function lengthInField(B,x){return B.modules.reduce((z,m)=>z+clamp(x-m.start,0,m.end-m.start),0);}
export const moduleAt=(B,x)=>B.modules.find(m=>x<m.b)?.i||B.n;
// The vertical extraction line is dimensioned for clarity. Preserve
// the observed Q/Q, screen and shield order; distances are schematic.
export function terminal(B){
 const a=1.14,pitch=B.hard?1.64:1.27,l=pitch-.21,angle=B.hard?.235:.272;
 const bends=Array.from({length:3},(_,i)=>({a:a+i*pitch,b:a+i*pitch+l,l}));
 const rear=bends.at(-1).b,Q=[rear+1.35,rear+2.29],screen=rear+3.61,end=Q[1]+4;
 const pose=s=>{
  let x=0,h=0,theta=0,start=0;
  for(const m of bends){
   const len=clamp(s-start,0,m.a-start);
   x+=len*Math.cos(theta);h-=len*Math.sin(theta);
   const v=clamp(s-m.a,0,l),t=angle*v/(3*l),r=l*3/angle;
   x+=r*(Math.sin(theta+t)-Math.sin(theta));h+=r*(Math.cos(theta+t)-Math.cos(theta));
   theta+=t;start=m.b;
  }
  const tail=Math.max(0,s-start);
  return {p:add(B.end,[x+tail*Math.cos(theta),h-tail*Math.sin(theta),0]),dir:[Math.cos(theta),-Math.sin(theta),0],theta};
 };
 const at=s=>pose(s).p,dir=s=>pose(s).dir;
 const local=(s,z=0,y=0)=>{const m=pose(s);return add(m.p,[y*Math.sin(m.theta),y*Math.cos(m.theta),z]);};
 return {B,a,bends,rear,angle,Q,screen,end,at,dir,pose,local};
}
export const sxDump=terminal(SX),hxDump=terminal(HX);
// 2019 SSS commissioning optics, table 1. The model places the
// effective photon origin at the centre of the final SX1 module.
const ref=SX.modules.at(-1).c;
export const SSS={origin:ref,GA:35,GMD:40,M1:59.61,M2:61.068,jaws:68,M3:68.51,G:69.01,C1:72.01,C2:81.01,
 slit:89.01,waist:93.01,MCP:100,pol:105,filter:106,M4:111.01,M5:111.51,sample:113.01,ccd:113.52};
const {M1,M2,M3,G,M4,M5}=SSS;
const deflect=.03488,grooves=2e5,alpha=.5*deflect-Math.asin(SX.lambda*grooves/(2*Math.sin(.5*deflect))),beta=deflect-alpha;
Object.assign(SSS,{alpha,beta,grooves});
export function dispersion(E){
 const db=Math.acos(Math.cos(alpha)-hc/E*grooves)-beta;
 return -20*Math.tan(db);
}
const segments=[[M1,0,0],[M2,0,.024],[M3,0,0],[G,deflect,0],[M4,0,0],[M5,0,.02],[Infinity,-.02,.02]];
let begin=0,p=SX.axis(ref);
const optics=segments.map(([end,v,h])=>{
 const d=[Math.cos(v)*Math.cos(h),Math.sin(v),Math.cos(v)*Math.sin(h)];
 const m={a:begin,b:end,p,d};if(isFinite(end))p=add(p,mul(d,end-begin));begin=end;
 return m;
});
const section=z=>optics.find(d=>d.b>z);
export function sssAt(z){const seg=section(z);return add(seg.p,mul(seg.d,z-seg.a));}
export const sssDir=z=>section(z).d;
export function sssLocal(z,h=0,v=0){
 const [x,y,w]=sssDir(z),r=Math.hypot(x,w);
 return add(sssAt(z),[-h*w/r-v*x*y/r,v*r,h*x/r-v*w*y/r]);
}
export const sssSample=sssAt(SSS.sample),sssEnd=sssAt(SSS.ccd);
export function sssEnvelope(z){
 const h=z<M2?.003: z<M4?Math.abs((z-SSS.waist)/(M2-SSS.waist))*.003:Math.abs((SSS.sample-z)/2)*.003*18/(SSS.waist-M2);
 const v=z<M3?.0021:z<M5?Math.abs((z-SSS.slit)/(M3-SSS.slit))*.0021:Math.abs((SSS.sample-z)/1.5)*.0021*22.5/(SSS.slit-M3);
 return [Math.hypot(h,.000022),Math.hypot(v,.000009)];
}
