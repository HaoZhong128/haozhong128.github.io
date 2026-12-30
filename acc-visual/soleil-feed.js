import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,feedEnd as last,center,gun,exitS,kickS,injS,injX,layout,bump,h0,hLimit} from './soleil-feed-orbit.js';
import {add,sub,mul,unit,mix,lerp,ease,clamp,TAU,rad} from './soleil-time.js';
export * from './soleil-feed-orbit.js';
const slSide=[-.28,.24,1],top=[-.22,1,.2],high=[-.27,.77,1],angled=[-.55,.434,1],face=[-.94,.31,.31];
export const beta=E=>Math.sqrt(Math.max(0,1-(.51099895/(E+.51099895))**2));

export const gate=u=>ease(u,-1.19,-.81)*(1-ease(u,.81,1.19));
export const bunchTrain=u=>gate((u-layout.period*Math.round(u/layout.period))/.7);
export const energy=x=>.09*clamp((x-gun.grid)/(gun.gap-gun.grid))+
 14.91*clamp((x-gun.b1)/gun.l1)+41*clamp((x-gun.c1)/gun.len)+44*clamp((x-gun.c2)/gun.len);
export const modulation=t=>.004*Math.sin(TAU*t*layout.phase);
export const bunch=(t,x)=>{
 const flight=clamp(x-gun.pb,0,gun.b1-gun.pb)/.299792458;
 return (t+flight*(1/beta(.09+modulation(t))-1/beta(.09)))*(1-.82*ease(x,gun.b1,gun.b1+gun.l1));
};
export const width=x=>1000*(bunch(.06,x)-bunch(-.06,x));
export const dispersive=x=>.641*ease(x,7.51,10.3)*(1-ease(x,10.692,16.982));
export const loadWidth=t=>lerp(3.75,.77,t);
export const droop=(v,t)=>loadWidth(t)*(.5-v);
export const timing=v=>ease(v,-117,0)*(1-ease(v,300,477));
export const exBump=x=>-.0129*ease(x,bump[0],85.496)*(1-ease(x,85.496,bump[2]));
export const outX=x=>{
 const d=exitS-kickS,u=clamp((x-kickS)/d);
 return -.019*ease(u)-.0015*d*u*(1-u)**2+.0021*d*u*u*(1-u);
};
export const loss=E=>409*(E/2750)**4;
export const voltage=E=>200+700*clamp((E-100)/2650);
export const field=E=>E/299.792458*(10*rad/2.16);
export const rise=1000/6,eRamp=v=>100+1325*(1-Math.cos(Math.PI*clamp(v/rise)));
export const turns=v=>Math.round(v*1e-3*.299792458e9/R.C);
export const signal=(v,q=.60)=>Math.exp(-v/8.4)*Math.cos(TAU*q*v);
// Sample one real BPM once per turn. The two sidebands cannot select a tune by themselves.
export function spectrum(q,n=40){
 let real=0,imag=0,norm=0;
 for(let j=0;j<n;j++){
  const sample=signal(j);
  real+=sample*Math.cos(TAU*q*j);imag-=sample*Math.sin(TAU*q*j);
  norm+=Math.exp(-j/8.4);
 }
 return (real*real+imag*imag)*4/(norm*norm);
}
export const turnNs=R.C/.299792458,trainSize=Math.round(layout.pulse/layout.period);
export const chargePerSlot=8/trainSize;
export const rampState=ms=>{
 const t=clamp(ms/rise),v=eRamp(ms),slope=1325*Math.PI/rise*Math.sin(Math.PI*t);
 const kinetic=slope*turnNs*.001,required=loss(v)+kinetic;
 return {slope,kinetic,required,eddy:Math.sin(Math.PI*t),phase:Math.PI-Math.asin(required/voltage(v))};
};
// A fixed synthetic shot cloud. Center it and calibrate both coordinates to unit rms.
const cloud=Array.from({length:404},(_,j)=>{
 const r=Math.sqrt(-2*Math.log((j+.5)/404));
 return [r*Math.sin(2.4*j),r*Math.cos(2.4*j)];
});
for(const k of [0,1]){
 const mean=cloud.reduce((s,v)=>s+v[k],0)/cloud.length;
 const rms=Math.sqrt(cloud.reduce((s,v)=>s+(v[k]-mean)**2,0)/cloud.length);
 for(const p of cloud)p[k]=(p[k]-mean)/rms;
}
export const lensWidth=u=>Math.hypot(.352,1.35*u-.19);
export const screenPoints=u=>cloud.map(([x,y])=>[x*lensWidth(u),y*.66]);

