import {feedLine,feedTR as H,feedEnd as last,gun,BC1,BC2,BC3,mid,compressors,modules,columns,layout,XP} from './sp8-feed-orbit.js';
import {clamp,ease,lerp,add,mul,sub,mix,unit,TAU,rad} from './sp8-time.js';
export * from './sp8-feed-orbit.js';
export const SACLA={charge:200,width:.72,rate:60,energy:8000};
export const beta=E=>Math.sqrt(1-(.51099895/(.51099895+Math.max(E,0)))**2);
export const gauss=(v,w)=>Math.exp(-4*Math.LN2*(v/w)**2);
export const gate=v=>ease(v,-.61,-.39)*(1-ease(v,.39,.61));
export const chopper=v=>.015*(1-gate(v));
export const rfShift=u=>.2*(Math.cos((-121*rad)+u*TAU*.238)-Math.cos(-121*rad));
export const pulsePeak=(q,d)=>q*.9394372787/d;
export const linError=(v,n)=>{
 // Quadratic RF curvature corrected to leading order by a harmonic.
 const a=n===1?.49:.117,h=n===1?3:4;
 return {raw:1-Math.cos(v*a),cor:(1-Math.cos(h*v*a))/(h*h)};
};
const stacks=[
 [0,4,30,400],[4,16,400,1400],[16,28,1400,3000],
 [28,68,3000,8000]
];
export function energy(x){
 if(x<=gun.anode)return .5*clamp(x/gun.anode);
 if(x<gun.aps[0]-1)return .50-.10*ease(x,1.285,1.521)+.74*ease(x,2.918,3.075)-.14*ease(x,3.43,3.53);
 if(x<13)return 1+17*ease(x,4.68,6.68)+17*ease(x,7.68,9.68)-5*ease(x,10.135,10.725);
 for(const [first,last,start,end]of stacks){
  if(x<modules[first].a)return start;
  if(x>modules[last-1].b)continue;
  let n=0;
  for(let j=first;j<last;j++)for(const q of modules[j].cols)n+=clamp((x-q.a)/q.L);
  return lerp(start,end,n/(2*(last-first)));
 }
 return 8000;
}
const stages=[[0,1000],[1.398,1000],[2.99,218],[3.48,160],[4.68,17],[6.68,10.2],[10.72,9]];
const widths=[[9,3],[3,1.32],[1.32,.72]];
export function lengthAt(x){
 for(let k=1;k<stages.length;k++){
  const [a,d]=stages[k-1],[b,e]=stages[k];
  if(x<=b)return lerp(d,e,ease(x,a,b));
 }
 for(const [j,m]of compressors.entries()){
  const [a,b]=widths[j];
  if(x<=m.b)return lerp(a,b,ease(x,m.a,m.b));
 }
 return .72;
}
export function transfer(c,t,x){
 const i=compressors.indexOf(c),[a,b]=widths[i];
 const delta=(b/a-1)*t*.299792458/c.R;
 return {before:t,delta,after:t+delta*c.R*ease(x,c.a,c.b)/.299792458};
}
export const chargeAt=x=>1000-300*ease(x,gun.aperture,2.61)-500*ease(x,BC1.mid-.12,BC1.mid+.12);
export const slide=(m,x)=>Math.sin(Math.PI*clamp((x-m.a)/(m.b-m.a)))**2;

