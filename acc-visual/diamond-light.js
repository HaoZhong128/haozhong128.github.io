import {add,sub,mix,mul,unit,lerp,clamp,smooth,fraction} from './diamond-time.js';
// The quoted 930 eV is the on-axis fundamental in planar mode. In the
// animation transverse excursions are enlarged separately from station lengths.
const pi=Math.PI,rad=pi/180,period=.056,gamma=3000/.51099895,E0=930,hc=1.239841984e-6;
const K=Math.sqrt(2*(2*gamma**2*hc/(period*E0)-1)),A=period*K/(2*pi*gamma),B=K/(.93373*5.6);
export const source={period,gamma,K,A,B,E0};
export const orbit=z=>({x:A*Math.cos(2*pi*z/period),slope:-K/gamma*Math.sin(2*pi*z/period),field:-B*Math.cos(2*pi*z/period)});
// Tangent to the same enlarged HU56 trajectory, in the source frame.
// Image scale is purely geometric and is not used to compute the resonance.
export const horizontalScale=5200;
export function tangentRay(z,d,scale=horizontalScale){
 const {x,slope}=orbit(z),h=scale*slope;
 return [scale*x+h*d,0,z+d];
}
export function interference(E,n){
 const x=pi*(E/E0-1);
 return Math.abs(Math.sin(x))<1e-12?n*n:(Math.sin(n*x)/Math.sin(x))**2;
}
// Grazing angles. cos(alpha)-cos(beta)=lambda*density. cff=3 for VPG2.
const density=999.755,g=hc*1e3*density/E0,ca=(-g+Math.sqrt(64+9*g*g))/8;
const alpha=Math.acos(ca),beta=Math.acos(ca-g),s=43.40;
export const mono={alpha,beta,s,density};
export const shift=E=>1e6*(71-s)*Math.tan(beta-Math.acos(ca-hc*1e3*density/E));
export const slitY=E=>.002*shift(E),transmit=(E,gap)=>Math.abs(shift(E))<=gap/2;
export const energies=[929.976,930,930.024];
// Centre rays are drawn with larger grazing angles. The optical path length
// between each pair of elements stays fixed, including 9 m + 1 m about M4.
const m1=4*1.2*rad,m2=m1-4*1.6*rad,up=3*(alpha+beta);
export const exitYaw=m2+4*2*rad;
export const yaw=(a,[x,y,z])=>[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)];
export const station=[0,26,40.5,43,s,71,80,81];
const dirs=[[0,0],[m1,0],[m2,0],[m2,up],[m2,0],[m2,0],[exitYaw,0]].map(([a,b])=>yaw(a,[0,Math.sin(b),Math.cos(b)]));
export const inclinations={m1,m2,up};
const centres=[[0,0,0]];
for(let i=0;i<dirs.length;i++)centres.push(add(centres[i],mul(dirs[i],station[i+1]-station[i])));
export function flight(d){
 let i=0;while(i<6&&d>station[i+1])i++;
 return add(centres[i],mul(dirs[i],d-station[i]));
}
export const sample=flight(81);
// A grazing footprint slides along its mirror. Translating every hit in
// the transverse plane would draw one side of the fan inside the metal.
// h,v select the incident fan. d measures distance on the chief ray.
const tangent=(a,b=0)=>yaw(a,[0,Math.sin(b),Math.cos(b)]);
const axes=[null,tangent(m1/2),tangent((m1+m2)/2),tangent(m2,up/2),tangent(m2,3*beta),null,tangent((m2+exitYaw)/2)];
const across=yaw(m2,[1,0,0]);
function footprint(i,h,v){
 const c=centres[i];
 if(!i||i===5||i===7)return c;
 // Plane reflection reverses the transverse divergence before the second
 // optical surface. The outgoing side of M2 and VPG2 images the slit.
 const hx=.008*h/40.5,vy=.003*v/s;
 const hit=(d,k,a)=>d*k/(Math.sin(a)-k*Math.cos(a));
 if(i===1||i===2){
  const w=hit(station[i],hx,i===1?m1/2:(m1-m2)/2);
  const pt=add(c,mul(axes[i],w));
  pt[1]=vy*(station[i]+w);return pt;
 }
 if(i===3||i===4){
  const w=hit(station[i],vy,i===3?up/2:3*alpha);
  const q=hit(40.5,hx,(m1-m2)/2),theta=(m1-m2)/2;
  const x=q*Math.sin(theta)*(71-station[i]-w)/(30.5-q*Math.cos(theta));
  return add(add(c,mul(axes[i],w)),mul(across,x));
 }
 const w=hit(9,-.0032*h/9,(exitYaw-m2)/2);
 const p=add(c,mul(axes[6],w));p[1]+=.007*v;return p;
}
export function ray(d,E=930,h=0,v=0){
 let i=0;while(i<6&&d>station[i+1])i++;
 const t=(d-station[i])/(station[i+1]-station[i]);
 const p=mix(footprint(i,h,v),footprint(i+1,h,v),t);
 if(E!==930)p[1]+=slitY(E)*fraction(d,s,71);
 return p;
}
const above=[-.52,1,.02],side=[-1,.062,.45],plan=[-.21,1,.08],opposite=[.295,1,.12],over=[.01,1,.4];
const start=[0,7.6,[-.96,.77,.012]],detail=[-.225,.437,above],phase=[0,.502,above],end=[.78,1.37,above],
 m1pose=[26,1.14,opposite],m2pose=[40.5,1.52,plan],pgm=[43.19,1.48,side],spread=[43.46,.75,side],slit=[71,.486,[-.94,.115,-.51]];
