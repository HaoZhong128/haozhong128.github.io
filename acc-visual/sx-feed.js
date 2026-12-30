import {feedLine,softLine,hardLine,heater,BC1,BC2,dumpLine,SWITCH,modules,chicanes,gun,dogleg} from './sx-feed-orbit.js';
import {clamp,ease,lerp,add,mul,sub,mix,unit,TAU,rad} from './sx-time.js';
export * from './sx-feed-orbit.js';
export const SXFEL={charge:600,peak:700,E:1350,design:1500,rate:50,width:.80523};
export const velocity=E=>Math.sqrt(1-(.51099895/(.51099895+Math.max(E,0)))**2);
export const current=(q,width)=>q*Math.sqrt(4*Math.LN2/Math.PI)/width;
export const gainMap=modules;
export function energy(x){
 let E=6*clamp(x/gun.exit);
 for(const m of gainMap)E+=m.gain*clamp((x-m.a)/m.L);
 return E;
}
// Scale the nominal R56 by the integrated off-momentum path response.
export const dispersion=(c,x)=>c.map.total?clamp((c.p.at(clamp(x,c.a,c.b))[2]-c.p.at(c.a)[2])/(c.p.at(c.mid)[2]-c.p.at(c.a)[2])):0;
export const compression=(c,x)=>c.map.fraction(x);
export const lengthAt=x=>lerp(10,SXFEL.width,compression(BC1,x));
export const slope=(SXFEL.width/10-1)/BC1.r56;
export const transform=(x,dt)=>{
 const dz=dt*.299792458,delta=dz*slope;
 return {delta,dt:dt+BC1.r56*compression(BC1,x)*delta/.299792458};
};
const xCavity=gainMap.find(m=>m.band==='X'),S=gainMap.filter(m=>m.band==='S');
const sGain=S.reduce((q,m)=>q+m.gain,0);
export const linearizer=(u,x)=>{
 // Even component after removing the centre energy and odd terms. u=±1 at ±5 ps.
 const phi=TAU*S[0].freq*.005*u;
 const raw=sGain*(Math.cos(phi)-1);
 const flat=raw+xCavity.gain*clamp((x-xCavity.a)/xCavity.L)*(Math.cos(4*phi)-1);
 return {raw,flat};
};
export const sigma=10/Math.sqrt(8*Math.LN2);
const weights=Array.from({length:256},(_,j)=>Math.exp(-.5*(6*(j+.5)/256-3)**2));
const sum=[0];for(const w of weights)sum.push(sum.at(-1)+w);
export function emitted(t){
 const u=clamp(t)*256,j=Math.min(255,Math.floor(u));
 return lerp(sum[j],sum[j+1],u-j)/sum[256];
}
export const photonTime=u=>{
 const a=u*sum[256],j=Math.max(1,sum.findIndex(v=>v>=a));
 return (j-1+(a-sum[j-1])/weights[j-1])/256;
};
export const rfClock=(i,t)=>i<26?0:i===26?.32*t:i===27?.32+.49*t:i===28?.81+.19*t:1;
export const bunching=(s,a=.2)=>Math.exp(-.5*(a*s)**2);
export const modulation=u=>Math.sin(TAU*5*u);
export const sled=t=>{
 const flip=.77,k=Math.exp(-3*Math.min(t,flip));
 const stored=1-k,leak=stored*Math.exp(-6*Math.max(0,t-flip));
 const field=t<flip?1-1.35*leak:1+1.35*leak;
 return {stored:leak,field,power:field*field};
};
export const wake=(u,x)=>-.34*(u+1)*ease(x,47,121)-.31*(u+1)**2*ease(x,121,254);
export const fodo=(x,z=0)=>Math.sqrt(1+.64*Math.cos((x-127.11)*Math.PI/7.91+z*Math.PI));
export const trigger=n=>({n,ms:20*n,deg:n%2?0:3.087,port:n%2?'SBP':'SUD'});
export const eta=x=>{
 const a=clamp((x-dogleg[0])/(dogleg[2]-dogleg[0])),b=clamp((x-dogleg[3])/(dogleg[5]-dogleg[3]));
 return Math.sin(Math.PI*a)**2-Math.sin(Math.PI*b)**2;
};
export const phaseAdvance=x=>Math.PI*clamp((x-dogleg[2])/(dogleg[3]-dogleg[2]));
export const csr=(phase=Math.PI)=>[Math.sin(phase),1+Math.cos(phase)];
export function dbaDelay(x,trim=true){
 let v=0;
 for(const n of [0,3]){
  const t=clamp((x-dogleg[n])/(dogleg[n+2]-dogleg[n]));
  v+=.36*(ease(t)-(+trim)*ease(t,.38,.62));
 }
 return v;
}
const top=[-.13,1,.17],roof=[-.22,1,.39],side=[-.19,.18,1],high=[-.27,.75,1],front=[-.66,.37,.83];
const main=[],second=[],third=[];
function push(arr,p,key,x,d,v=high,far=0,z=0,y=0){
 const focus=p.local(x,z,y),direction=unit(p.axis(x,v));
 arr.push({key,id:'feed-'+key,p,x,d,focus,direction,far,z,y});
}
const l=(...a)=>push(main,feedLine,...a),b=(...a)=>push(second,softLine,...a),c=(...a)=>push(third,hardLine,...a);

