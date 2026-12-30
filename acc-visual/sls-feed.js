import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,feedEnd as last,center,gun,exitS,kickS,injS,layout,kickerAngle,injectorAim,hLimit} from './sls-feed-orbit.js';
import {add,sub,mul,unit,mix,lerp,ease,clamp,TAU,rad} from './sls-time.js';
export * from './sls-feed-orbit.js';
const slSide=[-.28,.24,1],top=[-.22,1,.2],high=[-.27,.77,1],angled=[-.55,.434,1],face=[-.94,.31,.31];
export const beta=E=>Math.sqrt(Math.max(0,1-(.51099895/(E+.51099895))**2));
export const gate=v=>Math.exp(-4*Math.log(2)*(v/120)**2);
export const energy=x=>.09*clamp((x-gun.grid)/(gun.gap-gun.grid))+
 .21*clamp((x-gun.b1)/gun.l1)+2.7*clamp((x-gun.b2)/gun.l2)+
 47*clamp((x-gun.c1)/gun.len)+50*clamp((x-gun.c2)/gun.len);
export const modulation=t=>.009*Math.sin(TAU*t/2000);
export const bunch=(t,x)=>{
 const flight=clamp(x-gun.shb,0,gun.b1-gun.shb)/.000299792458;
 return (t+flight*(1/beta(.09+modulation(t))-1/beta(.09)))*
  (1-.62*ease(x,gun.b1,gun.b2))*(1-.81*ease(x,gun.b2,gun.b2+gun.l2));
};
export const width=x=>bunch(60,x)-bunch(-60,x);
export const dispersive=x=>.64*ease(x,1.46,6.23)*(1-ease(x,7.16,15.23));
export const injX=x=>Math.max(0,injectorAim*(x-injS));
export const outX=x=>{
 const d=exitS-kickS,t=clamp((x-kickS)/d);
 return layout.exOffset*ease(t)-kickerAngle*d*t*(1-t)**2+.0072932*d*t*t*(1-t);
};
export const loss=E=>233*(E/2400)**4;
export const voltage=E=>145+355*clamp((E-100)/2600);
export const field=(E,bf=false)=>E/299.792458*(bf?layout.BFdeg/layout.BF:layout.BDdeg/layout.BD)*rad;
export const rise=1000/6,eRamp=v=>100+1300*(1-Math.cos(Math.PI*clamp(v/rise)));
export const gain=v=>2600*Math.PI/(2*rise)*Math.sin(Math.PI*clamp(v/rise))*R.C/.299792458*.001;
export const exchange=v=>({x:lerp(14,4.8,v),y:lerp(1.1,11.3,v)});
export const eta=x=>.25*(1-ease(x,2.47,6.005))+1.15*ease(x,10.902,15.89)*(1-ease(x,16.3,22.5));
export const imageWidth=(m,eps=4.8,b=26)=>Math.sqrt(m*m*.94**2+eps*b*.001);
export const scan=u=>Math.sqrt(.126**2+(.61*u-.133)**2);
export const plane=x=>x-18.812;
export const ctl=v=>[.46*(1-v),-.124*(1-v)];
// Samples represent three independent normalized coordinates. Orthogonalise
// a fixed synthetic ensemble so the screen rms agrees with the projected moments.
const basis=[];
for(let k=0;k<3;k++){
 const v=Array.from({length:397},(_,j)=>Math.sqrt(-2*Math.log((j+.5)/397))*Math.sin(j*[2.4,1.923,2.712][k]));
 const mean=v.reduce((a,b)=>a+b,0)/397;
 for(let j=0;j<v.length;j++)v[j]-=mean;
 for(const axis of basis){
  const dot=v.reduce((a,b,j)=>a+b*axis[j],0)/397;
  for(let j=0;j<v.length;j++)v[j]-=dot*axis[j];
 }
 const rms=Math.sqrt(v.reduce((a,b)=>a+b*b,0)/397);
 basis.push(v.map(p=>p/rms));
}
export function screenShot(q,setting=-1,dispersion=1.15,spread=.94){
 const [b,y,e]=basis;
 return b.map((z,j)=>[q?imageWidth(0)*z+dispersion*spread*e[j]:scan(setting)*z,(q?.29:.27+.107*setting)*y[j],e[j]]);
}
export function analyse(shot,dispersion=1.15){
 const moment=shot.reduce((v,p)=>v+p[0]**2,0)/shot.length;
 return {width:Math.sqrt(moment),spread:Math.sqrt(Math.max(0,moment-imageWidth(0)**2))/dispersion};
}
const scrm2=analyse(screenShot(1));
export const total=v=>gain(v)+loss(eRamp(v));
const route=[];
function set(p,key,x,d,v=high,far=0,wide=false){
 route.push({p,key,x,d,dir:wide?unit([-.14,1,.51]):unit(p.axis(x,v)),far,wide});
}
const l=(...a)=>set(L,...a),b=(...a)=>set(B,...a),r=(...a)=>set(R,...a),h=(...a)=>set(H,...a);
const cathodeFace=[.124,.32,1];
l('start',0,.027,cathodeFace);
l('heater',.00074,.021,cathodeFace);
l('driver',gun.grid,.017,cathodeFace);
l('pull',gun.gap,.238,slSide,.254);
l('pickup',gun.wcm,.183,angled);
l('sub',gun.shb,.538,high,.713);
l('catch',gun.b1,.269,slSide,.524);
l('tw1',gun.b1+gun.l1,.221,slSide);
l('tw2',gun.b2+.024,.354,slSide,.512);
l('twphase',gun.b2+gun.l2,.924,high,1.14);
l('sat',gun.ict,.495,high,.75);
l('cell',gun.c1+.152,.318,slSide,.478);
l('lens',gun.c1+.804,.831,angled,1.09);
l('ac1',gun.c1+gun.len,6.39,high,8.06);
l('triplet',8.215,1.458,high,2.35);
l('ac2',gun.c2+.18,.541,slSide,1.98);
l('exit',gun.end,4.54,high,7.51);
l('charge',gun.ict2,.242,angled,1.42);
l('profile',L.C,.971,high,1.13);
b('qa',1.102,1.94,high,1.953);
b('fork',1.956,1.753,top,3.49);
b('disp',4.669,1.831,top,4.35);
b('cut',6.895,.362,top,3.78);
b('return',8.897,1.839,top,3.04);
b('achromat',11.283,2.031,high,3.97);
b('qi',13.99,.918,high,4.051);
b('before',14.601,.293,angled,1.27);
b('yin',B.C,.342,top,2.22);
r('capture',.593,.487,top,2.77);
r('close',injS,.412,high,1.042);
r('qf',3.81,2.472,high,4.22);
r('defocus',6.78,2.377,top,5.12);
r('focus',9.222,1.578,high,3.28);
r('sext',12.583,.65,high,4.02);
r('steer',15.688,.583,high,4.68);
r('sector',42.931,18.85,top,31.52);
r('mono',90,1.97,high,38.41);
r('phase',90.32,.817,slSide,1.66);
r('first',360.32,171,high,184,true);
r('swing',R.C*4+90.32,171,high,0,true);
r('integral',180,.842,angled,175);
r('full',R.C*3+180,171,high,180,true);
r('exchange',235.061,.079,face,176);
r('kick',kickS,.616,high,10.95);
r('bf',246.209,1.924,top,3.412);
r('bd',exitS,.183,top,3.362);
h('yex',1.416,.385,top,2.23);
h('bpm',3.49,.375,angled,3.421);
h('bend',6.329,1.884,top,4.078);
h('null',7.961,.442,angled,3.17);
h('qb',9.197,.317,high,2.351);
h('screen',10.537,.041,face,2.532);
h('waist',10.537,.022,face);
h('clear',10.835,.432,high,.787);
h('pair',13.43,3.839,top,4.606);
h('energy',15.89,.062,face,4.748);
h('spread',15.89,.038,face);
h('withdraw',16.492,.639,high,1.614);
h('qc',17.951,2.408,high,2.79);
h('angle',20.117,2.845,top,3.49);
h('correct',20.793,.61,high,1.785);
h('pm',hLimit-.634,.848,top,1.424);
h('trim',hLimit-.350,.454,top,.854);
h('witness',hLimit,.163,top,.873);
h('shared',hLimit+1.292,.641,top,2.136);
h('shield',H.C-.296,.109,top,.781);
h('foil',H.C-.154,.078,top,.271);
h('through',H.C,last.distance,[-.24,1,.52],.324);route.at(-1).dir=last.direction;
export const feedStages=route.slice(1).map(m=>'feed-'+m.key),allFeedStages=feedStages;
export const feedEntry={focus:L.at(0),distance:route[0].d,direction:route[0].dir};
const zoom=(x,y,t)=>x*(y/x)**t;
export function feedState(id,f){
 const i=feedStages.indexOf(id);if(i<0)return null;
 const a=route[i],b=route[i+1],p=b.p;
 f=clamp(f);const t=ease(f),far=b.far?Math.max(b.far,a.d,b.d):0;
 const up=far?clamp(.098*Math.log(far/a.d),.077,.492):0,down=far?clamp(.098*Math.log(far/b.d),.077,.492):0;
 const q=far?ease(f,.94*up,1-.94*down):t;
 const distance=i===41?zoom(a.d,b.d,ease(f,0,.63)):far?zoom(zoom(a.d,far,ease(f,0,up)),b.d,ease(f,1-down,1)):zoom(a.d,b.d,q);

 let u=a.p===p?a.x:p===R?layout.inS:0;
 if(p===R&&u>b.x)u%=R.C;
 const x=lerp(u,b.x,i===41?ease(f,0,.12):q);
 const off=p===R?(x<injS?injX(x):x>=kickS&&x<=exitS&&i>=42?outX(x):0):0;
 const point=p.local(x,off);
 const focus=b.wide?mix(a.wide?center:p.at(u),center,q):a.wide?mix(center,p.at(b.x),i===41?ease(f,0,.12):q):point;
 const direction=unit(mix(a.dir,b.dir,t));
 const elapsed=i<38?0:i===38?rise*.52*t:i===39?rise*.52:i===40?rise*(.52+.48*t):rise;
 const E=p===L?energy(x):eRamp(elapsed);
 const swap=i<41?0:i===41?ease(f,.61,.975):1,ex=exchange(swap);
 const rfPhase=Math.PI*(2*t-1),work=voltage(E)*Math.cos(rfPhase);
 const lens=i<51?-1:i===51?Math.round(16*t)/8-1:1;
 const signal=i===55?1-ease(t):1;
 const screen=i===50?ease(t,.03,.40):i===51?1:i===52?1-ease(t,0,.32):i===54?ease(t,.03,.43):i===55?1:i===56?1-ease(t,0,.35):0;
 return {id,f,i,p,key:b.key,stage:id,x,s:x,t,q,point,off,focus,direction,distance,E,energy:E,beta:beta(E),
  swap,rfPhase,work,lens,scrm2,signal,span:width(p===L?x:L.C),elapsed,ex,screen,voltage:voltage(E),loss:loss(E),field:field(E),
  delay:360*(t-.5),heading:p.heading(x)};
}
