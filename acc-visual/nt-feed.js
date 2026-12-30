import {gun,quads,chicane,feedLine,feedTR,rf,path,bends,length,beamEnergy,dispersion,achromats,localZ,unitGain} from './nt-feed-orbit.js';
import {clamp,lerp,mix,unit,add,mul,ease,TAU,rad} from './nt-time.js';
export {gun,quads,chicane,feedLine,feedTR,rf,path,beamEnergy,bends,length,dispersion,achromats} from './nt-feed-orbit.js';
const {cos,sin,exp,sqrt,PI}=Math;
export const beta=E=>sqrt(Math.max(0,1-(.51099895/(.51099895+E))**2));
export const shbVoltage=t=>.110*sin(TAU*.000476*t);
const C=.000299792458;
function flightTime(t,s){
 return t+(s-gun.shb)/C*(1/beta(.5+shbVoltage(t))-1/beta(.5));
}
// t is arrival relative to the central ray, in ps. SHB kick and drift use
// relativistic time of flight. The first S cells are an interpolation.
export function arrival(t,s){
 if(s<=gun.shb)return t;
 if(s<=gun.sband)return flightTime(t,s);
 return lerp(flightTime(t,gun.sband),t/30,ease(s,gun.sband,gun.capture));
}
export const duration=s=>arrival(150,s)-arrival(-150,s);
export const particleEnergy=(t,s)=>beamEnergy(s)+shbVoltage(t)*ease(s,gun.shb-.069,gun.shb)*(1-ease(s,gun.sband,gun.capture));
export const driftOffset=(s,t)=>-arrival(t,s)*C*beta(beamEnergy(s));
export const gapVoltage=t=>.450*cos(TAU*.000238*t);
export const gate=t=>ease(t,-177,-126)*(1-ease(t,126,177));
export const qScan={a:quads[0],L:.98,at:quads[0]+.98,beta:2.4,alpha:.54,epsilon:.145};
export function variance(k,L=qScan.L){
 const {epsilon:e,beta:b,alpha:a}=qScan,h=1-L*k;
 return e*(h*h*b-2*h*L*a+L*L*(1+a*a)/b);
}
export const points=Array.from({length:11},(_,j)=>{const k=-.7+j*.28;return {k,width:Math.sqrt(variance(k))};});
// Reconstruct Twiss from the width-squared curvature, slope and intercept.
export function fitScan(readout=points){
 const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];
 for(const {k,width}of readout){
  const u=[k*k,k,1];
  for(let i=0;i<3;i++){for(let j=0;j<3;j++)A[i][j]+=u[i]*u[j];A[i][3]+=u[i]*width**2;}
 }
 for(let j=0;j<3;j++){
  const p=A[j][j];for(let k=j;k<4;k++)A[j][k]/=p;
  for(let i=0;i<3;i++)if(i!==j){const f=A[i][j];for(let k=j;k<4;k++)A[i][k]-=f*A[j][k];}
 }
 const [a,b,c]=A.map(q=>q[3]),L=qScan.L,xx=a/L**2,xxp=-(b+2*L*xx)/(2*L**2),pp=(c-xx-2*L*xxp)/L**2;
 const epsilon=Math.sqrt(xx*pp-xxp*xxp);
 return {a,b,c,epsilon,beta:xx/epsilon,alpha:-xxp/epsilon};
}
export const fit=fitScan();
// Approximate envelopes read from Fig. 3 of Kan et al., PASJ 2025.
// Interpolate the beta-function illustration independent of RF calibration.
const envelopes=[[5,10,7],[6.6,4,9],[8.4,8,5],[10.1,6,7],[11.7,1.7,11],
 [15,12,4.5],[16.6,24,8],[21.7,46,4],[26.6,29,19],[28,42,26],[30.5,58,19],
 [34,37,14],[39.4,15,28],[42.4,8,44],[43.9,5.2,64],[48,10,51],
 [54,31,24],[57.6,46,14],[63,32,18],[68,23,23],[73,17,37],[75.5,15,43],
 [80,23,30],[86,46,18],[89,59,14],[93.4,77,11],[99,58,18],[105,42,31],[111.4,28,63],[112.4,33,46]];
