import {smallLine} from './indus-small.js';
import {openLine} from './facility-orbits.js';
import {injectorExit,injectorDir,rigidity,extractorAt,boosterGeometry} from './indus-injector.js';
import {C,ring,outside} from './indus-orbit.js';
import {rad,TAU,add,sub,mul,yaw,clamp,fraction,lerp} from './indus-time.js';
// EPAC02 TUPLE050 Fig. 1 is an unfolded transfer diagram. Compose it with
// APAC98's plan (clockwise booster, counter-clockwise Indus-1) by matching
// directions at the septa. Short drifts and the two TL-2 bends are fitted.
const initial=Math.atan2(injectorDir[2],injectorDir[0]);
export const fork=15.25,cl=16.4,b1=[4.86,.74,25*rad],branchLength=1.24;
export const aux=openLine(injectorExit,initial,fork+branchLength,[b1,[fork+branchLength/2,branchLength,-35*rad]]);
const thin=rigidity(550)*2*rad/.5,thick=rigidity(550)*19*rad/.9;
const b2=rigidity(550)*8.5*rad/.65,b3=rigidity(550)*14.5*rad/.65;
const specs=[b1,[32.25,b2,-8.5*rad],[40.75,b2,-8.5*rad],[80.1,b3,-14.5*rad],[88.61,thick,-19*rad],[90-thin/2,thin,-2*rad]];
export const big=openLine(injectorExit,initial,90,specs);
export const thetaFinal=initial+big.turn,orientation=thetaFinal-7*Math.PI/8,smallAngle=initial+aux.turn;
export const smallOrigin=aux.at(aux.C),smallDirection=p=>yaw(smallAngle,p),smallWorld=p=>add(smallOrigin,smallDirection(p));
export const smallUpstream=s=>yaw(-smallAngle,sub(aux.at(aux.C+s),smallOrigin));
export const direction=p=>yaw(orientation,p);
export const aperture=.026,blade=.022,peak=.017,tilt=.0005;
export const translation=sub(big.at(90),direction(add(ring.at(0),mul(outside(0),aperture))));
export const world=p=>add(translation,direction(p));
export const orbit=(s,x=0)=>world(add(ring.at(s),mul(outside(s),x)));
export const arrival=(s,low=false)=>s<0?extractorAt(s):(low?aux:big).at(s);
const tags=['B1','B2a','B2b','B3','IS1','IS2'];
export const devices=specs.map(([s,L,turn],i)=>({s,L,turn,id:tags[i],path:i?'big':'common'}));
devices.push({s:fork+branchLength/2,L:branchLength,turn:-35*rad,path:'small',id:'BM2'});
export const quads=[],correctors=[];
const quad=(s,sign,id,path='big',L=.3)=>quads.push({s,sign,id,L,path});
[1.4,2.5,6.52,7.73,10.4,11.61].forEach((s,i)=>quad(s,i%2?-1:1,'Q'+(i+1),'common',.26));
// The first 1.5 FODO cells are D F D, then an F D F triplet, then
// three complete D F cells without a quadrupole inside the shielding.
[18.55,24.35,28.65].forEach((s,i)=>quad(s,i===1?1:-1,'W'+(i+1)));
[34,36.5,39].forEach((s,i)=>quad(s,i===1?-1:1,'A'+(i+1)));
for(let i=0;i<3;i++){quad(44.15+10.1*i,-1,'D'+(i+1));quad(49.95+10.1*i,1,'F'+(i+1));}
[73.9,76,78.4,82,84,86].forEach((s,i)=>quad(s,i%2?-1:1,'Q'+(7+i)));
for(const [i,q]of smallLine.quads.entries())quad(aux.C+q.s,q.sign,'T2Q'+(7+i),'small',q.L);
const steer=(path,list)=>list.forEach((s,i)=>correctors.push({s,path,id:(i%2?'V':'H')+(i+1),L:.107}));
steer('common',[.55,1.99,3.14,3.81,5.91,7.13,8.47,9.32,11,12.5,13.14,14.7]);
steer('small',[aux.C+.23,aux.C+1.89,aux.C+3.47]);
steer('big',[17.4,19.18,23.6,26.05,30.1,31.55,33.15,35.23,37.7,39.74,41.85,43.27,48.1,50.8,55.3,59.03,62.99,66.61,71.63,75.1,77.17,81,83,85.15]);
export const pickups=[.89,14.05,64.99,87.00],screens=[3.47,8.96,13.62,27.48,42.59,52.1,62.2,79.06];
export const wall=[19.52,23.16];
// A fixed-scale envelope, not fitted Twiss functions. Propagate a covariance
// through the alternating cells instead of animating an arbitrary sinusoid.
export function matrix(s,plane=1){
 let a=1,b=0,c=0,d=1,prev=42;
 for(const q of quads.slice(12,18)){
  if(s<q.s)break;
  a+=c*(q.s-prev);b+=d*(q.s-prev);prev=q.s;
  const k=plane*q.sign*.3;c-=a*k;d-=b*k;
 }
 return [a+c*(s-prev),b+d*(s-prev),c,d];
}
export function envelope(s,plane=1){
 const [a,b]=matrix(s,plane);return Math.hypot(a*.75,b*.16);
}
export function dispersion(s){
 // Effective dispersion lobes anchored at the three matching boundaries.
 const lobe=(a,b,h)=>h*Math.sin(Math.PI*fraction(s,a,b))**2;
 return lobe(0,11.61,.49)-lobe(32.25,40.75,.38)-lobe(79.71,90,.61);
}
export const step=C/291,T0=C/299792458,pairDelay=boosterGeometry.spacing/299792458;
export const pairSlots=i=>{const n=32*Math.floor(i/16)+i%16+1;return [n,n+16];};
export const patterns=count=>Array.from({length:clamp(Math.floor(count),0,144)},(_,i)=>pairSlots(i)).flat();
// APAC04 MOP15030 used a 17 mm asymmetric design bump and a 22 mm blade.
// 26 mm injection coordinate and the straight-section kick positions are
// schematic. The slight bump slope is relative to the stored design orbit.
export const kickers=[-2.05,-.84,.87,2.03],signed=s=>s-C*Math.round(s/C);
export function bump(s){
 const t=signed(s),[a,b,c,d]=kickers;
 if(t<=a||t>=d)return 0;
 return t<b?(peak+b*tilt)*fraction(t,a,b):t<=c?peak+t*tilt:(peak+c*tilt)*(1-fraction(t,c,d));
}
export const base=n=>Math.cos(Math.PI*.5*clamp(n*T0/1.5e-6));
export const stored=s=>orbit(s,bump(s)*base(s/C));
export const tune=9.2,decay=280000;
export function offset(n){
 // Preserve the specified beta and angle at the septum, including on
 // return. Elsewhere interpolate phase smoothly over a complete turn.
 const phase=TAU*tune*n+(C/14/TAU-tune)*Math.sin(TAU*n);
 return Math.exp(-n/decay)*((aperture-peak)*Math.cos(phase)-14*tilt*Math.sin(phase));
}
export function capture(s){
 if(s<0)return big.at(90+s);
 return orbit(s,bump(s)*base(s/C)+offset(s/C));
}
export const horizontal=(d,x)=>[d[2]*x,0,-d[0]*x];
