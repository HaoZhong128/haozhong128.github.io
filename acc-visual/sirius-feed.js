import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,feedEnd as last,center,tsShot,section,exitS,kickS,injS,layout} from './sirius-feed-orbit.js';
import {add,sub,mul,unit,mix,lerp,ease,clamp,TAU,rad} from './sirius-time.js';
export {feedLine,feedLBT,feedBooster,feedTR,feedEnd,gunPort,center,layout} from './sirius-feed-orbit.js';
const floorView=[-.23,.204,1],top=[-.22,1,.2],high=[-.27,.77,1],angled=[-.55,.434,1],face=[-.96,.176,.27];
export const gun={grid:.0022,gap:.057,hv:.09,shb:.60,bun:2.10,begin:1.4,finish:2.82};
export const SR={period:1e3/layout.rfHz,rev:layout.h/layout.rfHz,hSI:864,hBO:828,initial:150,final:3000,rise:300,cycle:500};
export const beta=E=>Math.sqrt(Math.max(0,1-(.51099895/(E+.51099895))**2));
export function energy(x){
 let en=gun.hv*clamp((x-gun.grid)/(gun.gap-gun.grid));
 en+=(3-gun.hv)*clamp((x-gun.begin)/(gun.finish-gun.begin));
 for(const a of section)en+=(a.finish-a.start)*clamp((x-a.a)/(a.b-a.a));
 return en;
}
export const gate=v=>ease(v,-.58,-.41)*(1-ease(v,.41,.58));
// The release-time distribution integrates the finite edges of the LI gate.
const gateTable=Array.from({length:1101},(_,j)=>gate(-.69+1.38*j/1100));
for(let j=1;j<gateTable.length;j++)gateTable[j]+=gateTable[j-1];
export const emitted=v=>gateTable[Math.round(clamp((v+.69)/1.38)*1100)]/gateTable.at(-1);
export const admitted=Array.from({length:330},(_,j)=>-.69+1.38*gateTable.findIndex(q=>q>=(j+.5)/330*gateTable.at(-1))/1100);
export function sourceParticle(s,j){
 const u=j/329,d=admitted[j];
 if(s.i===1&&d>s.delay)return null;
 const launch=gun.grid+.008*((s.i===1?s.delay-d:.69-d)/1.38)**2;
 const slice=.78*(u-.5),span=.299792458*beta(.09)*slice;
 if(s.i===1)return launch;
 if(s.i===2)return lerp(launch,gun.gap-.084*span,s.q);
 if(s.i===3)return s.x-lerp(.084,1,s.q)*span;
 return s.x-.299792458*s.beta*bunch(slice,s.x);
}
export const current=v=>Math.exp(-.5*(v/.226)**2);
const integral=Array.from({length:401},(_,j)=>current(j/200-1));
for(let j=1;j<integral.length;j++)integral[j]+=integral[j-1];
export const charge=v=>integral[Math.round(400*clamp((v+1)/2))]/integral.at(-1);
export const modulation=v=>.011*Math.sin(TAU*v/SR.period);
export function bunch(t,x){
 const dt=clamp(x-gun.shb,0,gun.begin-gun.shb)/.299792458*(1/beta(.09+modulation(t))-1/beta(.09));
 return (t+dt)*(1-.764*ease(x,gun.begin,gun.finish));
}
export const durationAt=x=>(bunch(.39,x)-bunch(-.39,x))*1000;
export const dispersion=v=>.574*ease(v,-.45,2.78)*(1-ease(v,3.95,15.33));
export const horizontal=(v,d)=>dispersion(v)*d;
export const betaWave=(s,h=1)=>1+h*.45*Math.cos(TAU*(s-.84)/9.936);
export const injX=v=>v>=injS?0:layout.injection+layout.injTilt*v-(layout.injection+layout.injTilt*injS)*(v/injS)**2;
const ek0=layout.extraction/(exitS-kickS),ek1=layout.extTilt-ek0;
export const outX=v=>v<=kickS?0:(v-kickS)*(ek0+ek1*((v-kickS)/(exitS-kickS)-1));
export const eRamp=t=>150+2850*ease(t,0,SR.rise);
export const loss=E=>88.46*(E/1000)**4/(1.152*50/TAU);
export const voltage=E=>Math.min(950,150+1.525*(loss(E)-loss(150)));
export const rigidity=E=>E/299.792458;
export const field=(E,dx=0)=>rigidity(E)*TAU/(50*1.152)*(1-.82*dx);
export const phase=(v,n)=>Math.cos(TAU*v*(n%1))*Math.exp(-v/243);
export const crossing=v=>.110-.166*ease(v,-2.65,.06);
export const tunes=v=>{
 const d=crossing(v),gap=Math.hypot(d,.006);
 return [.204+(d+gap)/2,.204+(d-gap)/2];
};
export function exchange(v){
 const p=.70*ease(v,-1.82,-.30),u=p/.70;
 return {fraction:p,h:Math.sqrt(1-(1-1/2.25)*u),v:Math.sqrt(.032+.895*u)};
}
export const deltaS=v=>{const q=exchange(v);return [.372*q.h,.328*q.v]};
// Fixed, independent synthetic transverse coordinates, in units of their own rms.
function cloudAxis(a,b){
 const v=Array.from({length:364},(_,j)=>Math.sqrt(-2*Math.log((j+.5)/364))*Math.sin(j*a+b));
 const m=v.reduce((q,x)=>q+x,0)/v.length;
 const rms=Math.sqrt(v.reduce((q,x)=>q+(x-m)**2,0)/v.length);
 return v.map(x=>(x-m)/rms);
}
const Haxis=cloudAxis(2.4,.1),Vaxis=cloudAxis(2.4,Math.PI/2+.1);
export function shot(v){
 const [h,y]=deltaS(v);
 const points=Haxis.map((x,i)=>[x*h,Vaxis[i]*y]);
 const rms=[0,1].map(j=>Math.sqrt(points.reduce((p,a)=>p+a[j]**2,0)/points.length));
 return {points,rms,v};
}
export const scans=Array.from({length:17},(_,k)=>shot(-3+3*k/16));
export const powerStep=t=>2850*6*clamp(t/SR.rise)*(1-clamp(t/SR.rise))/SR.rise*SR.rev;
export const rfSlip=(n)=>((layout.h*n)%layout.arrival);
const route=[];
function set(p,key,x,d,v=high,far=0,wide=false){
 route.push({p,key,x,d,dir:wide?unit([-.14,1,.51]):unit(p.axis(x,v)),far,wide});
}
const l=(...a)=>set(L,...a),b=(...a)=>set(B,...a),r=(...a)=>set(R,...a),h=(...a)=>set(H,...a);
const emitter=[.119,.311,1];
l('start',0,.178,emitter);
l('filament',0,.032,emitter);
l('pulse',gun.grid,.023,emitter);
l('anode',gun.gap,.154,floorView,.17);
l('first',.20,.23,high,.405);
l('sub',.60,.346,angled,.865);
l('clock',.79,.328,floorView,.663);
l('lens',1.379,.554,high,1.36);
l('capture',2.10,.432,floorView,1.56);
l('slice',2.71,.363,angled,1.29);
l('solenoid',4.02,.628,high,2.2);
l('cells',4.368,.287,floorView,.895);
l('acc1',section[0].b,1.24,high,2.63);
l('acc2',section[1].b,2.81,high,5.5);
l('triplet',9.996,.614,top,1.35);
l('acc3',section[2].b,1.82,high,5.75);
l('acc4',section[3].b,2.05,high,5.57);
l('match',17.497,.65,top,1.32);
l('charge',17.924,.247,angled,.784);
l('spect',L.C,.968,top,1.35);
b('bpm1',.824,.287,angled,1.78);
b('waist',1.573,.664,high,1.48);
b('slith',2.6315,.193,top,2.19);
b('slitv',3.427,.21,floorView,1.61);
b('negative',4.117,1.13,top,1.58);
b('firstpair',5.49,1.48,high,2.32);
b('match2',11.802,2.05,high,9.28);
b('positive',13.022,1.32,top,2.68);
b('final',16.562,2.06,top,5.47);
b('pulsewidth',17.623,.285,angled,1.98);
b('skew',18.746,.269,high,1.94);
b('separate',B.C,.237,top,1.22);
r('inject',1.18,.51,top,2.15);
r('kicker',injS,.424,high,1.29);
r('onaxis',3.54,2.88,high,3.6);
r('combined',6.118,2.19,top,4.7);
r('gradient',6.64,.711,angled,2.18);
r('sext',10.78,.413,high,6.7);
r('noise',12.882,.478,high,3.54);
r('focus',15.17,.717,top,4.17);
r('period',25.81,11.33,top,17.56);
r('pickup',32.583,.53,high,14.27);
r('petra',layout.rf,1.841,high,16.61);
r('rf',layout.rf+.326,.635,floorView,1.94);
r('double',R.C+layout.rf+.326,312,high,319,true);
r('boost',4*R.C+layout.rf,312,high,0,true);
r('monitor',341.21,.749,angled,362);
r('finalramp',2*R.C+341.21,312,high,348,true);
r('coupling',452.351,.713,high,356);
r('cross',452.359,.143,face,.41);
r('exchange',452.424,.081,face);
r('accept',457.13,.124,face,8.52);
r('extract',kickS,.529,high,17.48);
r('arc',473.098,2.383,top,7.16);
r('edge',exitS,.193,top,4.67);
h('thin',.5773,.864,top,1.32);
h('thick',1.4046,1.357,high,1.91);
h('ict',3.128,.298,angled,2.86);
h('screen',H.devices.find(m=>m.name==='Scrn'&&m.k===0).s,.063,[-1,.025,0],1.36);
h('next',6.398,.508,high,1.13);
h('b1',8.39563,2.11,top,3.61);
h('b2',12.8392,2.385,top,6.38);
h('b3',19.50384,2.796,top,9.47);
h('sync',23.101,.437,high,6.19);
h('pairs',25.316,1.48,top,3.32);
h('second',26.14333,.908,top,1.67);
h('septum',26.712,.271,top,1.04);
h('arrival',H.C,last.distance,[-.24,1,.52],.391);route.at(-1).dir=last.direction;
export const feedStages=route.slice(1).map(m=>'feed-'+m.key),allFeedStages=feedStages;
export const feedEntry={focus:L.at(0),distance:route[0].d,direction:route[0].dir};
const zoom=(x,y,t)=>x*(y/x)**t;
export function feedState(id,f){
 const i=feedStages.indexOf(id);if(i<0)return null;
 const a=route[i],b=route[i+1],p=b.p;
 f=clamp(f);const t=ease(f),far=b.far;
 const up=b.key==='screen'?.20:far?clamp(.087*Math.log(far/a.d),.077,.492):0,down=b.key==='screen'?.46:far?clamp(.087*Math.log(far/b.d),.077,.492):0;
 // Complete the move before the first exposure. Compare all shots at
 // identical magnification, looking down the beam at the tilted screen.
 const travel=b.key==='screen'?ease(f,0,.64):f;
 const q=far?ease(travel,.94*up,1-.94*down):t;
 const distance=far?zoom(zoom(a.d,far,ease(travel,0,up)),b.d,ease(travel,1-down,1)):zoom(a.d,b.d,q);
 let u=a.p===p?a.x:0;
 if(p===R&&u>b.x)u=R.wrap(u);
 const x=lerp(u,b.x,q);
 const off=p===R?x<injS?injX(x):x>=kickS&&x<=exitS&&i>=51?outX(x):0:0;
 const point=p===H?tsShot(x):p.local(x,off);
 const focus=b.wide?mix(a.wide?center:p.at(u),center,q):a.wide?mix(center,p.at(b.x),q):point;
 const direction=unit(mix(a.dir,b.dir,ease(travel)));
 const dtime=i===47?-3+.7*t:i===48?-2.3+1.38*t:i===49?-.92+.72*t:i===50?-.2+.2*t:i>50?0:-3;
 const elapsed=i===44?179*t:i===45?179:i===46?179+118*t:i>46?SR.rise+dtime:0;
 const E=p===L?energy(x):eRamp(elapsed),wide=R.wrap(x),scanIndex=i===57?Math.round(16*ease(f,.65,.988)):16;
 const shotNow=scans[scanIndex],step=powerStep(elapsed),need=loss(E)+step;
 return {id,f,i,p,key:b.key,stage:id,x,s:x,wide,t,q,point,off,focus,direction,distance,E,energy:E,
  beta:beta(E),span:durationAt(p===L?x:L.C),elapsed,dtime,ex:exchange(dtime),scanIndex,shot:shotNow,step,need,
  voltage:voltage(E),loss:loss(E),field:field(E),delay:1.38*(t-.5),heading:p.heading(x)};
}
