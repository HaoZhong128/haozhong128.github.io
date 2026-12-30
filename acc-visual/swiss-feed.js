import {feedLine,softLine,hardLine,heater,BC1,BC2,collimator,athosChicane,modDelay,SWITCH,modules,equipment} from './swiss-feed-orbit.js';
import {clamp,ease,lerp,add,mul,sub,mix,unit,TAU,rad} from './swiss-time.js';
export * from './swiss-feed-orbit.js';
export const SwissFEL={rate:100,gap:28,charge:200,common:3150,soft:3150,hard:5800,width:20};
export const velocity=E=>Math.sqrt(1-(.51099895/(.51099895+Math.max(E,0)))**2);
export const current=(q,width)=>q*1000/(Math.sqrt(2*Math.PI)*width);

export const gainMap=modules.map(m=>{
 const n=m.sec.slice(0,3);
 const S=m.type.includes('S-BAND'),X=m.type.includes('X-BAND');
 const gain=n==='SIN'?m.sec==='SINXB01'?-7.5:m.x<14?59.5:52.5:n==='S10'?1780/36:n==='S20'?1050/16:n==='S30'?2650/52:0;
 return {...m,gain,a:m.x-.5*m.L,b:m.x+.5*m.L,freq:S?2.9988:X?11.9952:5.712};
});
export function energy(x,hard=false){
 let E=6*clamp(x/.25);
 for(const m of gainMap)if(hard||m.p!==hardLine)E+=m.gain*clamp((x-m.a)/m.L);
 return E;
}
export const dispersion=(c,x)=>ease(x,c.xs[0],c.xs[1])*(1-ease(x,c.xs[2],c.xs[3]));
export const compression=(c,x)=>.5*(ease(x,c.xs[0],c.xs[1])+ease(x,c.xs[2],c.xs[3]));
export const factor=c=>c===BC1?360/2900:20/360;
export const lengthAt=x=>lerp(2900,360,compression(BC1,x))-340*compression(BC2,x);
export function transform(c,x,dt){
 const delta=dt*(factor(c)-1)*.000299792458/c.r56;
 const shift=delta*c.r56*compression(c,x)/.000299792458;
 return {delta,shift,dt:dt+shift};
}
export const kickers=equipment.filter(m=>m.kind==='MKDC'||m.kind==='MKAC');
export const separator=(ns,x=273)=>{
 const phase=Math.PI*ns/28;
 let ac=0,dc=0;
 for(const m of kickers){
  const u=clamp((x-m.x)/m.L+.5);
  if(m.kind==='MKDC')dc+=.30*u;
  else ac-=.45*u*Math.cos(phase);
 }
 return {ns,phase,dc,ac,total:dc+ac};
};
export const linearizer=(u,x)=>{
 const a=.16*u;
 const coeff=.5*(clamp((x-55.071)/.965)+clamp((x-56.5456)/.965));
 const raw=210*(Math.cos(a)-1);
 return {raw,flat:raw-15*coeff*(Math.cos(a*4)-1),coeff};
};
export const modulation=(u,a=1)=>a*Math.sin(8*Math.PI*u);
export const wake=(u,g=1)=>g*(1-Math.exp(-3*u));
export const chicanes=[heater,BC1,BC2,athosChicane,modDelay,collimator];
const top=[-.13,1,.17],roof=[-.22,1,.39],side=[-.19,.18,1],high=[-.27,.75,1],front=[-.66,.37,.83];
const main=[],second=[],third=[];
function push(arr,p,key,x,d,v=high,far=0,z=0,y=0){
 const focus=p.local(x,z,y),direction=unit(p.axis(x,v));
 arr.push({key,id:'feed-'+key,p,x,d,focus,direction,far,z,y});
}
const l=(...a)=>push(main,feedLine,...a),b=(...a)=>push(second,softLine,...a),c=(...a)=>push(third,hardLine,...a);
l('start',0,.059,front);l('uv',0,.022,side);l('photo',.005,.029,side);
l('cell',.126,.257,side,.398);l('lens',.302,.318,high,.481);
l('image',.632,.229,high,.584);l('laser',1.056,.367,roof,.622);
l('charge',1.879,.242,high,.836);l('gunport',2.205,.944,roof,1.16);
l('pair',3.019,.372,high,1.31);l('s1',4.329,.417,side,1.07);
l('sol',6.088,1.29,roof,1.67);l('s2',12.718,2.46,high,4.78);
l('bam',13.236,.291,high,2.51);l('lhbend',16.22,.619,roof,2.15);
l('heater',17.134,.326,roof,.912);l('thermal',18.357,.661,top,1.43);
l('chirp',24.314,1.45,side,4.68);l('slope',42.582,3.14,high,9.29);
l('harmonic',55.558,.643,high,7.97);l('flat',57.482,1.33,side,1.98);
l('arrive',62.827,.423,high,3.94);l('bc1',67.016,1.12,roof,3.22);
l('slices',73.111,.849,top,4.51);l('jaw',73.498,.147,roof,.922);
l('return',74.338,.876,top,1.08);l('short',80.496,3.12,roof,5.59);
l('thz',80.932,.291,side,3.14);l('streak',84.936,.786,side,3.33);
l('screen',90.469,.272,high,4.26);l('retract',90.469,.281,high);
l('c1',92.178,.311,side,1.34);l('pairc',99.74,2.35,high,5.35);
l('spec',112.674,3.02,top,7.68);l('bank',150.032,6.45,high,18.59);
l('last',183.477,4.94,high,16.87);l('bc2',193.861,1.37,roof,6.93);
l('eta',200.971,1.28,top,5.32);l('foil',201.749,.232,high,1.42);
l('csr',202.774,.852,roof,1.23);l('peak',210.161,3.72,top,6.49);
l('ir',210.58,.255,side,3.76);l('optics',217.35,1.61,high,4.81);
l('linac2',228.698,3.59,roof,6.98);l('twins',249.921,12.98,high,14.23);
l('common',256.299,3.23,high,13.03);l('switch',SWITCH,2.2,high,5.89);
b('start2',SWITCH,2.2);b('ac',265.473,1.22,side,2.24);b('dc',266.079,.487,front,1.23);
b('add',267.305,1.39,side,1.73);b('rise',272.72,.365,side,4.16);
b('wall',274.148,.072,side,1.23);b('bend',274.926,.943,top,1.14);
b('step',289.819,1.93,roof,8.26);b('angle',304.928,2.35,top,8.98);
b('down',307.264,.344,side,2.62);b('level',312.576,.423,side,3.82);
b('turn',327.064,2.31,top,7.86);b('ecol',333.368,.399,roof,4.42);
b('parallel',338.694,5.85,roof,6.55);b('u200',341.728,1.29,high,5.88);
b('wake',345.115,.328,side,2.28);b('cross',346.972,.798,roof,1.53);
b('trim',365.998,2.72,high,11.58);b('plates',375.146,2.47,high,5.97);
b('permit',384.225,1.21,roof,5.8);b('slip',406.935,2.63,top,12.1);
b('restore',411.586,3.65,roof,4.4);b('mod',414.934,.839,high,3.77);
b('delay',417.827,.812,top,2.57);b('athos',softLine.hi,2.2,high,2.42);
c('start3',SWITCH,2.2);c('first',265.489,1.22,side,2.28);
c('cancel',267.304,1.75,high,2.17);c('bore',274.151,.068,side,4.81);
c('pass',275.113,.912,roof,1.12);c('separate',292.65,4.78,top,9.3);
c('linac3',296.378,.626,high,4.91);c('gain',348.47,7.58,high,24.79);
c('clean',367.962,.383,high,11.72);c('full',412.918,4.47,high,22.15);
c('tds',416.732,2.96,side,4.52);c('hcorr',423.896,.467,roof,5.21);
c('vcorr',425.746,.563,side,1.62);c('sync',450.599,.409,high,13.15);
c('split',454.37,1.33,top,2.92);c('spread',460.621,2.06,roof,4.67);
c('cut',464.381,.442,top,2.83);c('chrom',465.316,.429,roof,1.14);
c('close',468.632,2.57,top,3.13);c('zero',474.385,3.01,roof,4.97);
c('count',482.949,.31,high,5.95);c('match',495.042,1.52,high,7.74);
c('aramis',hardLine.hi,2.2,high,7.53);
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
 const kick=separator(idx===3?0:28,x);
 const comp=chicanes.find(c=>x>=c.a&&x<=c.b&&c.p===p);
 return {stage:id,id,i,j,idx,key,p,q,x,s:x,f,t,distance,focus,direction,point,E,energy:E,beta:velocity(E),span,
  charge:SwissFEL.charge,peak:current(SwissFEL.charge,span),comp,kick,heading:p.heading(x),delay:kick.ns};
}
