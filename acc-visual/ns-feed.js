import {feedLine,ltb,booster,feedTR,brStart,brEnd,slowBump,referenceAt,displacement,brLocal,brEntrance,storageAt,storageLocal,gun,sections,triplets,boosterCenter,handoff} from './ns-feed-orbit.js';
import {lerp,ease,clamp,mul,sub,add,unit,mix,TAU,rad} from './ns-time.js';
export {feedLine,ltb,booster,feedTR,br,brStart,brEnd,boosterCenter,C30,azimuth,gunPort,handoff,dumps,bts} from './ns-feed-orbit.js';
const {cos,sin,sqrt,PI}=Math;
const L=feedLine,T=ltb,R=booster,B=feedTR,C=booster.C;
const epoch=1e-6*264/499.68;
export const NS={T:epoch,rf:499.68,h:264,injection:170,extraction:3000,charge:.5,cycle:1,ramp:.4,turns:.4/epoch,
 delay:1e3/499.68,slot:C/264,gun:.09,pulse:300};
export const beta=e=>sqrt(Math.max(0,1-(.51099895/(e+.51099895))**2));
const c=.000299792458;
export const gate=t=>ease(t,-181,-119)*(1-ease(t,119,181));
export const deltaSH=t=>.010*sin(TAU*.00049968*t);
export const deltaPB=t=>.001*sin(TAU*.00299808*t);
// Use a single low-charge pulse. Time is in ps, kinetic energies are MeV.
const lag=(E,d)=>d*(1/beta(E)-1/beta(.09))/c;
export function slice(t,x){
 const before=.09+deltaSH(t),pb=t+lag(before,gun.pb-gun.shb);
 const after=before+deltaPB(pb);
 if(x<=gun.shb)return t;
 if(x<=gun.pb)return t+lag(before,x-gun.shb);
 if(x<=gun.buncher)return pb+lag(after,x-gun.pb);
 return lerp(pb+lag(after,gun.buncher-gun.pb),t/15,ease(x,gun.buncher,gun.capture));
}
export const span=x=>slice(150,x)-slice(-150,x);
// Emitted slices are labelled by their grid crossing time in ps. The close
// view compresses flight time, then rejoins the real slice spacing downstream.
const gradient=NS.gun/(gun.anode-gun.grid),rest=.51099895,speed=c*beta(NS.gun);
const duration=E=>Math.sqrt(E*(E+2*rest))/(gradient*c),exit=duration(NS.gun);
function inGap(t){
 if(t>=exit)return gun.anode+speed*(t-exit);
 return gun.grid+(Math.hypot(rest,c*gradient*t)-rest)/gradient;
}
export function gunSlice(s,dt){
 const q=dt/NS.pulse+.5,up=gun.grid*(.88-.80*q);
 if(s.i===0)return up*ease(s.t,q*.86,1);
 const local=ps=>.5*(ps-dt);
 if(s.i===1)return s.elapsed<dt?lerp(up,gun.grid,ease(s.elapsed,-205,dt)):inGap(local(s.elapsed));
 if(s.i===2)return inGap(lerp(local(205),exit-dt,duration(s.E)/exit));
 if(s.s<gun.anode+speed*NS.pulse/2)return inGap(exit+(s.s-gun.anode)/speed-dt);
 return s.s-slice(dt,s.s)*c*s.beta;
}
export function energy(x){
 if(x<gun.anode)return .09*clamp((x-gun.grid)/(gun.anode-gun.grid));
 let e=.09+3.91*clamp((x-gun.buncher)/(gun.capture-gun.buncher));
 // BNL 211197, p. 5: 4 MeV at capture, 85 MeV on station 1, 170 MeV overall.
 for(const [i,m] of sections.entries())e+=(i<2?40.5:42.5)*clamp((x-m.a)/m.L);
 return e;
}
// Analytic time compression. One second of the representative 1 Hz cycle
// contains a 400 ms ramp. The animation samples only selected revolutions.
export function ramp(u){
 u=clamp(u);const r=(1-cos(PI*u))/2,E=170+2830*r;
 const gain=2830*PI/(2*NS.ramp)*sin(PI*u)*epoch;
 const loss=.6858*(E/3000)**4,V=.2+r;
 const phase=PI-Math.asin((loss+gain)/V),ratio=E/3000;
 return {u,r,E,gain,loss,V,phase,BF:.46*ratio,BD:1.13*ratio,seconds:NS.ramp*u,turns:NS.turns*u};
}
export function field(type,x,ratio=1){
 const [B,G,S]=type==='BF'?[.46,8.2,36]:[1.13,-5.6,-43];
 return ratio*(B+G*x+S*x*x/2);
}
export function fan(s,kind='ltb'){
 // Read-off peak scales, smooth interpolation between illustrated zeros.
 const [a,mid,b,d]=kind==='ltb'?[2.105,5.985,15.84,.86]:[22.904,29.88569,44.36,1.17];
 return d*(s<mid?ease(s,a,mid):1-ease(s,mid,b));
}
export const monitor=(offset,r=.012)=>[.5*(1+offset/r),.5*(1-offset/r)];
export const entranceOffset=x=>brLocal(T.at(x))[2]-brLocal(R.at(C/2))[2];
export const extractionOffset=x=>displacement(B.at(x));
export const slowOffset=x=>displacement(slowBump.at(x));
export const targetOffset=x=>storageLocal(B.at(x))[2];
export const rampTravel=u=>1.25*u+6.75*u*u;
const hi=[-.31,.75,1],cut=[-.49,.34,1],across=[-.93,.24,.48],roof=[-.17,1,.22],side=[-.16,.21,1],inside=[-.21,.68,-.87],up=unit([-.12,1,.18]),end=[-.24,1,.55];
const frames=[];
const addShot=(key,p,s,d,v,high=0,custom=null)=>frames.push({key,p,s,d,direction:unit(p.axis(s,v)),high,focus:custom||p.at(s)});
const ln=(...a)=>addShot(a[0],L,...a.slice(1));
const lb=(...a)=>addShot(a[0],T,...a.slice(1));
const br=(...a)=>addShot(a[0],R,...a.slice(1));
const bt=(...a)=>addShot(a[0],B,...a.slice(1));
const face=[.48,.19,1];
ln('start',0,.172,face);
ln('gun',0,.049,face);ln('grid',gun.grid,.031,[.13,.12,1]);ln('dc',gun.anode,.148,side,.186);
ln('wall',.303,.267,hi,.374);ln('sub',gun.shb,.327,cut,.58);ln('drift',1.215,.356,side,.859);
ln('pre',gun.pb,.211,side,.446);ln('bunch',gun.capture,.26,side,.698);
ln('pulse',2.234,.281,cut,.423);ln('rf',2.346,2.25,hi,2.87,L.local(2.346,-.803,.523));
ln('travel',2.69,.267,cut,2.91);ln('first',7.57,2.56,hi,5.66);ln('triplet',8.71,.681,roof,2.94);
ln('second',14.75,3.44,hi,6.76);ln('third',21.335,4.32,hi,7.43);ln('fourth',28.75,4.72,hi,8.04);
lb('current',1.097,.41,hi,4.77);lb('spectrometer',2.46,.922,roof,2.28);
lb('energy',5.986,.238,across,4.23);lb('select',8.49,1.19,roof,3.49);
lb('dogleg',15.875,3.85,roof,8.13);lb('measure',19.79,.499,cut,5.01);
lb('match',21.582,1.32,roof,2.65);lb('septum',23.3738,.319,roof,2.38);
lb('pair1',24.4921,.369,roof,1.43);lb('pair2',26.6174,.302,roof,2.56);
br('axis',83.57,.659,roof,1.02);br('bd',85.27,1.88,hi,2.76);
br('bf',88.44,1.93,hi,3.91);br('sext',89.25,.625,across,2.06);
br('arc',110.62,15.3,roof,19.1);br('pickup',118.38,1.49,hi,16.78);
br('flag',120.51,.72,cut,2.37);br('rfentry',C+38.59,2.73,roof,82);
br('petra',C+39.69,1.47,hi,3.09);br('bucket',C+40.76,.825,cut,2.54);
const initial=C+brEnd;
br('turn',initial,82,roof,82,boosterCenter);
for(const [j,key]of ['ramp','rampfield','balance','flat'].entries()){
 const u=(j+1)/4; br(key,initial+C*rampTravel(u),82,roof,0,boosterCenter);
}
const approach=10*C-3.415;
br('approach',approach,1.28,roof,82);
bt('slow',.586,2.47,roof,3.56);bt('gap',.586,.618,roof,2.59);
bt('kick',3.323,.366,roof,2.72);bt('ac',4.060144,.645,roof,1.13);
bt('dcsept',5.890531,1.33,roof,2.16);bt('switch',12.48,4.17,roof,7.42);
bt('bpm',17.76,.577,hi,6.92);bt('link',24.31,4.73,roof,7.28);
bt('slit',29.88569,.263,across,6.36);bt('transmit',37.02,.647,hi,7.68);
bt('final',39.52,1.17,roof,3.61);bt('dcs',41.43558,.856,roof,2.39);
bt('check',42.35506,.41,hi,1.38);bt('is',43.96,.583,roof,1.86);bt('handoff',44.36254,.145,end,.7);
const keyMap=Object.fromEntries(frames.map((v,j)=>['feed-'+v.key,j]));
export const feedStages=frames.slice(1).map(v=>'feed-'+v.key);
const pose=v=>({focus:v.focus,direction:v.direction,distance:v.d});
export const feedEntry=pose(frames[0]),feedEnd=pose(frames.at(-1));
const zoom=(a,b,t)=>a*(b/a)**t;
const first=keyMap['feed-ramp'],last=keyMap['feed-flat'];
const stream=(a,b)=>a.p===b.p?a.s:b.p===R?brEnd:0;
const mode=p=>p===L?'ln':p===T?'ltb':p===R?'booster':'bts';
const cameraRE=82;
export function feedState(id,f){
 const n=keyMap[id];if(!n)return null;
 const a=frames[n-1],b=frames[n],key=b.key,p=b.p,D=b.high;
 const wrap=n>=first&&n<=last;
 f=clamp(f);const t=ease(f);
 const out=D?clamp(Math.log(D/a.d)*.067,.1,.37):0,into=D?clamp(Math.log(D/b.d)*.067,.1,.37):0;
 const q=D?ease(f,out*.94,1-into*.94):t;
 const u=wrap?(n-first+f)/4:n>last?1:0;
 const s=wrap?initial+C*rampTravel(u):lerp(stream(a,b),b.s,q);
 const distance=D?zoom(zoom(a.d,D,ease(f,0,out)),b.d,ease(f,1-into,1)):zoom(a.d,b.d,t);
 const wide=ease(distance,10,cameraRE);
 const direction=unit(mix(unit(mix(a.direction,b.direction,t)),up,wide));
 const isSlow=key==='slow'||key==='gap';
 const nominal=p.at(s);
 const point=isSlow?slowBump.at(s):nominal;
 const localFocus=key==='rf'||key==='travel'?mix(a.focus,b.focus,q):point;
 const focus=p===R?mix(localFocus,boosterCenter,wide):localFocus;
 const m=ramp(u),E=p===L?energy(s):p===T?170:p===R?m.E:3000;
 const y=key==='bpm'?.0042*sin(TAU*f):0;
 const dt=lerp(-205,205,t);
 return {stage:id,i:n-1,key,p,route:mode(p),f,t,q,s,point,nominal,distance,direction,focus,wide,u,E,energy:E,beam:m,
  span:p===L?span(s):20,beta:beta(E),elapsed:dt,phase:m.phase,slot:((s%C)+C)%C,
  position:y,pickup:monitor(y),dispersion:p===T?fan(s):p===B?fan(s,'bts'):0,
  offset:p===T?entranceOffset(s):p===B?s>=39?targetOffset(s):displacement(point):0};
}