// A keyframe is a fraction of the chapter, a continuous path coordinate,
// camera distance and a local viewing direction. The sample frame follows M4.
const keys={
 hu56:[[0,...start],[.29,...start],[.85,...detail],[1,...detail]],
 resonanceU:[[0,...detail],[1,...phase]],
 coherence:[[0,...phase],[.3,.055,1.34,above],[1,...end]],
 separate:[[0,...end],[.27,4.9,11,above],[.59,10.4,11,plan],[.73,17,10,over],[.83,23,8,opposite],[1,...m1pose]],
 reject:[[0,...m1pose],[.71,...m1pose],[.88,33,15,over],[1,...m2pose]],
 focusH:[[0,...m2pose],[.65,...m2pose],[.85,41.8,3.25,[-.71,1,.06]],[1,...pgm]],
 preMirror:[[0,...pgm],[.84,...pgm],[1,...spread]],
 vpg:[[0,...spread],[.52,...spread],[.77,58,29,side],[1,...slit]],
 slit:[[0,...slit],[1,...slit]],
 image:[[0,...slit],[.23,75.5,10.9,[-.305,1,.395]],[.42,80,.63,opposite],[.7,80.1,.76,opposite],[.84,80.55,1.64,over],[1,81,.17,yaw(exitYaw,[-.92,.48,.31])]]
};
function pose(stage,f){
 const k=keys[stage];let j=1;while(j<k.length-1&&f>k[j][0])j++;
 const [a,p,r,u]=k[j-1],[b,q,t,v]=k[j],w=smooth(fraction(f,a,b));
 const z=lerp(p,q,w);
 return {z,focus:flight(z),direction:unit(mix(u,v,w)),distance:lerp(r,t,w)};
}
export function lightState(stage,f){
 const cam=pose(stage,f),w=(a,b)=>smooth(fraction(f,a,b));
 const n=stage==='coherence'?1+Math.floor(15*w(.04,.87)):16;
 const eZ=stage==='hu56'?lerp(-2.5,-.225,w(.03,.84)):stage==='resonanceU'?cam.z:stage==='coherence'?15*w(.04,.87)*period:Math.min(14,cam.z+.06*(1-w(0,.25)));
 const gap=stage==='slit'?50-40*w(.14,.84):stage==='image'?10:50;
 return {stage,f,...cam,eZ,electron:orbit(eZ),n,gap,pass:energies.map(e=>transmit(e,gap)),intensity:interference(E0,n)};
}