export function trigger(slot){
 // FRXA01 Fig. 2: one XSBT shot, then opposite excitation with no beam.
 const id=slot===2?8:slot===3?0:slot%2?3:2,blank=id===0;
 const polarity=id===8?1:id===3?0:-1;
 return {slot,id,ms:slot*1000/60,blank,polarity,angle:blank?null:1.5*polarity,E:blank?0:id===8?8000:id===2?7400:7800};
}
export const turnTime=1e3*layout.h/layout.rate;
export const stepDelay=n=>turnTime*n;
export const edgeError=(n,initial=1.884)=>{
 const p=1000/layout.master,t=initial+stepDelay(n);
 return (t-p*Math.round(t/p))*1e3; // ps, wrapped to the nearest SACLA reference edge
};
export const turns=Array.from({length:41},(_,turn)=>({turn,ps:edgeError(turn)}));
const closer=(a,b)=>Math.abs(a.ps)<Math.abs(b.ps)?a:b;
export const selected=turns.reduce(closer);
// Schematic response, not a phase-controller calibration or a jitter measurement.
export const timingResidual=(u)=>selected.ps*Math.cos(TAU*2*u)*Math.exp(-3.7*u);
export function timingState(i,t){
 const j=i===42?Math.round(40*t):i===44?Math.min(40,Math.floor(50*t)):40;
 const current=turns[j],best=turns.slice(0,j+1).reduce(closer);
 const ps=i===45?timingResidual(t):best.ps;
 return {current,best,ps};
}
export const widthTR=x=>.72+.69*ease(x,0,125)+.24*ease(x,305,335)+.41*ease(x,447,477)+.122*ease(x,491,597);
export function eta(x){
 const bell=(z,r)=>Math.abs(z)>r?0:Math.cos(.5*Math.PI*z/r)**2;
 let horizontal=0,vertical=0;
 for(const c of [13.27,40.26,66.54,93.06,118.6])horizontal-=.571*bell(x-c,7.1);
 for(const c of [317,326])horizontal+=1.384*bell(x-c,13.6);
 for(const c of [453.21,464.23])horizontal-=1.834*bell(x-c,11.31);
 horizontal+=1.92*bell(x-583.47,13.44)+.773*bell(x-593,9.61);
 vertical=.338*(bell(x-137.5,4.51)-bell(x-189.61,5.61))-1.8*bell(x-505.12,16.9)+2.02*bell(x-541.51,14.7);
 return [horizontal,vertical];
}
export const profile=x=>.15+.175*ease(x,11,134)+.23*ease(x,303,340)+.08*ease(x,446,480)+.038*ease(x,569,603);
export const packetId=u=>Math.min(5,Math.floor(6*u));
export function rfEnvelope(t){
 const fade=u=>Math.exp(-Math.max(0,u)/1.14);
 const amp=1.54;
 const cavity=t<2?amp*(1-fade(t)):amp*((2-fade(2))*fade(t-2)-1);
 return {cavity,out:cavity-(t<2?1:-1)};
}
export const crest=t=>Math.cos(t*rad);
const top=[-.13,1,.17],roof=[-.22,1,.39],side=[-.19,.18,1],high=[-.27,.75,1],front=[-.66,.37,.83];

const main=[],xs=[];
function push(arr,p,key,x,d,v=high,far=0,z=0,y=0){
 const focus=p.local(x,z,y),direction=unit(p.axis(x,v));
 arr.push({key,id:'feed-'+key,p,x,d,focus,direction,far,z,y});
}

const l=(...a)=>push(main,feedLine,...a),h=(...a)=>push(xs,H,...a);
l('start',0,.164,front);l('cerium',0,.028,front);l('gun',gun.anode,.144,side,.204);
l('ct',.352,.214,side,.58);l('deflect',gun.chopper,.385,roof,.453);
l('slice',gun.aperture,.127,top,.47);l('shb',gun.shb,.61,side,1.22);
l('slow',1.649,.46,high,.702);l('flight',2.487,.228,side,1.33);
l('boost',gun.boost,.513,side,.832);l('lcor',gun.lcor,.274,high,.907);
l('earth',4.305,.34,roof,1.34);l('aps',5.68,.69,side,1.87);
l('port',5.91,.42,roof,.96);l('chirp',9.681,1.23,side,3.12);
l('ccor',10.43,.391,front,1.46);l('batm',gun.batm,.201,high,2.25);
l('arc1',BC1.s[0]+.32,.907,roof,1.71);l('spread1',BC1.s[1],1.41,top,2.04);
l('filter',BC1.mid,.203,top,1.37);l('out1',BC1.b,1.91,roof,3.46);
l('sband',24.73,3.55,side,6.71);l('slope',48.43,4.57,high,15.43);
l('arc2',BC2.s[0]+.26,1.08,roof,2.98);l('shear',BC2.mid,.628,top,8.5);
l('out2',BC2.b,4.88,roof,9.77);
l('choke',66.776,.293,side,3.63);l('sled',67.66,1.25,high,2.31,-.524,.721);
l('cband',84.51,4.68,high,10.55);l('tilt',119.31,5.2,high,20.81);
l('arc3',BC3.s[0]+.24,1.4,roof,2.93);l('disperse',BC3.mid,.571,top,8.85);
l('csr',BC3.s[2]+.4,1.31,roof,2.89);l('out3',BC3.b,4.61,top,8.84);
l('streak',138.12,.953,side,4.32);l('screen',140.58,.367,high,3.59);
l('restore',141.42,.651,high,1.66);l('crest',192.61,6.3,high,25.84);
l('check',mid.mid,.595,top,5.4);l('return',mid.b,2.86,roof,5.61);
l('bank',333.91,8.96,high,54.21);l('clock',346.31,4.28,roof,10.69);
l('gated',377.7,5.1,high,19.34);l('selector',382,2.2,high,5.47);

