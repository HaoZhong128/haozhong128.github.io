import {feedLine,softLine,hardLine,gunPort,switchPort,hardPort,softPort,heater,bc1,bc2,bcH,bcS,modules,columns,energy,linearizer,compressors,softDBA,dogleg} from './pal-feed-orbit.js';
import {unit,mix,lerp,clamp,ease,add,sub,TAU,rad} from './pal-time.js';
export {feedLine,softLine,hardLine,gunPort,switchPort,hardPort,softPort,heater,bc1,bc2,bcH,bcS,modules,columns,energy,linearizer,compressors,softDBA,dogleg} from './pal-feed-orbit.js';
export const PAL={frequency:2856,harmonic:11424,charge:150,initialCharge:250,gun:6,switch:3000,hard:8230,soft:3150,rate:60};
export const photonEnergy=lambda=>1239.841984/lambda;
export const peak=(fs,q=PAL.charge)=>q/fs/Math.sqrt(TAU); // Gaussian reference, kA
export const irOrigin=[.93,.055,-.59],crystal=[.54,.055,-.59],splitter=[.72,.055,-.59],mirror=[.28,.055,-.59],steer=[.28,0,0];
export const uvRay=[irOrigin,splitter,crystal,mirror,steer,gunPort];
export const irRay=[splitter,[.72,.055,-.85],[13.86,.055,-.85],[13.86,0,heater.peak],[14.68,0,heater.peak]];
export const alongRay=(a,b,t)=>mix(a,b,clamp(t));
export function rayAt(ray,f){
 const j=clamp(f,0,ray.length-1),n=Math.min(Math.floor(j),ray.length-2);
 return alongRay(ray[n],ray[n+1],j-n);
}
export const curvature=(dt,frac=1)=>{
 // dt in ps, phase relative to crest. Return departure from tangent in MeV.
 const residual=(gain,phi,n)=>{
  const w=n*TAU*.002856*dt,a=phi*rad;
  return gain*((Math.cos(a+w)-Math.cos(a)+w*Math.sin(a))/Math.cos(a));
 };
 return residual(232,-11.6,1)+frac*residual(-20,-178,4);
};
export const dispersion=(x,m)=>Math.min(ease(x,m.start,m.centre-.45),1-ease(x,m.centre+.45,m.end));
// Representative charge budget. The published gun and delivery charges
// constrain the endpoints. Assigning all losses to BC1 is illustrative.
const span=4,weight=PAL.charge/PAL.initialCharge;
function quantile(p){
 let lo=-5,hi=5;
 for(let i=0;i<27;i++){
  const x=(lo+hi)/2,z=Math.abs(x),t=1/(1+.2316419*z);
  const tail=Math.exp(-z*z/2)/Math.sqrt(TAU)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
  if((x<0?tail:1-tail)<p)lo=x;else hi=x;
 }
 return (lo+hi)/2;
}
export const sigmaAtJaw=span/quantile((1+weight)/2);
export const slices=Array.from({length:PAL.initialCharge},(_,index)=>{
 const v=quantile((index+.5)/PAL.initialCharge),mm=sigmaAtJaw*v;
 return {v,mm,index,scraped:Math.abs(mm)>span};
});
export const aperture=x=>8-4*ease(x,bc1.centre-.62,bc1.centre);
const passage=x=>ease(x,bc1.centre-.03,bc1.centre+.03);
export function compression(p,x){
 const bc=p===softLine?bcS:p===hardLine?bcH:x<54?bc1:bc2;
 const u=ease(x,bc.start,bc.end),dt=lerp(bc.inFs,bc.outFs,u);
 const charge=p===feedLine?PAL.initialCharge-2*Math.round(50*passage(x)):PAL.charge;
 return {bc,dt,u,charge,ratio:bc.inFs/dt,I:peak(dt,charge),D:dispersion(x,bc)*bc.peak};
}
const high=[-.27,.78,1],close=[-.35,.32,1],top=[-.14,1,.214],oblique=[-.79,.32,.67],side=[-.14,.16,1],join=[-.26,.79,1],low=[-.19,.35,1];
const key=(p,id,x,d,dir=high,zoom=0,centre=p.at(x),ray=5)=>({p,id,x,d,dir:unit(p.axis(x,dir)),zoom,centre,ray});
const A=(...v)=>key(feedLine,...v),S=(...v)=>key(softLine,...v),H=(...v)=>key(hardLine,...v);
const main=[
 A('start',0,1.92,high,0,irOrigin,0),
 A('source',0,.53,close,0,splitter,1),A('convert',0,.294,high,.59,crystal,2),
 A('inject',0,.48,top,.93,steer,4),A('cathode',0,.047,oblique,.58,gunPort,5),
 A('gun',.079,.22,close,.31),A('solenoid',.34,.375,high,.596),
 A('charge',1.34,.311,oblique,1.19),A('wave',2.43,.282,close,1.87),
 A('l0',9,2.05,high,5.26),A('bas0',10.05,1.25,top,2.62),
 A('heater',13.61,.55,top,3.31),A('overlap',14.2,.437,close,1.23),
 A('heat',14.49,.316,low,.626),A('mix',16.54,.721,top,2.69),
 A('l1',21.4,1.72,high,5.05),A('slope',33.73,.648,side,7.54),
 A('xband',36.125,1.32,high,3.26),A('linear',36.505,.654,close,1.74),
 A('b1in',39.68,1.39,top,3.43),A('b1jaw',bc1.centre,.132,oblique,3.71),
 A('b1out',bc1.end,.61,top,5.38),A('df',54.32,2.25,high,4.86),
 A('sled',56.075,2.76,high,3.94,[55.11,.49,-.825]),
 A('pulse',59.305,.797,close,5.12),A('l2',126.86,12.7,high,28.8),
 A('l2end',196.59,6.89,high,31.7),A('b2in',201.66,1.47,top,7.66),
 A('b2mid',bc2.centre,.78,top,6.99),A('b2out',bc2.end,.616,side,7.1),
 A('l3a',249.19,6.58,high,19.4),A('clock',253.73,1.43,high,7.01),
 A('fork',257,2.2,join,3.57)
];
const sx=[
 S('fork',257,2.2,join),S('vertical',264.02,.141,side,4.15),S('clearance',271.91,.113,close,8.44),
 S('lambertson',272.995,.392,high,1.77),S('achromat',286.97,2.45,top,10.1),
 S('sxhalo',312.2,2.11,top,16.1),S('parallel',344.145,6.13,top,21.3),
 S('l3s',365.01,4.35,high,14.7),S('s3in',370.82,1.41,top,6.71),
 S('s3mid',bcS.centre,.779,top,7.5),S('s3out',bcS.end,.483,side,7.13),
 S('sdiag',394.45,2.26,high,6.1),S('smatch',429.27,2.8,high,18.9),
 S('sbpm',454.65,.364,oblique,13.8),S('sx',456,1.6,join,1.97)
];
const hx=[
 H('fork',257,2.2,join),H('straight',264.02,.141,side,4.15),H('fieldfree',272.86,.165,close,8.23),
 H('l3b',303.3,4.21,high,18.95),H('h3in',306.84,1.4,top,4.88),
 H('h3mid',bcH.centre,.759,top,7.63),H('h3out',bcH.end,.493,side,7.16),
 H('hdiag',327.33,2.34,high,4.19),H('l4',331.95,1.95,close,5.7),
 H('timing',443.446,13.69,high,47.8),H('wake',571.59,11.87,high,48.6),
 H('linac',713.03,8.72,high,49.2),H('dogleg',728.91,2.51,top,15.66),
 H('energy',735.58,.416,oblique,6.5),H('restore',743.27,3.16,top,7.3),
 H('emit',762.5,2.17,high,11.6),H('hbpm',778.65,.363,oblique,9.4),H('hx',780,1.6,join,1.97)
];
const shots={};
function sequence(frames){
 return frames.slice(1).map((b,j)=>{
  const id='feed-'+b.id;shots[id]=[frames[j],b];return id;
 });
}
export const feedStages=sequence(main),softFeedStages=sequence(sx),hardFeedStages=sequence(hx);
export const allFeedStages=[...feedStages,...softFeedStages,...hardFeedStages];
const ends=v=>({focus:v.centre,direction:v.dir,distance:v.d});
export const feedEntry=ends(main[0]),feedFork=ends(main.at(-1)),feedEnd=feedFork;
export const softFeedEnd=ends(sx.at(-1)),hardFeedEnd=ends(hx.at(-1));
const zoom=(x,y,t)=>x*(y/x)**t;
export function feedState(id,f){
 if(!shots[id])return null;
 const [a,b]=shots[id],p=b.p,d=b.zoom,key=b.id;
 f=clamp(f);const t=ease(f);
 const rise=d?clamp(.076*Math.log(d/a.d),.08,.389):0;
 const fall=d?clamp(.076*Math.log(d/b.d),.08,.389):0;
 const q=d?ease(f,rise*.9,1-fall*.9):t;
 const wide=d?zoom(zoom(a.d,d,ease(f,0,rise)),b.d,ease(f,1-fall,1)):zoom(a.d,b.d,t);
 // Keep the aperture legible while the beam tails are intercepted.
 const distance=key==='b1jaw'?zoom(wide,b.d,ease(f,.52,.81)):key==='b1out'?zoom(a.d,wide,ease(f,.21,.49)):wide;
 const approach=key==='b1jaw'?lerp(a.x,b.x-.086,ease(q,0,.69))+.086*ease(q,.69,1):key==='b1out'?a.x+.086*ease(q,0,.29)+(b.x-a.x-.086)*ease(q,.29,1):lerp(a.x,b.x,q);
 const x=approach,ray=lerp(a.ray,b.ray,key==='cathode'?ease(f,.08,.64):q),point=b.ray<5||a.ray<5?rayAt(uvRay,ray):p.at(x);
 const focus=a.id==='sled'||key==='sled'?mix(a.centre,b.centre,q):point;
 const direction=unit(mix(a.dir,b.dir,t)),energyMeV=energy(p,x),c=compression(p,x);
 const i=allFeedStages.indexOf(id),phase=key==='fork'||key==='clock'?t*2:1;
 const offset=p===softLine?point[1]:0;
 const emission=key==='cathode'?ease(f,.64,.96):i>=4?1:0;
 const lost=p===feedLine?passage(x):1;
 const jaw=aperture(x);
 return {id,stage:id,key,i,p,lost,jaw,emission,route:p.route,f,t,q,s:x,x,ray,point,focus,direction,distance,energy:energyMeV,E:energyMeV,
  soft:p===softLine,hard:p===hardLine,phase,offset,...c,span:c.dt};
}
