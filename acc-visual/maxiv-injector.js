import {R1,R3,linac,gun,bc1,rf,energyAt,ringFor,transferOptics} from './maxiv-orbit.js';
import {add,mul,clamp,ease,lerp,unit,mix,TAU} from './maxiv-time.js';
const {sin,cos}=Math;
const bucket=1e3/99.931;
export const train={charge:300,rate:2,bucket,period:bucket/30,spacing:.299792458*bucket,count:10,perBucket:3};
// Approximate Olsson et al. Fig. 2 via a fixed steering offset and the
// measured harmonic orders. mm at the jaws, argument in S-band periods.
export function chop(j){
 const p=j*TAU/30;
 return 5.1-3.3*cos(p)-cos(3*p)-1.3*cos(7*p);
}
export const select=j=>Math.abs(chop(j))<1&&Math.round(j/30)>=0&&Math.round(j/30)<train.count;
export const trainAt=s=>Array.from({length:train.count},(_,j)=>s-train.spacing*j).filter(v=>v>=0);
export const filterAt=(s,delta)=>.14*delta*ease(s,gun.filter,gun.slit)*(1-ease(s,gun.slit,gun.join));
// Sketch closed dispersion in each achromat. The transverse gradient and
// sextupole settings are not available from the magnet inventory.
export function achromat(s){
 const turn=(s-bc1.a)/(bc1.span+bc1.middle),k=Math.floor(turn),v=(s-bc1.a-k*(bc1.span+bc1.middle))/bc1.span;
 return k>=0&&k<2&&v>=0&&v<=1?(k?-1:1)*.26*sin(Math.PI*v)**2:0;
}
export function local(path,s,y=0,z=0){
 const d=path.dir(s);
 return add(path.at(s),[-d[1]*y-d[2]*z,Math.hypot(d[0],d[2])*y,Math.hypot(d[0],d[1])*z*(d[0]<0?-1:1)]);
}
const side=[-.28,.39,1],down=[-.12,1,.29],high=[-.26,.81,1],low=[-.17,.1,1],quarter=[-.65,.59,.95],end=[-.24,1,.55];
const gunView=[-.45,.62,-.89],gunUp=[-.17,1,-.42];
const both=[
 ['heat',0,.129,gunView],['capture',gun.exit,.196,gunView],['solenoid',.357,.41,gunView],
 ['harmonics',.731,.48,gunView],['gate',1.004,.349,gunView],['aperture',gun.aperture+.05,.218,gunView],
 ['analyze',gun.slit,.59,gunUp,.399],['join',gun.join,.996,down,.31],
 ['match',rf[0].a,.921,quarter,.87],['sled',rf[0].a+.042,1.91,high,.46],
 ['wave',rf[0].a+.52,.362,side],['tube',rf[0].b,2.04,side,1.56],['pair',rf[2].b,3.41,high,3.28],
 ['ms1',bc1.a,3.07,down,1.87],['dispersion',bc1.a+bc1.span/2,1.14,down,2.42],
 ['achromat',bc1.a+bc1.span,2.6,down,.93],['translate',bc1.b,4.13,down,3.96],
 ['train',rf[3].a,10.7,high,4.18],['i05',rf[10].b,11.68,side,10.68],
 ['i09',rf[18].b,5.77,high,13.6],['triplet',R1.branch,1.24,down,2.2]
];
const onward=[
 ['bypass',R1.takeoff+.264,.53,down,1.37],['straight',R1.takeoff+1.64,1.77,high,.27],
 ['under',rf[21].b,6.34,side,7.5],['i16',rf[32].b,13.42,side,17.56],
 ['i19',rf[38].b,4.09,high,8.73],['match3',R3.branch,1.24,down,2.17]
];
function sequence(R){
 const T=R.transfer,[A,B,C,D]=T.bends,Q=T.quads;
 const ids=(R===R1?both:both.concat(onward)).map(([name,...args])=>['mx-'+name,...args]);
 const hand=[
  ['steer',-2.48,.79,down],['parallel',-.39,.575,down,.92],
  ['channel',.108,.215,down,.16],['rise',A.b,.92,side,.4],
  ['tilt',B.b,2.43,low,.61],['focus',Q[1].s,1.34,side,1.93],
  ['mirror',Q[3].s,3.07,side,.98],['close',C.a,2.27,low,1.93],
  ['return',C.b,1.75,side,.63],['blade',D.a+.44,.395,quarter,.48],
  ['beside',T.C,.145,end,.17]
 ];
 return ids.concat(hand.map(([key,s,...args])=>['tr'+R.n+'-'+key,R.takeoff+s,...args]));
}
const byRing={R1:sequence(R1),R3:sequence(R3)};
export const injectorStages=r=>byRing[ringFor(r).id].map(a=>a[0]);
export const injectorEntry={focus:linac.at(0),direction:unit(gunView),distance:.32};
export const injectorEnd=r=>({focus:ringFor(r).exit,direction:unit(end),distance:.145});
export const sledLocation=local(linac,rf[0].a+.32,.48,-.194);
export function injectorState(id,f,r){
 const R=ringFor(r),list=byRing[R.id],i=list.findIndex(v=>v[0]===id);
 if(i<0)return null;
 f=clamp(f);
 const key=id.slice(id.indexOf('-')+1),a=i?list[i-1]:['',0,injectorEntry.distance,gunView],b=list[i];
 const t=ease(f),s=lerp(a[1],b[1],t),point=R.path.at(s),tr=s-R.takeoff;
 const direction=unit(mix(unit(a[3]),unit(b[3]),t));
 const distance=lerp(a[2],b[2],t)+(b[4]||0)*4*t*(1-t);
 const fill=key==='sled'?ease(f,0,.64):s>rf[0].a?1:0,reverse=key==='sled'?ease(f,.64,1):s>rf[0].a?1:0;
 const focus=key==='sled'?mix(point,sledLocation,.81*sin(Math.PI*f)**2):point;
 const energy=energyAt(Math.min(R.branch,s));
 const beta=Math.sqrt(Math.max(0,1-(.51099895/(.51099895+energy))**2));
 const packets=trainAt(s),path=R.path;
 const off=point[2]-linac.at(Math.min(R.takeoff,s))[2];
 const theta=Math.atan2(path.dir(s)[1],path.dir(s)[0]);
 const delta=achromat(s),optics=transferOptics(R,clamp(tr,0,R.transfer.C));
 const accepted=key==='aperture'?Math.floor(lerp(-15,14,t)+.5):0;
 return {stage:id,key,r:R.id,i,f,t,s,point,focus,direction,distance,energy,beta,packets,off,theta,fill,reverse,delta,optics,tr,accepted,
  elapsed:lerp(-15,15,t)*train.period,gate:lerp(-1,10,t),drift:clamp((s-gun.filter)/(gun.slit-gun.filter)),rf:rf.find(m=>s>=m.a&&s<=m.b),
  emitted:key==='heat'?ease(f,0,.76):1};
}