l('start',0,.043,side);l('drive',0,.024,side);l('cathode',.006,.029,front);
l('sband',.126,.261,side,.347);l('solenoid',.217,.326,high,.416);
l('ict',gun.ct,.207,high,.491);l('laser',gun.mirror,.298,roof,.611);
l('bpm',gun.bpm,.213,high,.529);l('profile',gun.screen,.21,side,.532);
l('racetrack',2.747,.442,high,1.05);l('l0',4.751,1.43,side,2.11);
l('envelope',7.602,1.27,roof,2.47);l('bunch',9.414,1.31,high,2.17);
l('lh',12.83,.681,roof,2.65);l('overlap',13.61,.372,top,.926);
l('mix',14.824,.972,roof,1.51);l('noise',16.951,.832,high,1.86);
l('phase',20.692,.617,side,2.91);l('l1',26.885,2.21,high,4.31);
l('xband',28.662,.313,side,2.27);l('linear',29.211,.693,roof,.933);
l('bc1',32.759,.926,roof,2.84);l('head',37.599,.838,top,3.66);
l('energy',38.266,.234,high,1.19);l('r56',39.24,.932,roof,1.29);
l('compress',44.261,2.37,top,4.34);l('current',45.318,.315,high,2.51);
l('klystron',47.712,1.47,high,2.8,-.487,.399);
l('sled',47.894,.831,side,1.55,-.466,.782);
l('waveguide',48.032,.862,high,1.26,-.231,.211);
l('cell',49.792,.326,side,1.64);l('l2',61.873,3.02,high,6.91);
l('idle',64.214,1.53,roof,3.16);l('bypass',75.363,4.11,top,6.92);
l('l3',86.343,3.17,high,6.79);l('wake',105.898,1.98,roof,10.33);
l('output',120.469,3.21,high,8.42);l('streak',122.133,.941,side,3.37);
l('analyse',124.541,1.81,roof,2.45,-.124);
l('image',128.863,.511,high,3.83,dumpLine.at(128.863)[2]);
l('new',128.863,2.28,high,3.28);l('aperture',130.897,.225,side,2.43);
l('fodo',151.061,4.64,high,10.33);l('walls',191.002,6.71,roof,19.11);
l('curve',232.153,5.42,high,19.52);l('orbit',246.318,1.36,roof,8.32);
l('clock',252.746,1.27,high,4.38);l('switch',SWITCH,2.2,high,2.29);
b('start2',SWITCH,2.2);b('kick',254.847,1.18,roof,2.26);b('bend',255.372,.755,top,1.22);
b('beta',258.53,.835,high,2.55);b('micro',dogleg[1],.429,roof,1.34);
b('dba',dogleg[2]+.385,1.87,top,3.85);b('csr',268.397,1.36,high,2.98);
b('psi',274.239,2.32,roof,4.44);b('cancel',282.98,1.56,high,5.68);
b('return',dogleg[3]+.37,1.37,top,1.78);b('trim',dogleg[4],.632,roof,3.93);
b('parallel',dogleg[5]+.377,2.53,top,4.29);b('jitter',294.659,.291,roof,2.55);
b('eta',295.893,.315,high,1.12);b('iso',297.347,1.64,high,1.79);
b('sud',softLine.hi,2.2,high,2.89);
c('start3',SWITCH,2.2);c('next',254.717,1.22,side,2.27);c('off',255.36,.832,top,1.31);
c('clear',260.467,1.36,top,3.68);c('view',273.746,5.77,roof,8.17);
c('direct',291.533,6.98,roof,10.37);c('window',296.182,.361,high,7.36);
c('match',306.172,1.24,high,5.73);c('centre',317.516,.292,high,6.82);
c('sbp',hardLine.hi,2.2,high,2.78);
const lookup=new Map();
function register(arr,idx){
 return arr.slice(1).map((b,i)=>{lookup.set(b.id,{a:arr[i],b,i,idx});return b.id;});
}
export const feedStages=register(main,0),softFeedStages=register(second,2),hardFeedStages=register(third,3);
export const allFeedStages=[...feedStages,...softFeedStages,...hardFeedStages];
export const feedEntry={focus:main[0].focus,direction:main[0].direction,distance:main[0].d};

const zoom=(a,b,t)=>a*(b/a)**t;
export function feedState(id,f){
 const row=lookup.get(id);
 if(!row)return null;
 const {a,b,i:j,idx}=row,{p,key,far}=b;
 f=clamp(f);const t=ease(f),rise=far?clamp(.107*Math.log(far/a.d),.071,.41):0,fall=far?clamp(.107*Math.log(far/b.d),.071,.41):0;
 const q=far?ease(f,rise*.94,1-fall*.94):t,x=lerp(a.x,b.x,q);
 const distance=far?zoom(zoom(a.d,far,ease(f,0,rise)),b.d,ease(f,1-fall,1)):zoom(a.d,b.d,t);
 const z=lerp(a.z,b.z,q),y=lerp(a.y,b.y,q);
 const focus=p.local(x,z,y),direction=unit(mix(a.direction,b.direction,t)),point=p.at(x);
 const i=allFeedStages.indexOf(id),E=energy(x,idx===3),span=lengthAt(x);

 const clock=i===45?40*t:i===46?40+40*t:idx===3?20:0;
 const shot=trigger(Math.round(clock/20)),comp=chicanes.find(c=>p===c.p&&x>=c.a&&x<=c.b);
 const fraction=i===0?0:i===1?emitted(t):1,charge=SXFEL.charge*fraction;
 return {stage:id,id,i,j,idx,key,p,q,x,s:x,f,t,distance,focus,direction,point,E,energy:E,beta:velocity(E),span,
  fraction,charge,peak:current(charge,span),clock,rfTime:rfClock(i,t),comp,shot,heading:p.heading(x),phase:phaseAdvance(x)};
}
