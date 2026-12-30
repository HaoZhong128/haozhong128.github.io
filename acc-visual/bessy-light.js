import {clamp,smooth,fraction,add,sub,mul,mix,unit,lerp} from './bessy-time.js';
const pi=Math.PI,rad=pi/180,tau=2*pi,sin=Math.sin,cos=Math.cos;
const period=.049,N=64,gamma=1700/.51099895,hc=1239.841984,E=707,lambda=hc/E;
const limit=2*gamma*gamma*hc*1e-9/period,kx=1.32,ky=Math.sqrt(2*(3*limit/E-1)-kx*kx);
export const UE={N,period,gamma,limit,E,kx,ky,length:period*N};
export const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
export const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export const phaseSetting=h=>({shift:period*h/4,kx:kx*Math.SQRT2*cos(h*pi/4),ky:ky*Math.SQRT2*sin(h*pi/4)});
export function orbit(z,h=1,real=false){
 const k=tau/period,a=phaseSetting(h),edge=smooth((UE.length/2-Math.abs(z))/period);
 const L=(real?1:2020)*edge/(gamma*k);
 return [L*a.kx*sin(k*z),-L*a.ky*cos(k*z),z];
}
export const harmonic=(n,h=1)=>{const a=phaseSetting(h);return n*limit/(1+(a.kx**2+a.ky**2)/2);};
// Sum the complex field of n periods, relative to 64 in-phase emitters.
// The first third-harmonic null slips by 2π/64 per period.
export const nullEnergy=E+E/(3*N);
export function fieldSum(e,n){
 if(n<=0)return {amplitude:0,phase:0};
 const d=pi*(e/harmonic(1)-3),a=Math.abs(sin(d))<1e-11?n:sin(n*d)/sin(d);
 return {amplitude:Math.abs(a)/N,phase:Math.abs(sin(d))<1e-11?0:(n-1)*d+(a<0?pi:0)};
}
export const peak=(e,n)=>n>0?(fieldSum(e,n).amplitude*N/n)**2:0;
// All optical station labels are longitudinal distances from UE49. The
// M2-to-grating separation is illustrative. The outgoing soft X-ray stays
// horizontal until the final four-degree downward deflection.
const cff=2.25,density=1200,k=lambda*density*1e-6,c=cff**2-1;
const alpha=Math.asin((-k+Math.sqrt(k*k+c*(k*k+c)))/c),beta=Math.asin(k-sin(alpha));
const theta=pi-alpha+beta,grazing=pi/2+beta,up=[0,1,0];
export const pgm={alpha,beta,cff,density,wavelength:lambda,theta};
export const deviation=e=>beta-Math.asin(hc/e*density*1e-6-sin(alpha));
export const Z={m1:11.475,m2:18.84,g:19.175,m3:20.675,slit:26.685,m4:33.785,focus:34.285};
const dir=(az,el=0)=>[sin(az)*cos(el),sin(el),cos(az)*cos(el)];
const az1=4.008*rad,az2=az1+4.015*rad,tilt=-4*rad;
const f0=dir(0),f1=dir(az1),f2=dir(az2),r1=dir(az1+pi/2),r2=dir(az2+pi/2);
const incline=dir(az1,theta),out=dir(az2,tilt);
// The propagation distance of the last half metre is along the ray.
const routes=[[0,f0],[Z.m1,f1],[Z.m2,incline],[Z.g,f1],[Z.m3,f2],[Z.m4,out]];
export function axis(z){
 let p=[0,0,0];
 for(const [i,[u,d]] of routes.entries()){
  const v=routes[i+1]?.[0]??Infinity;
  p=add(p,mul(d,Math.min(z,v)-u));
  if(z<=v)break;
 }
 return p;
}
export const sample=axis(Z.focus);
export const exitFrame=[r2,dir(az2,tilt+16*rad+pi/2),dir(az2,tilt+16*rad)];
export const localSample=v=>add(add(mul(exitFrame[0],v[0]),mul(exitFrame[1],v[1])),mul(exitFrame[2],v[2]));
export const stations=[
 ['M1',Z.m1,f0,f1],['M2',Z.m2,f1,incline],['G',Z.g,incline,f1],
 ['M3',Z.m3,f1,f2],['M4',Z.m4,f2,out]
].map(([id,z,incoming,out])=>({
 id,z,centre:axis(z),incoming,out,
 along:id==='G'?dir(az1,grazing):unit(add(incoming,out)),
 normal:id==='G'?dir(az1,grazing+pi/2):unit(sub(incoming,out))
}));
const [m1,m2,G,m3,m4]=stations;
const point=(p,d,o)=>add(p,mul(d,dot(o.normal,sub(o.centre,p))/dot(o.normal,d)));
const offset=(p,d,z)=>add(p,mul(d,z));
const station=(p,o)=>o.z+dot(sub(p,o.centre),o.along);
const slit0=axis(Z.slit);
// Rays between the optical surfaces are straight. At M3 the angular
// dispersion is imaged at the slit. The source has a finite line width.
export function trace(energy,j,i=0){
 const p1=offset(offset(m1.centre,m1.along,i*.018),up,j*.00036);
 const p2=point(p1,f1,m2),p3=point(p2,incline,G);
 const delta=deviation(energy),d=dir(az1,delta),p4=point(p3,d,m3);
 const y=(Z.slit-Z.m3)*Math.tan(delta)+j*.0000025;
 const p5=offset(offset(slit0,up,y),r2,i*.00022);
 const accepted=Math.abs(y)<=.000015+1e-12;
 const p6=point(p5,unit(sub(p5,p4)),m4);
 const p7=add(sample,localSample([i*.000002,0,j*.000002]));
 const points=[[0,0,0],p1,p2,p3,p4,p5,p6,p7];
 const s=[0,station(p1,m1),station(p2,m2),station(p3,G),station(p4,m3),Z.slit,station(p6,m4),Z.focus];
 return {energy,j,i,accepted,offset:y,delta,s,points};
}
export const fan=[];
for(const e of [695,701,706.86,706.91,706.96,707,707.04,707.09,707.14,713,719]){
 for(const i of [-1,0,1])for(const j of [-2,-1,0,1,2])fan.push(trace(e,j,i));
}
export const selected=fan.filter(p=>p.accepted);
export const through=(p,gap=30)=>Math.abs(p.offset)<=gap*.5e-6+1e-12;
export function ray(p,z,gap=30){
 if(!through(p,gap)&&z>Z.slit)return null;
 for(let j=1;j<p.s.length;j++)if(z<=p.s[j])return mix(p.points[j-1],p.points[j],fraction(z,p.s[j-1],p.s[j]));
 return p.points.at(-1);
}
const ease=(f,a,b)=>smooth(fraction(f,a,b));
const glide=(a,b,f)=>a*(b/a)**smooth(f);
const side=unit([-1,.25,.12]),high=unit([-.89,2.57,.16]);
const slitView=unit(add(mul(f2,-1),add(mul(r2,-.16),[0,.08,0])));
const surfaceView=localSample(unit([-1,.48,.1]));
export function lightState(stage,f){
 let d=side,z,focus,distance,h=1,n=UE.N,gap=stage==='refocus'?30:120;
 if(stage==='apple'){
  const zoom=ease(f,0,.34);
  h=ease(f,.2,.85);z=-1.69+.122*ease(f,.7,1);
  focus=axis(lerp(0,-1.328,zoom));distance=glide(4.54,.78,zoom);d=mix([-.97,.68,.44],[-1,.76,.12],zoom);
 }else if(stage==='ellipse'){
  const t=ease(f,0,.27);
  z=lerp(-1.568,-1.176,f);focus=axis(lerp(-1.328,z+.053,t));distance=glide(.78,.294,t);d=mix([-1,.76,.12],[-1,.51,-.47],ease(f,.1,.88));
 }else if(stage==='harmonic'){
  z=lerp(-1.176,1.568,f);n=Math.floor((z+1.568)/period+1e-10);
  focus=axis(z+.105);distance=lerp(.52,1.05,ease(f,0,.42));d=mix([-1,.51,-.47],[-1,.67,.1],ease(f,0,.47));
 }else if(stage==='tangent'){
  z=lerp(1.568,10.96,smooth(f));focus=axis(z);d=mix(side,high,ease(f,0,.48));
  distance=1.05+.79*smooth(f)+10.1*sin(pi*f)**2;
 }else if(stage==='select'){
  z=f<.47?lerp(10.96,11.94,ease(f,0,.47)):lerp(11.94,18.52,ease(f,.47,1));
  focus=axis(z);d=mix([-.012,1,.002],side,ease(f,.5,1));
  distance=1.84-.966*ease(f,0,.22)+.24*ease(f,.4,.63)+6.14*sin(pi*fraction(f,.43,1))**2;
 }else if(stage==='grating'){
  z=lerp(18.52,19.268,smooth(f));focus=axis(lerp(18.86,19.115,smooth(f)));
  d=mix(side,[-1,.007,.025],ease(f,0,.31));distance=1.114-.36*ease(f,0,.33);
 }else if(stage==='disperse'){
  z=f<.49?lerp(19.268,20.84,ease(f,0,.49)):lerp(20.84,26.681,ease(f,.49,1));
  focus=axis(z);
  distance=.754+1.74*sin(pi*fraction(f,0,.49))**2+4.97*sin(pi*fraction(f,.49,1))**2-.641*ease(f,.81,1);
  const over=[-.004,1,.00049];
  d=mix(mix([-.99,.08,.011],over,ease(f,0,.28)),slitView,ease(f,.5,.87));
 }else if(stage==='slit'){
  z=lerp(26.681,Z.slit,ease(f,0,.18));focus=axis(Z.slit);d=slitView;
  distance=glide(.113,.00094,fraction(f,.08,.54));gap=120-90*ease(f,.5,.88);
 }else if(stage==='refocus'){
  const travel=ease(f,.32,.71),end=ease(f,.71,1);
  z=lerp(Z.slit,Z.m4-.19,travel)+.69*end;focus=axis(z);
  distance=glide(.00094,.824,fraction(f,0,.35))+7.57*sin(pi*travel)**2-.234*end;
  d=mix(mix(slitView,[-1,.001,.068],ease(f,.27,.49)),surfaceView,ease(f,.87,1));
 }else throw new RangeError(stage);
 const pass=gap===30?selected.length:fan.reduce((a,p)=>a+through(p,gap),0);
 return {stage,f,z,focus,distance,direction:unit(d),h,n,gap,pass,resonant:fieldSum(E,n),comparison:fieldSum(nullEnergy,n),position:orbit(z,h),setting:phaseSetting(h)};
}