export function twiss(s){
 let j=1;while(j<envelopes.length-1&&envelopes[j][0]<s)j++;
 const a=envelopes[j-1],b=envelopes[j],w=clamp((s-a[0])/(b[0]-a[0]));
 return [lerp(a[1],b[1],w),lerp(a[2],b[2],w)];
}
export function opticsWidth(s){
 const e=Math.max(40,beamEnergy(s)),eps=15*.51099895/Math.sqrt(e*(e+1.0219979));
 return twiss(s).map(b=>sqrt(eps*b));
}
export function sled(t){
 const fill=clamp(t/2.20),turn=clamp((t-2.20)/.30),a=(1-exp(-fill*3))/(1-exp(-3));
 // Illustrate resonant storage and extraction of RF energy with a
 // continuous phase flip. Peak power and timing are representative scales.
 const strength=(Math.sqrt(180)-Math.sqrt(50))*a*exp(-turn*1.22);
 const power=50+strength*strength-2*Math.sqrt(50)*strength*cos(PI*ease(t,2.174,2.2));
 return {fill,turn,strength,power};
}
export const kly=rf[0].a-.243,rfStorage=rf[0].a+.347,feedL=rf[0].a-.067;
export const mainWave=d=>sin(TAU*d/.0524847+PI/2);
const higher=[-.25,.75,1],side=[-.10,.15,1],low=[-.27,.18,1],oblique=[-.47,.46,.93],
 head=[-.85,.43,.73],face=[-.99,.073,.042],down=[-.11,1,.22],left=[-.41,.67,-.94],end=[-.24,1,.55];
