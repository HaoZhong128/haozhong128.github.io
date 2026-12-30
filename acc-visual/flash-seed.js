import {longitudinalMap} from './flash-chicane.js';
import {lerp,clamp,fraction,smooth,unit,add,mul,sub,mix} from './flash-time.js';
export const seedStages=['halo','singleSeed','tenth','coupleUV','modOne','overfold','modTwo','echoBands','planar','apple','polarisation','lola','separateXUV','terahertz','pit','offsetMirrors','fl10'];
const pi=Math.PI,tau=2*pi,deg=pi/180,sq=x=>x*x;
const ease=(f,a=0,b=1)=>smooth(fraction(f,a,b));
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
export const gamma=700/.51099895;
const k=343/300,h=11*k-1,B1=3.77,B2=.368845378635,B=.097;
const shear=(b,nm)=>b*nm*1e-9*700/.05/tau;
export const laser={hghg:30,eehg:343/h,echoR:[shear(B1,343),shear(B2,343)],singleR:shear(B,300),B1,B2,B,k};
// Two optical phases are tracked separately. Positive shear refers to
// the distance coordinate increasing towards the bunch head.
export function phaseMap(dual,t,u,p,m1=1,c1=1,m2=1,c2=1){
 if(dual){p+=3*m1*Math.sin(t);t+=B1*c1*p;u+=k*B1*c1*p;}
 p+=(dual?3:12)*m2*Math.sin(u);
 if(dual){t+=B2*c2*p;u+=k*B2*c2*p;}else u+=B*c2*p;
 return {t,u,p};
}
// Angular integral for J_n. Phase averaging gives an analytic 1D
// Fourier coefficient for a Gaussian initial energy distribution.
function J(n,x){
 let y=0;
 for(let i=0;i<128;i++){const t=i*tau/128;y+=Math.cos(n*t-x*Math.sin(t));}
 return y/128;
}
export function phaseBunching(dual,m1,c1,m2,c2){
 const a=dual?h*B2*c2:10*B*c2,r=dual?a-B1*c1:a;
 return Math.exp(-.5*r*r)*Math.abs((dual?J(1,3*m1*r):1)*J(dual?11:10,a*(dual?3:12)*m2));
}
// The plotted central slice is a local window. Invert each symplectic
// shear and modulation to obtain the initial Gaussian density.
export function density(s,nm,p){
 const {dual,m1,c1,m2,c2}=s;
 let t=tau*nm/(dual?343:300)-(dual?B2:B)*c2*p;
 p-=(dual?3:12)*m2*Math.sin((dual?k:1)*t);
 if(dual){t-=B1*c1*p;p-=3*m1*Math.sin(t);}
 return Math.exp(-.5*p*p);
}
function chicane(id,a,w,d,D,r56){
 // Hard-edge sectors at fixed longitudinal stations. The drift between
 // dipoles changes optical path with momentum as well as the sector itself.
 const comp=t=>4*w*(1/Math.cos(t)-t/Math.sin(t))+2*d*sq(Math.tan(t))/Math.cos(t);
 let lo=.00001,hi=.12;
 for(let i=0;i<52;i++){const t=(lo+hi)/2;if(comp(t)<r56)lo=t;else hi=t;}
 const theta=r56?(lo+hi)/2:1.4*deg,curvature=Math.sin(theta)/w;
 const pieces=[],bends=[],edges=[a];
 let x=a,y=0,u=0;
 function sample(p,x){
  const dx=x-p.a;
  if(!p.c)return [p.y+dx*Math.tan(p.u),p.u];
  const ang=Math.asin(Math.sin(p.u)+p.c*dx);
  return [p.y+(Math.cos(p.u)-Math.cos(ang))/p.c,ang];
 }
 for(const [length,q] of [[w,1],[d,0],[w,-1],[D,0],[w,-1],[d,0],[w,1]]){
  const p={a:x,b:x+length,y,u,c:q*curvature};pieces.push(p);
  if(q)bends.push({x:x+length/2,angle:q*theta,length:theta/curvature});
  x+=length;edges.push(x);[y,u]=sample(p,x);
 }
 const mid=(a+x)/2,b=x;
 const at=x=>x<=a||x>=b?[0,0]:sample(pieces.find(p=>x<=p.b),x);
 return {id,a,b,mid,theta,at,edges,bends,map:longitudinalMap(a,w,d,b-a,theta),r56:comp(theta),height:at(mid)[0]};
}
const third=r=>chicane('echoBands',180.1,.268,1.39,.64,r);
export const chicanes=[chicane('coupleUV',163.35,.29,.44,.76,0),chicane('overfold',170,.43,1.7,1.08,laser.echoR[0]),third(laser.echoR[1])];
const dba=[223.15,228.85],bendWidth=.72,db=-2.5*deg;
const curves=dba.map((a,i)=>{
 const u=i*db,c=(Math.sin(u+db)-Math.sin(u))/bendWidth;
 return {a,b:a+bendWidth,u,c};
});
function arc(x){
 let z=0,t=0;
 for(const p of curves){
  if(x<=p.a)break;
  if(p!==curves[0])z+=(p.a-curves[0].b)*Math.tan(t);
  t=Math.asin(Math.sin(p.u)+Math.min(bendWidth,x-p.a)*p.c);
  z+=(Math.cos(p.u)-Math.cos(t))/p.c;
 }
 if(x>curves[1].b)z+=(x-curves[1].b)*Math.tan(t);
 else if(x>curves[0].b&&x<=curves[1].a)z+=(x-curves[0].b)*Math.tan(t);
 return [z,t];
}
function route(chicanes){
 const vertical=x=>chicanes.find(c=>c.a<x&&c.b>x)?.at(x)||[0,0];
 return {chicanes,a:158,b:249.85,edges:[...chicanes.flatMap(c=>c.edges),...curves.flatMap(c=>[c.a,c.b])],
  at:x=>[x,vertical(x)[0],arc(x)[0]],
  dir:x=>{const y=vertical(x)[1],z=arc(x)[1];return [Math.cos(y)*Math.cos(z),Math.sin(y),Math.sin(z)];}};
}
export const seedLine=route(chicanes),singleLine=route([...chicanes.slice(0,2),third(laser.singleR)]);
// Effective magnetic periods are shorter than device envelopes. The THz
// unit's lengths are along its own tilted axis, not projected on the linac.
function undulator(id,kind,a,L,period,n,lambda,max){
 const cos=kind==='THz'?Math.cos(2*db):1,span=(L-n*period)*cos/2;
 const K=Math.sqrt((2*gamma**2*lambda*1e-9/period-1)*(kind==='UE35'?1:2));
 return {id,kind,a,b:a+L*cos,L,period,n,lambda,K,max,begin:a+span,end:a+L*cos-span,cos};
}
export const modulators=[undulator('modOne','U84',167,2.5,.084,27,343,10.6),undulator('modTwo','U84',177,2.5,.084,27,300,10.6)];
export const radiators=[...many(3,i=>undulator('planar','U32',185.45+i*3.05,2,.0314,61,laser.eehg,2.7)),
 ...many(6,i=>undulator(i?'polarisation':'apple','UE35',194.95+i*3.75,2.5,.035,70,laser.eehg,3.9))];
