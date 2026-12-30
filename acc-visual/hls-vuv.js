// HLS-II BL03U, Zhou et al. (2016), §§2.1–2.4. Optical lengths in metres.
// Chief-ray fold is in the vertical plane. Station spacings are a fitted
// layout, preserving R sin(g)/2 = 8 m at M1 and 5 m at M2.
import {unit,mul,add,mix,sub,lerp,clamp,ease,rad,pose} from './hls-time.js';
const M1=8,G=9.5,M2=11,slit=16,C=16.48,fold=14*rad,step=.102;
const cells=Array.from({length:10},(_,i)=>slit+(i-7)*step),gas=cells[5],display=18;
const direction=a=>[Math.cos(a),Math.sin(a),0];
const route=[0,M1,G,M2,slit,C],dirs=[0,fold,-fold,0,0].map(direction),points=[[0,0,0]];
for(let j=0;j<dirs.length;j++)points.push(add(points[j],mul(dirs[j],route[j+1]-route[j])));
const segment=d=>d<M1?0:d<G?1:d<M2?2:d<slit?3:4;
function at(d){
 const j=segment(d);return add(points[j],mul(dirs[j],d-route[j]));
}
export const vuvPath={C,at,dir:d=>dirs[segment(d)],route,points};
export const VUV={M1,G,M2,slit,C,fold,display,step,cells,gas,front:5.3,pitch:5000,energy:10.8};
export const slitWidths=[.17,.20,.22,.25,.30,.50];
// No interpolation through unreported sections 2, 8 or 9.
export const pressures=[[1,5e-7],[3,.46],[4,5.2],[5,570],[6,610],[7,550],[10,.42]];
export const wavelength=E=>1239.841984/E;
// Angles are positive grazing magnitudes. For a fixed 152° included angle,
// cos(out) - cos(in) = mλ / pitch. Grating rotation alone tunes the line.
export const tilt=E=>-Math.asin(wavelength(E)/(2*VUV.pitch*Math.sin(fold)));
export const grazing=E=>[fold-tilt(E),fold+tilt(E)];
export function outputAngle(E,m=1,tune=VUV.energy){
 const a=tilt(tune),v=Math.cos(fold-a)+m*wavelength(E)/VUV.pitch;
 return v>1||v< -1?null:a-Math.acos(v);
}
// Positive y is up. The second mirror reverses the sign of angular error.
export function slitY(E,m=1,tune=VUV.energy){
 const angle=outputAngle(E,m,tune);
 return angle===null?null:-(slit-M2)*1000*Math.tan(angle+fold);
}
// Invert the focal-plane coordinate to quote a geometric passband only.
// This excludes source size, groove errors and the instrumental response.
export function energyAtY(y,tune=VUV.energy){
 const angle=-fold-Math.atan(y/((slit-M2)*1000)),a=tilt(tune);
 return 1239.841984/(VUV.pitch*(Math.cos(angle-a)-Math.cos(fold-a)));
}
export const bandMilliEV=(width,tune)=>1000*Math.abs(energyAtY(width/2,tune)-energyAtY(-width/2,tune));
export const throughSlit=(mm,slot)=>mm!==null&&Math.abs(mm)<=slitWidths[slot]/2;
export const transmission=u=>Math.exp(Math.log(.0003)*clamp(u));
const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
// Intersect a ray with the local quadratic sag of a grazing toroid. Infinite
// radii give the plane grating. The paraxial imaging rule is applied only
// after each intersection, avoiding a secondary bend at the exit slit.
function hit(p,d,c,angle,R=Infinity,rho=Infinity){
 const t=direction(angle),n=[-t[1],t[0],0],off=sub(p,c),rate=dot(d,n);
 let z=-dot(off,n)/rate;
 for(let j=0;j<4;j++){
  const v=add(off,mul(d,z)),u=dot(v,t);
  z-=(dot(v,n)-u*u/(2*R)-v[2]*v[2]/(2*rho))/(rate-u*dot(d,t)/R-v[2]*d[2]/rho);
 }
 return add(p,mul(d,z));
}
// The last argument is a display-only angular magnification. Physical plots
// and analytical checks always use scale=1. Each entry is a real intercept.
export function ray(E,m=1,tune=VUV.energy,dy=0,dz=0,scale=1){
 const a=outputAngle(E,m,tune);
 if(a===null)return null;
 const first=hit(points[0],[1,dy,dz],points[1],fold/2,131.288,1.95);
 const grating=hit(first,dirs[1],points[2],tilt(tune));
 const second=hit(grating,direction(-fold+scale*(a+fold)),points[3],-fold/2,82.055,1.219);
 const target=add(points[4],[0,.001*scale*slitY(E,m,tune),0]);
 const end=add(target,mul(sub(target,second),(C-slit)/(target[0]-second[0])));
 return [points[0],first,grating,second,target,end];
}
export function pointOnRay(r,s){
 const j=segment(s);return mix(r[j],r[j+1],clamp((s-route[j])/(route[j+1]-route[j])));
}
export const vuvStages=['vuvFan','vuvM1','vuvGrating','vuvOrder','vuvM2','vuvCells','vuvArgon','vuvSlit','vuvScan','vuvSample'];
const pre=cells[0]-step/2,side=[-.21,.24,1],eye=[-.30,.67,1],low=[-.16,-.39,1],edge=[-.12,.08,1],slitEye=[-.75,.23,1],finish=[-.32,.85,1];
const stop=(s,d,v=side)=>[s,d,v];
const cuts=[stop(VUV.front,.445,eye),stop(M1-.102,.61),stop(G-.083,.48,low),stop(G+.016,.214,low),stop(M2-.132,.70),stop(pre+.033,1.27,eye),stop(gas-.039,.46),stop(gas+.054,.255),stop(slit,.145,slitEye),stop(slit+.022,.21,slitEye),stop(C,1.24,finish)];
const tracks=[
 [[.22,5.59,.86,eye],[.53,6.67,1.864,eye],[.82,7.68,1.56,side]],
 [[.20,M1-.018,.273,eye],[.42,M1+.017,.205,eye],[.64,M1+.29,1.22,side],[.82,G-.35,1.74,edge]],
 [[.22,G-.018,.232,low],[.49,G,.153,low],[.77,G+.008,.164,low]],
 [[.25,G+.045,.284,low],[.53,G+.29,1.19,edge],[.74,G+.98,1.69,side]],
 [[.16,M2-.025,.371,eye],[.31,M2+.042,.414,eye],[.47,M2+.41,2.27,side],[.73,13.55,5.04,side],[.88,pre-.55,2.74,eye]],
 [[.28,cells[1],1.24,eye],[.55,cells[3],1.48,eye],[.79,cells[4],.68,side]],
 [[.21,gas-.027,.259,side],[.5,gas,.20,edge],[.77,gas+.026,.21,side]],
 [[.16,slit-.088,.387,side],[.33,slit,.232,slitEye],[.74,slit,.147,slitEye]],
 [[.34,slit,.151,slitEye],[.72,slit,.183,slitEye]],
 [[.25,slit+.09,.356,side],[.57,cells[9],.51,eye],[.79,C-.101,.79,finish]]
];
const asPose=([s,d,v])=>({focus:at(s),distance:d,direction:unit(v)});
export const vuvEntry=asPose(cuts[0]),vuvEnd=asPose(cuts.at(-1));
export function vuvState(stage,f){
 const i=vuvStages.indexOf(stage);f=clamp(f);
 const keys=[[0,...cuts[i]],...tracks[i],[1,...cuts[i+1]]];
 const view=pose(f,keys.map(([t,d,R,v])=>[t,at(d),R,v]));
 let j=1;while(j<keys.length-1&&keys[j][0]<f)j++;
 const a=keys[j-1],b=keys[j],s=lerp(a[1],b[1],ease(f,a[0],b[0]));
 const scan=i===8?ease(f,0,.5)-ease(f,.5,1):0;
 const energy=lerp(10.8,9.4,scan),gasDepth=i<6?0:i>6?1:ease(f,.08,.92);
 const shift=i<7?5:i>7?0:5*(1-ease(f,.32,.88)),slot=Math.round(shift);
 const slider=slot+Math.sign(shift-slot)*.5*ease(Math.abs(shift-slot),.22,.50);
 const section=clamp(1+Math.floor((s-pre)/step),1,10);
 return {stage,f,i,s,...view,energy,angle:tilt(energy),slot,width:slitWidths[slot],section,gasDepth,slider,
  leak:transmission(gasDepth),point:at(s),overlap:i===3?ease(f,.07,.82):i>3?1:0,
  neighbour:energy+.026*(2*ease(f)-1),shift:slitY(energy+.003,1,energy)};
}
