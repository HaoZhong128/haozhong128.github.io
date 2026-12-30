// Copper linac. Mechanical stations and on-axis energies are from the 8 GeV
// SLAC reference lattice. All beam moments here are explicit reduced examples.
// z = c(t−t0) > 0 at the tail, delta = dE/E. R56 < 0 in this convention.
import {cu,split,station,referenceEnergy,localToWorld,vectorToWorld,worldToLocal} from './lcls-orbit.js';
import {unit,clamp,ease,lerp,TAU,rad,mix,fraction} from './lcls-time.js';
const names='uv cathode gun solenoid l0a matching l0b heater-in heater-laser heater-mix diagnostics dogleg l1 chirp linearizer bc1-in bc1-dispersion bc1-out l2 l2-phase bc2-in bc2-dispersion bc2-out l3 wake coast collimate bsy handoff';
export const cuStages=names.split(' ').map(n=>'cu-'+n);
const gunEnd=.09601,vel=299792458,k=TAU*2856e6/vel;
export const copper={charge:180,uv:253,ir:758,rf:2856,x:11424,gunEnd,peakInterval:1e3/120};
const L1=station('K21_1D').Eout,L1start=station('K21_1B').a;
const L1X=station('L1X'),und=station('LH_UND');
const chicane=(n,from,to,r56,eta)=>{
 const a=station('BX'+n+'1').a,b=station('BX'+n+'4').b,mid=station('CE'+n+'1').s;
 return {a,b,mid,from,to,r56,eta,h:(1-to/from)/r56};
};
export const compressors=[chicane(1,550,95,.0455,.2496386794),chicane(2,95,10,.028,.3855232562)];
const [bc1,bc2]=compressors;
// Positive z is late. Voltages are referenced to the accelerating crest for e−.
export function rfProfile(mm,x=1,S=1){
 const phi=k*mm/1000;
 return 135+S*(L1-135)*Math.cos(-21.5*rad+phi)/Math.cos(-21.5*rad)
   +x*20*Math.cos(-160*rad+4*phi);
}
export function laserSamples(heater,mixing){
 // Each line of five macro-particles carries the same optical phase at
 // entrance. The two final bends map transverse offsets into arrival time.
 const points=[];
 for(let j=0;j<45;j++)for(let n=-2;n<=2;n++){
  const z=(j/44-.5)*3.032,phase=TAU*z/.758;
  const dE=2.7*Math.SQRT2*Math.cos(j*2.31+n*1.937)+28*heater*Math.sin(phase);
  points.push({z:z+mixing*n*.758/5,dE});
 }
 return points;
}
export function refOffset(s,regime){
 return 1e3*worldToLocal(cu,[8.9,30.5,396][regime],cu.at(s))[2];
}
export const laserAt=u=>localToWorld(cu,.49061*(1-u),[0,0,.013*(1-u)]);
export const heaterAt=x=>localToWorld(cu,und.s,[x-und.s,0,0]);
const current=sigma=>copper.charge*1e-6*vel/Math.sqrt(TAU)/sigma;
const fractionIn=(s,c)=>ease(s,c.a,c.b);
// Reverse SLAC X for the site's +z lateral axis. Values at the pole
// centres/faces and diagnostics come directly from the Cu Twiss table.
const dispTables=[
 [[bc1.a,0],[31.48782494,0.0023746436],[31.5896848,0.0095141996],[34.1371439,0.2469914436],[34.23878089,0.2496386794],[34.65188089,0.2496386794],[34.83448689,0.2496386794],[35.17061789,0.2469914436],[35.27247775,0.239032316],[37.81993685,0.0023746433],[37.92157384,0]],
 [[bc2.a,0],[398.98699,0.0025367957],[399.2615994,0.0101497845],[409.4031516,0.3829206144],[409.6776672,0.3855232562],[410.2219522,0.3855232562],[410.4045582,0.3855232562],[411.0447828,0.3829206144],[411.3193923,0.3751100199],[421.4609445,0.0025367958],[421.7354601,0]]
];
function dispersion(s,c){
 if(s<=c.a||s>=c.b)return 0;
 const rows=dispTables[c===bc1?0:1],i=rows.findIndex(r=>s<=r[0]);
 if(i<1)return 0;
 const [a,v]=rows[i-1],[b,w]=rows[i];
 return lerp(v,w,fraction(s,a,b));
}
export function beamAt(s){
 const energy=s<gunEnd?6*ease(s,0,gunEnd):referenceEnergy(s);
 const b1=fractionIn(s,bc1),b2=fractionIn(s,bc2),c=s<45.05?bc1:bc2;
 const sigma=bc1.from-(bc1.from-bc1.to)*b1-(bc2.from-bc2.to)*b2;
 const l1=clamp((Math.min(s,L1X.a)>L1start?referenceEnergy(Math.min(s,L1X.a))-135:0)/(L1-135));
 const lin=fraction(s,L1X.a,L1X.b),l2=clamp((energy-220)/4780)*(s>bc1.b?1:0);
 const heater=fraction(s,und.a,und.b),mixing=ease(s,station('BXH3').a,station('BXH4').b);
 // First-order compression, using fitted correlated slopes; not a particle
 // tracking match to the chosen RF phases. Wake is a separate linear example.
 const dE1=bc1.h*bc1.from*1e-6*220,dE2=bc2.h*bc2.from*1e-6*5000;
 const wake=clamp((s-423.73466)/(1027.33966-423.73466));
 const dE=lerp(dE1*(.61*l1+.39*lin),dE2,l2)*(1-.8*wake);
 const eta=dispersion(s,c),path=c===bc1?-bc1.r56*b1*dE1/220:-bc2.r56*b2*dE2/5000;
 return {s,energy,sigma,peak:current(sigma),heater,mixing,eta,path,b1,b2,l1,l2,lin,wake,dE,
  heatRms:Math.hypot(2.7,28*heater/Math.SQRT2),compression:bc1.from/sigma,
  chirp:dE/Math.max(energy,1)/(sigma*1e-6),delta:dE/Math.max(energy,1)};
}
export function headTail(s,u){
 const delta=s.delta*u;
 return {z:s.sigma*u,dE:s.dE*u,delta,lateral:s.eta*delta,path:s.path*u};
}
// Bmad beta functions and total energy, L0A exit through L0B. Project
// using the 1 µm normalised emittance in the matching file. The upstream
// gun profile is illustrative: the initial Twiss rows use a dummy drift.
const l0=[
 [4.554244,1.41638494,7.3055974,64],
 [4.614538605,1.75480278,7.252146171,64],
 [4.727323605,2.497460198,7.155370966,64],
 [4.800933605,3.059213011,7.094465254,64],
 [4.854933605,3.632426854,6.799092944,64],
 [4.908933605,4.545891576,6.041039334,64],
 [5.003417605,6.725287359,4.482222315,64],
 [5.129309605,10.29522026,2.771354486,64],
 [5.183309605,11.60675309,2.261421084,64],
 [5.237309605,12.034728,1.97176182,64],
 [5.303197605,11.97543633,1.740087786,64],
 [5.361843605,11.92301023,1.549946171,64.77177],
 [5.698971705,11.58858553,0.7477496986,72.63431],
 [6.850819605,10.21261175,1.814227345,99.50071],
 [8.002382605,8.80504585,8.682495833,126.35859],
 [8.337522605,8.425746671,11.72988764,134.17569],
 [8.398441605,8.358929602,12.33320305,135],
 [8.423435605,8.331822481,12.58524988,135]
];
function sizes([s,bx,by,E]){
 const emit=.51099906/Math.sqrt(E*E-.51099906**2);
 return [Math.sqrt(emit*bx),Math.sqrt(emit*by)];
}
export function sigmaXY(s){
 if(s<l0[0][0]){
  const drift=ease(s,.04,.23),focus=ease(s,.20,1.22),reb=ease(s,1.22,l0[0][0]);
  return sizes(l0[0]).map(v=>lerp(.30+.57*drift-.65*focus,v,reb));
 }
 const i=l0.findIndex(r=>s<r[0]);if(i<1)return sizes(l0.at(-1));
 const a=l0[i-1],b=l0[i];return mix(sizes(a),sizes(b),fraction(s,a[0],b[0]));
}
const off=unit([-.25,.58,1]),face=unit([.18,.25,1]),high=unit([-.08,1,.28]),oblique=unit([-.35,.87,1]);
const exit=unit([-.32,.74,1]);
// Station, camera distance, direction in local coordinates and mid-stage
// pullback. The moving camera always follows the same physical bunch.
const frames=[
 [0,.92,off],[0,.212,face],[.008,.145,face],[gunEnd,.259,off],[1.459,1.62,oblique,.20],
 [4.554244,1.57,off,1.1],[5.3031976,.89,oblique],[8.84156,1.98,oblique,1.6],
 [und.a,.81,high,.35],[und.b,.71,off,.23],[10.69058,1.43,high,.28],
 [16.88,3.8,oblique,2.28],[20.3332179,4.75,high,1.0],[26.4214179,4.43,off,2.25],[29.4655179,1.14,face,1.17],
 [L1X.b,1.15,off,.27],[32.81,4.2,high,1.16],[35.06,2.04,high,1.85],
 [45.05357,8.5,oblique,3.85],[323.65,10.4,off,19],[396.03,7.55,oblique,16],
 [405.5,12.5,high,3],[410.73,4.62,high,2.81],[423.73466,11.8,high,7],
 [509.83,5.48,off,10],[623.9218601,8.2,face,16],[827.57,9.8,oblique,16],
 [993.1,7.1,oblique,30],[1035.36,7.0,off,12],[split,6.4,exit,2.1]
];
const frame=(v,i)=>({focus:i?cu.at(v[0]):laserAt(0),distance:v[1],direction:unit(vectorToWorld(cu,v[0],v[2]))});
export const cuEntry=frame(frames[0],0),cuEnd=frame(frames.at(-1),frames.length-1);
export function cuState(stage,f){
 const i=cuStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);
 const u=i===3?ease(f)**2.2:ease(f),A=frames[i],B=frames[i+1],s=lerp(A[0],B[0],u),beam=beamAt(s);
 const point=i?cu.at(s):laserAt(u),focus=point;
 const direction=unit(vectorToWorld(cu,s,unit(mix(A[2],B[2],u))));
 const distance=lerp(A[1],B[1],u)+(B[3]||0)*4*u*(1-u);
 const power=i===0?0:i===1?ease(f,0,.78):1;
 const [sx,sy]=sigmaXY(s);
 return {stage,i,f,u,...beam,point,focus,distance,direction,power,sx,sy};
}