export const thz=undulator('terahertz','THz',243,4.4,.4,9,50000,41.1);
export const devices=[...modulators,...radiators,thz];
export const lolaKick=t=>1e6*(10/700)*Math.sin(tau*2.856e9*t*1e-15);
export const halo=Array.from({length:84},(_,i)=>[.063*Math.sin(i*2.4),.024*Math.cos(i*2.4),i/83]);
export const haloWidth=.33;
export const pass=x=>1-halo.filter(([y,z,u])=>Math.abs(y)>.023&&x+haloWidth*(u-.5)>=161.27).length/(768+halo.length);
export const transmitted=f=>Math.exp(-1.22*clamp(f));
export const gain=x=>1/(1+Math.exp(-(x-5.4)*1.22));
function line(points){
 const lengths=[0];
 for(let j=1;j<points.length;j++)lengths.push(lengths[j-1]+Math.hypot(...sub(points[j],points[j-1])));
 const C=lengths.at(-1),at=s=>{
  let j=1;while(j<points.length-1&&s>lengths[j])j++;
  return mix(points[j-1],points[j],fraction(s,lengths[j-1],lengths[j]));
 };
 return {points,C,at,lengths};
}
const exit=seedLine.at(seedLine.b),t=seedLine.dir(seedLine.b),down=[0,-1,0];
const theta=50*deg,R=1.1/theta;
const bend=a=>add(exit,add(mul(t,R*Math.sin(a)),mul(down,R*(1-Math.cos(a)))));
const endDir=add(mul(t,Math.cos(theta)),mul(down,Math.sin(theta)));
export const dumpPath=line([...many(51,i=>bend(theta*i/50)),add(bend(theta),mul(endDir,3.96))]);
export const thzPath=line([exit,add(exit,mul(t,(260-exit[0])/t[0]))]);
export const xuvPath=line([[dba[0],0,0],[233.7,0,0],[233.7+.4/Math.tan(3*deg),0,.4],[260,0,.4]]);
export function photonAt(x){
 const p=xuvPath.points;return [x,0,.4*fraction(x,p[1][0],p[2][0])];
}
export function wiggle(route,x){
 const p=route.at(x),u=devices.find(r=>x>r.begin&&x<r.end);
 if(!u)return p;
 const n=(x-u.begin)/(u.period*u.cos),w=2*pi*n,a=u===thz?.036:u.kind==='U84'?.006:.0039;
 const e=smooth(n*1.4)*smooth((u.n-n)*1.4);
 const d=route.dir(x);
 return add(p,mul([-d[2]*Math.sin(w),u.kind==='UE35'?Math.cos(w):0,d[0]*Math.sin(w)],a*e));
}
const eye=[-.16,.90,.75],side=[-.11,.23,1],high=[-.13,1,.43],back=[.18,1,.70],angled=[.83,.51,.73],pitEye=[-.21,.33,.94];
const camera=[
 [[0,158,5.2,eye],[.28,159.3,2.1,side],[.46,161.27,1.45,[-.06,.40,1]],[.57,161.55,1.42,[-.06,.40,1]],[.83,167.1,7.7,eye],[1,171.9,2.2,side]],
 [[0,171.9,2.2,side],[.22,173.8,1.29,side],[.48,177.22,.57,high],[.82,178.75,.39,high],[1,179.7,1.16,side]],
 [[0,179.7,1.16,side],[.32,181.7,1.48,side],[.64,183.32,.86,side],[.88,184.71,.55,high],[1,185.04,.56,high]],
 [[0,185.04,.56,high],[.2,174.35,39,eye],[.42,163.45,4.8,side],[.72,164.9,.74,side],[1,166.55,.84,side]],
 [[0,166.55,.84,side],[.35,167.4,.46,high],[.72,168.46,.41,high],[1,169.83,1.4,side]],
 [[0,169.83,1.4,side],[.36,172.3,2.21,side],[.6,173.1,1.38,side],[1,176.54,1.62,side]],
 [[0,176.54,1.62,side],[.34,177.51,.44,high],[.74,178.87,.39,high],[1,179.7,1.16,side]],
 [[0,179.7,1.16,side],[.41,182.4,1.65,side],[.76,184.49,.63,side],[1,185.04,.48,high]],
 [[0,185.04,.48,high],[.23,185.84,.36,high],[.52,186.93,.39,high],[.8,191.65,4.6,high],[1,194.21,2.7,eye]],
 [[0,194.21,2.7,eye],[.23,195.14,.55,angled],[.56,195.93,.25,angled],[.8,196.42,.31,high],[1,198.55,2.82,eye]],
 [[0,198.55,2.82,eye],[.25,199.73,.28,angled],[.56,202.14,.63,angled],[.78,211.3,8.4,eye],[1,217.35,3.2,eye]],
 [[0,217.35,3.2,eye],[.3,219.6,2.41,high],[.57,221.94,.54,high],[.74,222.31,.69,high],[1,222.82,2.73,eye]],
 [[0,222.82,2.73,eye],[.22,223.8,2.29,high],[.6,229.8,5,high],[.82,234.96,12.55,high],[1,242.51,4.1,eye]],
 [[0,242.51,4.1,eye],[.29,243.89,2.33,high],[.71,246.13,2.37,high],[1,249.85,3.36,pitEye]],
 [[0,0,3.36,pitEye],[.31,.7,2.79,pitEye],[.67,3.63,4.8,pitEye],[.924,dumpPath.C,4.5,pitEye],[1,dumpPath.C,4.5,pitEye]],
 [[0,0,4.5,pitEye],[.26,242,34,eye],[.4,232.17,5.3,high],[.55,233.81,1.9,high],[.78,239.36,8.7,high],[.9,241.16,2.17,[-.15,1,.012]],[.96,241.8,2.23,[-.15,1,.012]],[1,243.09,2.88,eye]],
 [[0,243.09,2.88,eye],[.25,244.82,1.91,side],[.75,254.27,6.74,eye],[1,260,6.2,back]]
];
export function seedState(stage,time){
 const i=seedStages.indexOf(stage);if(i<0)return null;
 const f=clamp(time),keys=camera[i];let j=1;
 while(j<keys.length-1&&f>keys[j][0])j++;
 const [a,s,d,u]=keys[j-1],[b,e,r,v]=keys[j],w=ease(f,a,b),x=lerp(s,e,w);
 const dual=i>=3,route=dual?seedLine:singleLine;
 const heading=i===14?dumpPath.at(x):i>=15?photonAt(x):route.at(x);
 // Give the two beams a shared frame during their separation, then
 // follow the electrons alone. Their path lengths advance together.
 const lightDistance=i===14?x+Math.max(0,f-.924)*dumpPath.C:0;
 const split=(i===12||i===13) ? .42*ease(x,228,242.51)*(1-ease(x,242.51,243.75)):0;
 const diverge=i===14 ? .42*ease(f,.17,.47)*(1-ease(f,.67,.924)):0;
 const focus=i===15&&j===1?mix(dumpPath.points.at(-1),photonAt(e),w)
  :diverge?mix(heading,thzPath.at(lightDistance),diverge)
  :split?mix(heading,photonAt(x),split):heading;
 const blank=i===3&&f<.42||i===14&&f>=.924||i>=15;
 const point=blank?null:i===14?heading:wiggle(route,x);
 const part=o=>fraction(x,o.begin??o.a,o.end??o.b),m1=dual?part(modulators[0]):0,c1=dual?chicanes[1].map.fraction(x):0,m2=part(modulators[1]),c2=route.chicanes[2].map.fraction(x);
 const modules=radiators.reduce((n,q)=>n+part(q),0),bh=phaseBunching(dual,m1,c1,m2,c2);
 return {stage,f,i,x,dual,route,focus,direction:unit(mix(u,v,w)),distance:lerp(d,r,w)+5*diverge,point,lightDistance,
  m1,c1,m2,c2,bh,modules,gain:gain(modules),lambda:dual?laser.eehg:laser.hghg,
  streak:i===11?ease(f,.26,.55)*(1-ease(f,.74,.9)):0,
  phase:tau*(f*3),drift:i===16?fraction(x,244.55,257.42):0,
  photon:i>=15?(f<.4&&i===15?null:heading):i===12?photonAt(x):null};
}
