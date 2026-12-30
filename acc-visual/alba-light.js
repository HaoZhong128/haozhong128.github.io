import {add,unit,smooth,clamp,lerp,fraction} from './alba-time.js';
const twoPi=2*Math.PI;
export const thetaB=Math.asin(12.39841984/(60*3.135)),braggEnergy=theta=>12.39841984/(2*3.135*Math.sin(theta));
export const SCW={period:.03016,length:.03016*58.5,K:6.08,gamma:3000/.51099895,B:2.15,dcm2:24.8+.020/Math.tan(2*thetaB)};
const limit=SCW.length/2,phase=z=>twoPi*z/SCW.period;
export function horizontalAngle(z){
 // Differentiate the same tapered excursion that is displayed in orbit().
 if(Math.abs(z)>=limit)return 0;
 const t=clamp((limit-Math.abs(z))/(SCW.period*.5));
 return SCW.K/SCW.gamma*(Math.sin(phase(z))*smooth(t)+Math.sign(z)*Math.cos(phase(z))*6*t*(1-t)/Math.PI);
}
// The axis oscillation is enlarged independently of the tiny physical K/gamma
// tangent angles. A half period at each end tapers onto the straight.
export function orbit(z){
 return [-.0115*Math.cos(phase(z))*smooth((limit-Math.abs(z))/(SCW.period*.5)),0,z];
}
// Offsets are measured in metres. Only the displayed centerline exaggerates
// the bends. The DCM retains its parallel fixed exit in either representation.
export function axis(z,display=true){
 const dy=(display?.025:.004)*Math.max(0,z-21)+(display?.104:.02)*fraction(z,24.8,SCW.dcm2);
 return [(display?.097:.014)*Math.max(0,z-30.3),dy+(display?.082:.014)*Math.max(0,z-29.9),z];
}
export const sample=axis(31),exitDirection=unit([.097,.107,1]);
export const gates=[
 {id:'fixed',z:10.6,w:14.4,h:3.9},{id:'slits',z:14,w:14.4,h:4.15},
 {id:'white',z:22.9,w:16.5,h:4.24},{id:'Si111',z:24.8,resolution:2e-4},
 {id:'mono',z:25.6,w:12,h:3.6},{id:'kb',z:29,w:1.9,h:1.9}
];
// A sparse quadrature of the angular and energy distribution. The small
// acceptance near the axis is oversampled. Counts cannot be read as flux.
// The 2 mrad white mirror collimates vertically. Horizontal rays continue
// to diverge all the way to the second KB optic at 30.3 m.
function sampleRay(id,h,v,energy){
 const pass=g=>g.resolution?Math.abs(energy-30)/30<=g.resolution/2:Math.abs(h)*g.z<=g.w/2&&Math.abs(v)*Math.min(21,g.z)<=g.h/2;
 const stop=gates.find(g=>!pass(g))?.z??Infinity;
 return {id,h,v,energy,stop};
}
const pencil=[];
for(const h of [-1,-.79,-.64,-.56,-.44,-.34,-.24,-.12,-.04,-.02,0,.02,.04,.12,.24,.34,.44,.56,.64,.79,1]){
 for(const v of [-.25,-.17,-.135,-.08,-.04,-.02,0,.02,.04,.08,.135,.17,.25]){
  const i=pencil.length,e=Math.abs(h)<=.04&&Math.abs(v)<=.04?30:[24,30,36,30,24,36,30][i%7];
  pencil.push(sampleRay(i,h,v,e));
 }
}
export const rays=Object.freeze(pencil);
export const accepted=z=>rays.filter(r=>r.stop>z);
export function xyMM(r,z){
 const drift=Math.min(21,Math.max(z,0)),horizontal=Math.min(30.3,Math.max(z,0)),vx=fraction(z,29.9,31),hx=fraction(z,30.3,31);
 return [lerp(r.h*horizontal,.0062*Math.sin(7.23*r.id),hx),lerp(r.v*drift,.0062*Math.cos(2.94*r.id),vx)];
}
export function rayPoint(r,z){
 const [x,y]=xyMM(r,z);
 const m=.033+.065*smooth((z-26)/3)-.076*smooth((z-30.3)/.38);
 return add(axis(z),[m*x,m*y,0]);
}
export function spot(z){
 const a=accepted(z).map(r=>xyMM(r,z)),rms=j=>Math.sqrt(a.reduce((s,p)=>s+p[j]**2,0)/a.length);
 return {x:rms(0),y:rms(1)};
}
const stops={wiggler:[-1.08,1.08],fan:[1.08,5.3],aperture:[5.3,18.9],mirror:[18.9,23.72],monochromator:[23.72,26.24],focus:[26.24,31]};
export function opticsState(stage,progress){
 const f=clamp(progress),[a,b]=stops[stage];let z=lerp(a,b,f),distance;
 if(stage==='wiggler'){
  const detail=smooth((f-.07)/.23)*(1-smooth((f-.71)/.28));distance=2.69-2.418*detail;
  z=f<.3?lerp(a,-.135,f/.3):f<.71?lerp(-.135,.135,(f-.3)/.41):lerp(.135,b,(f-.71)/.29);
 }else if(stage==='fan')distance=3.12+3.46*f;
 else if(stage==='aperture')distance=5.8-3.34*Math.max(Math.exp(-((f-.39)**2)/.012),Math.exp(-((f-.64)**2)/.016));
 else if(stage==='mirror')distance=3.11;
 else if(stage==='monochromator'){
  z=f<.27?lerp(a,24.68,f/.27):f<.75?lerp(24.68,25.06,(f-.27)/.48):lerp(25.06,b,(f-.75)/.25);
  distance=2.83-1.84*smooth(f/.32)*(1-smooth((f-.67)/.33));
 }else{
  z=f<.36?lerp(a,29.45,f/.36):lerp(29.45,b,(f-.36)/.64);
  distance=3.27-1.79*smooth(f/.5)-1.21*smooth((f-.69)/.31);
 }
 const focus=stage==='fan'?[0,0,z*.58]:axis(z);
 return {f,stage,z,focus,distance,live:accepted(z),width:spot(z),angle:horizontalAngle(z),electron:orbit(z)};
}
