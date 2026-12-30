import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,feedEnd as last,center,cell,exitS,kickS,gun as G,syn,LCT,LSM,HCT,layout} from './siam-feed-orbit.js';
import {add,sub,mul,unit,mix,lerp,ease,clamp,TAU,rad} from './siam-time.js';
export {feedLine,feedLBT,feedBooster,feedSyn,feedTR,feedBTF,feedEnd,gun,gunPort,center,layout,feedSpectrometer} from './siam-feed-orbit.js';
export const SPS={period:1e6/2856,rev:1e3*17/118,rho:3.03,low:40,high:1200,RF:118,beam:2856};
export const beta=E=>Math.sqrt(Math.max(0,1-(.51099895/(E+.51099895))**2));
export const gate=t=>ease(t,0,.15)*(1-ease(t,2.96,3.11));
export const momentum=E=>Math.sqrt(E*(E+1.0219979));
export const fieldAt=(E,r=SPS.rho)=>momentum(E)/299.792458/r;
export const coilB=I=>((-1.2121e-10*I+2.0711e-7)*I+8.5596e-4)*I+.003645;
export function currentAt(E){
 let a=0,b=1750;
 for(let i=0;i<35;i++){const m=(a+b)/2;if(coilB(m)>fieldAt(E))b=m;else a=m}
 return (a+b)/2;
}
const lowI=currentAt(40),kneeI=currentAt(1000),lastI=currentAt(1200);
export const knee=(kneeI-lowI)/2100,finish=knee+(lastI-kneeI)/442;
export function ramp(sec){
 sec=clamp(sec,0,finish);
 const I=sec<knee?lowI+sec*2100:kneeI+(sec-knee)*442;
 const B=coilB(I),P=299.792458*B*SPS.rho,E=Math.sqrt(P*P+.51099895**2)-.51099895;
 return {I,B,E};
}
export const loss=E=>88.46*(E/1000)**4/SPS.rho;
export function energy(x){
 if(x<G.gap)return .1*clamp((x-G.grid)/(G.gap-G.grid));
 const frac=(a,l)=>clamp((x-a)/l);
 return .1+7.9*frac(G.b,G.e-G.b)+16*(frac(G.c1,G.lin)+frac(G.c2,G.lin));
}
export const dT=(d,E)=>d/.000299792458*(1/beta(E)-1/beta(.1));
export function bunch(tau,x){
 const wave=v=>Math.sin(TAU*v/SPS.period),k1=.00205*wave(tau);
 const t1=tau+dT(clamp(x-G.PB1,0,G.PB2-G.PB1),.1+k1),k2=.0038*wave(t1);
 const t2=t1+dT(clamp(x-G.PB2,0,G.b-G.PB2),.1+k1+k2);
 return {t:t2*(1-.63*ease(x,G.b,G.e)),k1,k2,K:(x>=G.PB1?k1:0)+(x>=G.PB2?k2:0)};
}
export const spanAt=x=>bunch(103,x).t-bunch(-103,x).t;
export const phaseAt=(x,t)=>TAU*(x*2856/299.792458-t);
export const lens=u=>Math.hypot(.22,1.01-1.35*u);
export const width=(x,k=1)=>.008*(1+.42*k*Math.cos(2.58*x))*(1-.34*ease(x,0,9));
export const bridge=x=>.60*ease(x,2.5,4.32)*(1-ease(x,5.33,7.79));
export const bumpAt=x=>-.015*ease(x,-1.427,-.755)*(1-ease(x,.755,1.427));
export const injectAt=x=>x<=.393?layout.injection:-.009*(1-ease(x,.393,cell)) + bumpAt(x);
export const extractAt=x=>layout.extraction*Math.sin(clamp((x-kickS)/(exitS-kickS))*Math.PI/2);
export const response=n=>Math.cos(TAU*.25*n)*Math.exp(-n/70);
export const spectrum=v=>Math.abs(Array.from({length:48},(_,j)=>response(j)*Math.cos(TAU*v*j)).reduce((x,y)=>x+y,0))/18;
export const pulseShape=t=>Math.exp(-4*Math.LN2*(t/.50)**2);
// The 3 µs pulse is much longer than the 350 ps RF period. Freeze
// one of its windows, then follow those electrons to the buncher.
export const packetAt=(x,tau)=>{
 const v=bunch(tau,x);
 const speed=x>=G.gap?beta(energy(x)):beta(.1)*clamp((x-G.grid)/(G.gap-G.grid));
 return x-v.t*.000299792458*speed;
};
export const shotState=(i,t)=>{
 const insert=i===11?ease(t,.10,.28):i===12?1-ease(t,0,.31):0;
 const hit=i===11?ease(t,.84,.96):i===12?1-ease(t,0,.135):0;
 const next=i===12&&insert===0;
 const at=i===11?lerp(G.CM2,G.sm,ease(t,0,.88)):next?lerp(G.sm-.061,G.c1,ease(t,.31,1)):null;
 return {insert,hit,next,at};
};
const fromFront=[.258,.25,1];
const lowView=[-.27,.24,1],midView=[-.25,.76,1],top=[-.16,1,.22],front=[-.53,.41,1],flat=[-.16,.096,1];
const route=[];
function set(p,key,x,d,v=midView,far=0,broad=false){
 const dir=broad?unit([-.17,1,.49]):unit(p.axis(x,v));
 route.push({p,key,x,d,dir,far,broad});
}
const l=(...a)=>set(L,...a),b=(...a)=>set(B,...a),r=(...a)=>set(R,...a),h=(...a)=>set(H,...a);
l('start',0,.172,fromFront);
l('heat',0,.035,fromFront);
l('gate',G.grid,.023,fromFront);
l('gap',G.gap,.147,[.04,.41,1],.167);
l('pb1',G.PB1,.208,front,.568);
l('cm1',G.CM1,.215,midView,.455);
l('pb2',G.PB2,.259,front,.782);
l('waist',G.b,.194,lowView,.49);
l('side',G.b+.128,.217,lowView,.358);
l('lock',G.e,.388,midView,.53);
l('ml',G.lens,.426,front,.898);
l('cm2',G.CM2,.21,front,.433);
l('scm',G.sm,.163,midView,.607);
l('clear',G.c1,.373,midView,.562);
l('advance',G.c1+.192,.273,lowView,.441);
l('acct1',G.c1+G.lin,1.08,midView,3.71);
l('triplet',4.833,.749,top,1.43);
l('acct2',G.c2+G.lin,1.41,midView,4.12);
l('cm3',G.CM3,.277,front,2.25);
l('branch',L.C,1.44,top,1.81);
b('center',1.74,.348,front,3.22);
b('elbow',3.736,1.28,top,3.11);
b('spread',LSM[1],.242,top,.796);
b('slit',4.298,.155,top,.638);
b('return',6.12,1.64,top,3.57);
b('match',8.92,.624,midView,4.01);
b('charge',LCT,.245,front,1.71);
b('incoming',B.C,.372,top,1.75);
r('bump',1.88,3.73,top,4.46);
r('merge',cell,1.88,top,8.88);
r('fodo',cell+3.59,4.72,top,7.91);
r('capture',2*cell+.78,26,top,26,true);
r('clock',syn.dc,.746,midView,28);
r('slot',syn.RF,1.34,lowView,30);
r('rf',syn.RF+.21,.431,lowView,1.6);
r('pickup',syn.strip,.495,midView,12.6);
r('tune',syn.pickup,.319,top,1.78);
r('rise',syn.pickup+3*R.C,25,top,27,true);
r('iron',R.C+2.364,4.26,top,27);
r('slow',2.364+4*R.C,26,top,27,true);
r('balance',syn.RF,.86,lowView,28);
r('timing',R.C+kickS,.485,midView,24);
r('kick',kickS+.632,.961,top,1.64);
r('separate',exitS,.374,top,11.8);
h('extract',H.mag[0].b,1.32,top,1.84);
h('ict',HCT[0],.292,front,1.62);
h('pair',4.949,1.59,midView,4.65);
h('bh1',5.742,1.36,top,2.1);
h('current',HCT[1],.429,midView,4.35);
h('long',17.53,2.23,midView,12.2);
h('fork',27.21,4.64,flat,12.81);
h('bv1',28.211,1.65,flat,4.65);
h('slope',30.14,2.30,flat,4.64);
h('height',40.84,10.58,flat,18.5);
h('bv2',42.733,2.39,flat,10.5);
h('bh2',43.898,1.17,top,2.57);
h('hcm',HCT[2],.268,midView,1.07);
h('blade',45.614,.589,top,2.33);
h('stored',H.C,last.distance,[-.24,1,.52],.701);
export const feedStages=route.slice(1).map(m=>'feed-'+m.key),allFeedStages=feedStages;
export const feedEntry={focus:L.at(0),distance:route[0].d,direction:route[0].dir};
const zoom=(x,y,t)=>x*(y/x)**t;
export function feedState(id,f){
 const i=feedStages.indexOf(id);if(i<0)return null;
 const a=route[i],b=route[i+1],p=b.p;
 f=clamp(f);const t=ease(f),far=b.far;
 const up=far?clamp(.077*Math.log(far/a.d),.064,.365):0,down=far?clamp(.077*Math.log(far/b.d),.064,.365):0;
 const q=far?ease(f,.95*up,1-.95*down):t;
 const distance=far?zoom(zoom(a.d,far,ease(f,0,up)),b.d,ease(f,1-down,1)):zoom(a.d,b.d,q);
 let u=a.p===p?a.x:p===R?.393:0;
 if(p===R&&u>b.x)u=((u%R.C)+R.C)%R.C;
 // Reach the RF cavity, then track exactly one turn against a fixed
 // 17-tooth reference clock. The next chapter opens at the same cavity.
 const slot=i===32,lap=slot?ease(f,.29,.756):0;
 const x=slot?lerp(u,b.x,ease(f,.122,.29))+lap*R.C:lerp(u,b.x,q);
 const ticks=17*lap;
 const wide=slot?ease(distance,2.4,26):0;
 let off=0;
 if(p===R)off=i<=28?injectAt(x):i>=41?extractAt(x):0;
 const point=p.local(x,off);
 const focus=slot?mix(point,center,wide):b.broad?mix(a.broad?center:p.local(u,a.key==='merge'?injectAt(u):0),center,q):a.broad?mix(center,p.at(b.x),q):point;
 const direction=unit(mix(unit(mix(a.dir,b.dir,t)),[-.12,1,.32],wide));
 const elapsed=i===36?knee*t:i===37?knee:i===38?knee+(finish-knee)*t:i>38?finish:0;
 const mag=ramp(elapsed),E=p===L?energy(x):p===H?1200:mag.E;
 return {id,f,i,p,key:b.key,stage:id,x,s:x,t,q,point,off,focus,direction,distance,E,energy:E,lap,ticks,
  beta:beta(E),span:spanAt(p===L?x:L.C),tilt:p.tilt(x),heading:p.heading(x),
  elapsed,I:mag.I,B:mag.B,delay:3.5*t-.2,shot:shotState(i,t)};
}