// Every shot uses the same world coordinates, including diagnostic detours.
const item=(key,s,r,dir,d=0,focus=path.at(s))=>({key,s,distance:r,direction:unit(path.axis(s,dir)),focus,d});
const transfer=(k,x,r,dir,d=0)=>item(k,length+x,r,dir,d);
const collect=rf[0].a-.2,screen=qScan.at;
const frames=[
 item('',0,.18,oblique),
 item('cathode',0,.046,head),item('grid',gun.grid,.027,oblique),item('anode',gun.anode,.112,side,.15),
 item('cavity',gun.gunRF,.54,higher,.57),item('half',gun.exit,.47,side),
 item('lens',1.037,.43,oblique,.94),item('shb',gun.shb,.26,side,.47),
 item('chirp',gun.shb+.14,.28,low),item('drift',2.22,.47,low,1.24),
 item('collimate',gun.collimator,.19,head,.64),item('capture',gun.sband,.22,side,.62),
 item('bunch',gun.capture,.136,low,.32),item('sband',gun.final,.41,low,1.88),
 item('quad',qScan.a,.39,higher,.64),item('screen',screen,.072,face,1.34),
 item('scan',screen,.073,face),item('fit',screen,.071,face),item('out',6.427,.465,low,.69),
 item('chicane',chicane[0].s+.145,.51,down,.82),item('split',8.39,.564,down,1.55),
 item('rejoin',10.19,1.72,down,3.38),item('match',collect,1.29,higher,2.5),
 item('klystron',collect,.769,higher,1.48,feedLine.local(kly,-.355,.369)),
 item('store',collect,.724,[-.12,1,.23],1.06,feedLine.local(rfStorage,-.343,.459)),
 item('flip',collect,.694,[.15,1,-.18],0,feedLine.local(rfStorage,-.343,.459)),
 item('divide',collect,2.42,higher,2.97,feedLine.local(rf[0].s,-.16,.236)),
 item('couple',rf[0].a+.054,.279,oblique,2.84),
 item('cells',rf[0].a+.266,.182,low,.346),item('tube',rf[0].b,.608,side,2.15),
 item('pair',rf[1].b,2.66,higher,3.66),item('cb1',rf[5].b,7.8,higher,11.4),
 item('cb2',rf[9].b,8.64,higher,12.5),item('cb3',rf[15].b,8.81,higher,15.1),
 item('focus',quads[20],.97,higher,8.96),item('cb4',rf[23].b,11.6,higher,16.47),
 item('cb5',rf[31].b,12.56,higher,18.06),item('cb6',rf[39].b,6.57,higher,18.93),
 item('stability',length,1.57,higher,6.91),
 transfer('bt',7.87,4.74,higher,8.65),transfer('dipole',10.91,1.72,down,4.9),
 transfer('fan',14.72,2.73,down,4.9),transfer('achromat',achromats[0].b,10.7,down,12.72),
 transfer('wall',32.92,3.48,higher,11.7),transfer('below',40.53,1.81,side,7.55),
 transfer('bt2',achromats[1].b,8.19,down,12.6),transfer('vb1',53.63,.982,low,9.05),
 transfer('incline',58.19,6.71,side,8.13),transfer('vb2',63.23,1.77,side,7.48),
 transfer('bt3',achromats[2].b,7.63,down,10.4),transfer('last',77.38,1.52,down,7.66),
 transfer('dc1',78.09,.6,down,1.71),transfer('dc2',79.11,.48,down,1.4),
 transfer('bpm',79.29,.229,higher,.53),transfer('pulse',79.77,.254,down,.626),
 transfer('blade',80,.145,end,.302)
];
export const feedStages=frames.slice(1).map(({key})=>'feed-'+key);
export const feedEntry={focus:frames[0].focus,direction:frames[0].direction,distance:frames[0].distance};
export const feedEnd={focus:frames.at(-1).focus,direction:frames.at(-1).direction,distance:frames.at(-1).distance};
const index=Object.fromEntries(feedStages.map((key,i)=>[key,i]));
const zoom=(a,b,t)=>a*Math.pow(b/a,t);
export function feedState(id,f){
 const i=index[id];if(i===undefined)return null;
 const a=frames[i],b=frames[i+1],key=b.key,D=b.d;
 f=clamp(f);
 const t=ease(f),rise=D?clamp(Math.log(D/a.distance)*.068,.1,.34):0,fall=D?clamp(Math.log(D/b.distance)*.068,.1,.34):0;
 const q=D?ease(f,rise*.91,1-fall*.91):t,s=lerp(a.s,b.s,q),tr=s-length,point=path.at(s);
 const distance=D?zoom(zoom(a.distance,D,ease(f,0,rise)),b.distance,ease(f,1-fall,1)):zoom(a.distance,b.distance,t);
 const direction=unit(mix(a.direction,b.direction,t));
 const focus=i>=22&&i<=26?mix(a.focus,b.focus,q):point;
 const energy=beamEnergy(s),span=duration(s),emitted=i===0?ease(f,.13,.83):1;
 const y=s<=length?-.6:point[1],off=tr>=77?localZ(point):0;
 const sweep=key==='scan'?10*t:i>=16?10:0,k=lerp(-.7,2.1,sweep*.1);
 const screenIn=i===14?ease(f,0,.17):i===15||i===16?1:i===17?1-ease(f,0,.27):0;
 const elapsed=i<23?0:i===23?2.174*t:i===24?lerp(2.174,2.5,t):2.5;
 return {stage:id,i,f,t,q,key,s,tr,focus,point,distance,direction,path,y,off,span,energy,beta:beta(energy),emitted,
   sweep,k,screenIn,width:Math.sqrt(variance(k)),elapsed,...sled(elapsed),delta:dispersion(tr),twiss:twiss(s),size:opticsWidth(s),
   rf:rf.find(m=>s>=m.a&&s<=m.b),gatePhase:lerp(-210,210,t),transit:Math.min(150,Math.max(-150,lerp(-150,150,t)))};
}