h('origin',0,2.2);h('choice',1.214,1.228,roof,2.66);
h('split',5.73,.773,top,6.671);h('ct1',8.291,.668,high,2.84);
h('bh',16.63,3.394,top,9.626);h('lengthen',24.43,.461,high,7.132);
h('pair',40.547,8.33,roof,12.643);h('compensate',47.217,2.315,top,8.096);
h('couple',72.373,6.674,roof,19.82);h('quantum',94.14,3.614,high,19.384);
h('finisharc',126.241,14.32,top,27.886);
h('drop',140.82,6.81,side,13.26);h('downhill',163.837,20.23,side,32.76);
h('level',193.274,8.306,side,22.606);
h('offset',209.62,4.36,high,14.21);
h('bpm',227,.397,front,13.45);h('profile',XP[16],.302,[-.936,.26,.292],24.53);
h('size',XP[16],.223,[-.936,.26,.292]);h('release',XP[16]+.73,1.077,high,1.521);
h('transport',284,9.95,high,18.55);h('request',301.78,.367,front,15.86);
h('switch2',306.731,3.62,top,6.047);h('join',333.72,16.972,roof,24.67);
h('legacy',365,21.39,high,28.372);h('fodo',399,11.35,roof,27.228);
h('under',434,35.17,high,43.581);
h('bend',463.851,9.726,top,24.388);h('exit',480.688,.46,front,15.503);
h('up',502.874,9.412,side,18.127);h('vertical',526.21,17.217,side,23.91);
h('flat',553.399,6.47,side,24.684);h('pickup',557.2,.36,[-.48,.39,1],6.33);
h('match',573.461,4.91,top,14.4);h('control',589,.46,front,16.293);
h('finalct',594.83,.39,front,6.91);
h('dc5',597.689,1.765,roof,3.614);h('dc6',599.379,1.268,top,2.315);
h('dc7',600.718,.563,top,2.116);h('entry8',601.707,.257,top,1.767);
h('septum8',602.417,.215,top,1.284);h('wall',602.844,.134,top,.81);
h('injected',603,last.distance,[-.24,1,.52],.407);
xs.at(-1).direction=last.direction;
const route=[...main.slice(1),...xs.slice(1)];
export const feedStages=route.map(({id})=>id),allFeedStages=feedStages;
export const feedEntry={focus:main[0].focus,direction:main[0].direction,distance:main[0].d};
const zoom=(a,b,t)=>a*(b/a)**t;
export function feedState(id,f){
 const i=feedStages.indexOf(id);if(i<0)return null;
 const b=route[i],a=i===0?main[0]:i===main.length-1?xs[0]:route[i-1],{p,key}=b;
 const far=b.far?Math.max(b.d,a.d,b.far):0;
 f=clamp(f);const t=ease(f),rise=far?clamp(.089*Math.log(far/a.d),.063,.453):0,fall=far?clamp(.089*Math.log(far/b.d),.063,.453):0;
 const q=far?ease(f,rise*.94,1-fall*.94):t,x=lerp(a.x,b.x,q);
 const distance=far?zoom(zoom(a.d,far,ease(f,0,rise)),b.d,ease(f,1-fall,1)):zoom(a.d,b.d,t);
 const z=lerp(a.z,b.z,q),y=lerp(a.y,b.y,q);
 const focus=p.local(x,z,y),direction=unit(mix(a.direction,b.direction,t)),point=p.at(x);

 const isTR=p===H,clock=trigger(i===40?packetId(t):2),sync=i===42||i===44||i===45?timingState(i,t):null;
 const E=clock.blank?0:isTR?8000:energy(x),span=isTR?widthTR(x):lengthAt(x),charge=clock.blank?0:isTR?200:chargeAt(x);
 const comp=!isTR&&compressors.find(c=>x>=c.a&&x<=c.b);
 const screen=i===58?ease(t,.1,.32):i===59?1:i===60?1-ease(t,0,.311):0;
 return {stage:id,id,i,idx:0,key,p,q,x,s:x,f,t,distance,focus,direction,point,E,energy:E,beta:beta(E),span,charge,comp,
  heading:p.heading(x),raw:2*t-1,clock,sync,screen};
}