export const orbitError=(n,t)=>6*Math.cos(TAU*n/11.7)*(.66+.34*Math.sin(n))*(1-.66*t);
export const secondary=s=>.36*ease(s,8.71,13.1)*(1-ease(s,14.2,21.64))+.48*ease(s,25.56,28.11)*(1-ease(s,29.2,36.5));
const route=[];
function set(p,key,x,d,v=high,far=0,wide=false){
 route.push({p,key,x,d,dir:wide?unit([-.14,1,.51]):unit(p.axis(x,v)),far,wide});
}
const l=(...a)=>set(L,...a),b=(...a)=>set(B,...a),r=(...a)=>set(R,...a),h=(...a)=>set(H,...a);
const cathodeFace=[.124,.32,1];
l('start',0,.027,cathodeFace);

l('surface',.0008,.022,cathodeFace);
l('grid',gun.grid,.022,cathodeFace);
l('anode',gun.gap,.194,slSide,.252);
l('pump',.151,.319,high,.427);
l('clean',gun.clean,.236,top,.58);
l('reject',gun.coll,.182,top,.458);
l('train',.594,.386,high,.518);
l('rf',gun.pb,.341,high,.596);
l('velocity',1.123,.297,slSide,.68);
l('catch',gun.b1,.316,slSide,.551);
l('standing',1.837,.587,high,1.331);
l('energy',2.304,.634,high,1.14);
l('glaser',2.642,.39,high,.729);
l('power',gun.c1+.046,.742,high,1.32);
l('phase',3.236,.392,slSide,.821);
l('s1',gun.c1+gun.len,4.968,high,6.884);
l('fct',7.569,.243,angled,.978);
l('triplet',8.409,1.277,high,1.982);
l('loading',gun.c2+.037,.921,high,1.739);
l('fill',10.146,1.266,high,1.384);
l('s2',gun.end,4.99,high,6.33);
l('pulse',14.375,.423,angled,1.119);
l('end',L.C,1.582,high,2.79);
b('initial',1.744,.817,high,2.83);
b('quartet',6.39815,2.413,high,6.59);
b('divide',7.854,1.683,top,3.75);
b('coll',10.31563,.297,top,3.89);
b('slit',10.31563,.174,top);
b('q56',12.04374,1.738,high,2.399);
b('second',12.763,1.071,top,1.934);
b('last',13.533,.561,high,1.525);
b('ecr',16.402,.429,high,4.128);
b('firstsept',B.C,.272,top,1.583);
r('shared',.2,.375,top,2.424);
r('kickin',injS,.324,top,2.421);
r('fall',2.186,.675,high,1.149);
r('button',4.10955,.464,high,3.035);
r('bend',6.633,2.95,top,4.232);
r('missing',9.877,4.296,high,5.524);
r('fodo',14.439,1.046,high,5.643);
r('sext',14.757,.408,high,.847);
r('bpm',17.64775,.395,angled,3.931);
r('tunes',31.88595,.434,angled,13.86);
r('lattice',62.5839,12.223,top,26.4);
r('rfbo',layout.rf,1.997,high,7.896);
r('harmonic',R.C+layout.rf,107,high,112,true);
r('ramp',R.C*4+layout.rf,107,high,0,true);
r('eddy',73.079,2.062,top,111);
r('top',R.C*3+73.079,107,high,111,true);
r('prepare',kickS,10.252,top,110);
r('fast',kickS,.424,high,10.353);
r('bumped',85.6292,.638,high,8.491);
r('gap',exitS,.173,top,1.214);
h('passive',.3,.289,top,.597);
h('beside',2.956,.364,top,3.472);
h('active',h0,1.253,top,2.224);
h('steer',h0+2.275,.826,high,3.208);
h('entrant',h0+5.13,.812,high,4.372);
h('h1',h0+9.841,1.977,top,5.571);
h('screen',h0+12.252435,.238,face,3.675);
h('scan',h0+12.252435,.167,face);
h('retract',h0+12.669,.554,high,.824);
h('h2',h0+16.544,2.586,top,4.861);
h('mid',h0+18.829,1.462,high,4.117);
h('flight',h0+24.03318,.459,angled,5.912);
h('h34',h0+29.124,3.852,top,6.574);
h('endmatch',h0+33.38589,1.21,high,5.472);
h('final',h0+37.60589,.389,angled,6.156);
h('pre1',h0+39.914,1.121,top,3.09);
h('pre2',h0+40.513,.764,top,1.218);
h('shield',hLimit-.60,.232,top,1.337);
h('induce',hLimit-.294,.144,top,.558);
h('endfoil',hLimit,last.distance,[-.24,1,.52],.568);route.at(-1).dir=last.direction;
export const feedStages=route.slice(1).map(m=>'feed-'+m.key),allFeedStages=feedStages;
export const feedEntry={focus:L.at(0),distance:route[0].d,direction:route[0].dir};
const zoom=(x,y,t)=>x*(y/x)**t;
export function feedState(id,f){
 const i=feedStages.indexOf(id);if(i<0)return null;
 const a=route[i],b=route[i+1],p=b.p;
 f=clamp(f);const t=ease(f),far=b.far?Math.max(b.far,a.d,b.d):0;
 const up=far?clamp(.098*Math.log(far/a.d),.077,.492):0,down=far?clamp(.098*Math.log(far/b.d),.077,.492):0;
 const q=far?ease(f,.94*up,1-.94*down):t;
 const distance=far?zoom(zoom(a.d,far,ease(f,0,up)),b.d,ease(f,1-down,1)):zoom(a.d,b.d,q);

 let u=a.p===p?a.x:p===R?layout.inS:0;
 if(p===R&&u>b.x)u%=R.C;
 const x=lerp(u,b.x,q);

 const off=p===R?(x<injS?injX(x):x>=kickS&&x<=exitS&&i>=50?outX(x):0):0;
 const point=p.local(x,off);
 const focus=b.wide?mix(a.wide?center:p.at(u),center,q):a.wide?mix(center,p.at(b.x),q):point;
 const direction=unit(mix(a.dir,b.dir,t));
 const elapsed=i<46?0:i===46?rise*.42*t:i===47?rise*(.42+.16*t):i===48?rise*(.58+.42*t):rise;
 const E=p===L?energy(x):eRamp(elapsed);
 const screen=i===59?ease(t,.03,.38):i===60?1:i===61?1-ease(t,0,.32):0;
 const comp=i<19?0:i===19?t:1;
 const ramp=rampState(elapsed),kex=i===49?0:i===50?ease(f,0,.54):1;
 const lens=i<60?-1:i===60?.125*Math.round(16*t)-1:1;
 const orbitSample=11+Math.round(28*t);
 const trigger=i===35||i===45?turnNs*t:0;
 return {id,f,i,p,ramp,kex,lens,orbitSample,trigger,key:b.key,stage:id,x,s:x,t,q,point,off,focus,direction,distance,E,energy:E,beta:beta(E),
  span:width(p===L?x:L.C),elapsed,comp,screen,voltage:voltage(E),loss:loss(E),field:field(E),
  delay:3.8*(t-.5),heading:p.heading(x)};
}
