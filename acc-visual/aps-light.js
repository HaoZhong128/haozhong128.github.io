import {clamp,lerp,smooth,fraction,unit} from './aps-time.js';
const gamma=6000/.51099895,lambda=1.239841984/9,period=.021,TAU=Math.PI*2;
const K=Math.sqrt(2*(lambda*1e-9*2*gamma**2/period-1));
export const U21={gamma,period,K,lambda,centres:[-1.2,1.2],length:109*period};
// 109 full periods per displayed array. End correction suppresses both
// angle and displacement outside an array. Only the display x is enlarged.
export function orbit(z){
 const s=z-(z<0?-1.2:1.2)+U21.length/2;
 if(s<=0||s>=U21.length)return {z,x:0,angle:0};
 const k=TAU/period,phase=k*s,ramp=clamp(Math.min(s,U21.length-s)/period);
 const sign=s<U21.length/2?1:-1,a=smooth(ramp),da=sign*6*ramp*(1-ramp)/period;
 return {z,x:.0048*a*Math.sin(phase),angle:K/gamma*(a*Math.cos(phase)+da/k*Math.sin(phase))};
}
// Scalar sum at the on-axis fundamental, angle in mrad. A single
// electron interferes with its own wave train, never an N_e² bunch law.
export function fieldSum(n,angle){
 const phase=TAU*(gamma*angle*.001)**2/(1+K*K/2);
 if(Math.abs(Math.sin(phase/2))<1e-12)return {phase,intensity:n*n,re:n,im:0};
 const scale=Math.sin(n*phase/2)/Math.sin(phase/2);
 return {phase,intensity:scale*scale,re:scale*Math.cos((n-1)*phase/2),im:scale*Math.sin((n-1)*phase/2)};
}
export const mirrorShift=2600*Math.tan(.006);
const theta=Math.asin(lambda/(2*.31356)),shift=.01*15;
export const crystal={degrees:theta*180/Math.PI,shift,end:33.7+shift/Math.tan(theta*2)};
export const axis=z=>[.015*mirrorShift*fraction(z,28,30.6)+shift*fraction(z,33.7,crystal.end),0,z];
export const sample=axis(67.5);
// Beam width is an illustrative full width in micrometres. Both stacks
// change the convergence, and the model uses one scale for the whole path.
export function beamWidth(z){
 if(z<52)return 270*Math.max(.01,z/52);
 if(z<62.3)return lerp(270,122,(z-52)/10.3);
 return lerp(122,6,fraction(z,62.3,67.5));
}
export const gates=[[25.4,1,.67],[26.1,.81,.56],[27.1,.50,.37],[32.9,.45,.32]];
// The mirrors have a much smaller acceptance in the plane of deflection.
// These two expansion factors also set the actual openings drawn at the jaws.
export const xScale=.025,yScale=.238;
export const mirrorAngle=Math.atan(mirrorShift*.015/2.6)/2;
const surfaces=[[28,mirrorAngle],[30.6,mirrorAngle],[33.7,theta],[crystal.end,theta]];
function trace(r){
 const hits=[];
 let slope=r.x*xScale/27.1,at=[0,0,0];
 const xAt=z=>at[0]+(z-at[2])*slope;
 const yAt=z=>z*r.y*yScale/27.1;
 const gate=([z,x,y])=>Math.abs(xAt(z)-axis(z)[0])>x*xScale||Math.abs(yAt(z))>y*yScale;
 let stop=gates.slice(0,3).find(gate)?.[0]??Infinity;
 for(const [i,[z,a]] of surfaces.entries()){
  if(z>stop)break;
  if(i===2&&gate(gates[3])){stop=gates[3][0];break;}
  const dz=(xAt(z)-axis(z)[0])/(Math.tan(a)-slope),p=[xAt(z+dz),yAt(z+dz),z+dz];
  hits.push(p);at=p;
  if(i===2&&r.energy!==9){stop=at[2];break;}
  slope=Math.tan(2*a-Math.atan(slope));
 }
 return {...r,stop,hits,atLens:[xAt(52)-axis(52)[0],yAt(52)]};
}
export const rays=Array.from({length:221},(_,i)=>trace({
 x:(i%17-8)/7,y:(Math.floor(i/17)-6)/8,energy:[8.65,9,9.35][(Math.floor(i/17)+i%17)%3]
}));
export function rayAt(ray,z){
 if(z>ray.stop)return null;
 if(z>=52){
  const k=beamWidth(z)/270;
  return [axis(z)[0]+ray.atLens[0]*k,ray.atLens[1]*k,z];
 }
 let a=[0,0,0];
 for(const b of ray.hits){
  if(z<=b[2])return [lerp(a[0],b[0],(z-a[2])/(b[2]-a[2])),z*ray.y*yScale/27.1,z];
  a=b;
 }
 return [a[0]+(z-a[2])*ray.x*xScale/27.1,z*ray.y*yScale/27.1,z];
}
const range=(f,z1,z2)=>lerp(z1,z2,smooth(f));
export function lightState(stage,f){
 let z,focus,distance,dir=[-1,.62,-.13];
 if(stage==='undulator'){
  const t=smooth(fraction(f,.04,.4));
  z=lerp(-2.56,-2.29,t)+.24*fraction(f,.4,1);focus=axis(lerp(0,z,t));distance=lerp(6.65,.245,t);dir=[-1,.56+2*t,.04];
 }else if(stage==='coherence'){
  z=lerp(-2.05,-1.21,f);focus=axis(z+.14);distance=.63;dir=[-1,2.55,.04];
 }else if(stage==='tangent'){
  const u=fraction(f,0,.32),v=fraction(f,.32,1);
  z=f<.32?range(u,-1.21,2.58):range(v,2.58,24.86);
  focus=axis(lerp(-1.07,2.19,smooth(u))+11.76*smooth(v));
  distance=.63+4.27*smooth(u)+28.1*smooth(v);dir=[-1,3.1,.12];
 }else if(stage==='slits'){
  z=range(f,24.86,27.83);distance=3.68;focus=axis(lerp(25.96,26.82,smooth(f)));
 }else if(stage==='mirrors'){
  z=range(f,27.83,32.88);focus=axis(lerp(28.94,30.5,smooth(f)));distance=5.12;dir=[-1,2.7,.05];
 }else if(stage==='bragg'){
  z=range(f,32.88,34.81);focus=axis(lerp(33.55,34.15,smooth(f)));distance=1.94;dir=[-.72,2.2,.06];
 }else if(stage==='lenses'){
  // Follow the same packet, easing at both lens packs and the final waist.
  z=f<.27?range(f/.27,34.81,52):f<.63?range((f-.27)/.36,52,62.3):range((f-.63)/.37,62.3,67.5);
  const lift=(a,b)=>Math.sin(Math.PI*fraction(f,a,b))**2;
  distance=2.1+11*lift(0,.27)+9*lift(.27,.63)+4*lift(.63,1)-1.56*smooth(fraction(f,.76,1));
  focus=axis(z);dir=[-1,.49,.09];
 }else throw new RangeError(stage);
 const angle=orbit(z).angle,n=Math.floor(40*f+1e-10),live=rays.filter(r=>r.stop>=z);
 const monochromatic=live.length>0&&live.every(r=>r.energy===9);
 return {stage,f,z,focus,distance,direction:unit(dir),live,monochromatic,n,angle,width:beamWidth(z),intensity:fieldSum(n,0).intensity};
}
