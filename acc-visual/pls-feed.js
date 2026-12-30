import {feedLine as F,feedTR as B,columns as cols,modules as mods,gun as G,feedEnd as handoff,slits as jaws,otr as screen,mag as bends} from './pls-feed-orbit.js';
import {add,sub,mul,unit,mix,lerp,ease,clamp,TAU,rad} from './pls-time.js';
export {feedLine,feedTR,modules,columns,gun,gunPort,joint,slits,otr,mag,layout,feedEnd} from './pls-feed-orbit.js';
export const PLS={voltage:80,frequency:2856,period:1e6/2856,energy:3000,shot:20,rate:10,flip:3.1,off:4.0};
export const beta=E=>Math.sqrt(Math.max(0,1-(.51099895/(E+.51099895))**2));
export const timeGate=t=>Math.exp(-4*Math.LN2*(t/250)**2);
export function energy(x){
 if(x<=G.gap)return .08*clamp((x-G.grid)/(G.gap-G.grid));
 if(x<=G.end)return .08+.42*ease(x,G.travel,G.end);
 for(const m of mods){
  if(x>=m.b)continue;
  if(x<m.a)return m.start;
  return lerp(m.start,m.end,m.columns.reduce((u,c)=>u+clamp((x-c.a)/c.L),0)/m.n);
 }
 return PLS.energy;
}
// Thin standing-wave gap followed by ballistic compression. Capture in the
// four-cell buncher is illustrative. Times are picoseconds, energies MeV.
export const kick=t=>.00242*Math.sin(TAU*t/PLS.period);
export function slice(t,x){
 const d=clamp(x-G.pb,0,G.travel-G.pb);
 const v=t+d*(1/beta(.08+kick(t))-1/beta(.08))/.000299792458;
 return lerp(lerp(v,.19*v,ease(x,G.travel,G.end)),t*.052,ease(x,G.end,cols[0].a+.8));
}
export const durationAt=x=>slice(125,x)-slice(-125,x);
export const lens=t=>1.16+.87*t-1.43*ease(t,.36,.98);
export const scan=k=>.68*(1-1.8*k)**2+.2025;
export const compression=(u,tau=1.75)=>{
 // One equivalent resonator, coherent pair, normalized field at hybrid.
 const g=1.56,d=v=>Math.exp(-Math.max(0,v)/tau);
 const a=g*(1-d(u)),b=(g*(1-d(PLS.flip))+g)*d(u-PLS.flip)-g;
 const stored=u<PLS.flip?a:u<PLS.off?b:((g*(1-d(PLS.flip))+g)*d(PLS.off-PLS.flip)-g)*d(u-PLS.off);
 const drive=u<0||u>=PLS.off?0:u<PLS.flip?1:-1;
 return {drive,stored,output:stored-drive};
};
export const response=(v,q)=>1/(1+((v-q)/.72)**2);
export const feedback=j=>.108*.53**j+.006*Math.sin(.835*j);
export const dispersion=x=>1.08*ease(x,3.19,7.41)*(1-ease(x,8.02,11.36));
export const offAxis=(x,q)=>dispersion(x)*q*.001;
export const hLimit=1.65,limit=1.75;
export function rotateRay(x,u,v){
 const ph=(x-jaws[1])/(jaws[2]-jaws[1])*Math.PI/2;
 return [u*Math.cos(ph)+v*Math.sin(ph),v*Math.cos(ph)-u*Math.sin(ph)];
}
export function verticalRay(x,u,v){
 if(x>=jaws[1]&&Math.abs(u)>limit||x>=jaws[2]&&Math.abs(v)>limit)return null;
 return rotateRay(x,u,v)[0]*.001;
}
export const climbDisp=x=>x<51.25?Math.sin(Math.PI*clamp((x-38.95)/10.7))**2:
 Math.sin(Math.PI*clamp((x-(bends.v3-.55))/(B.C-bends.v3+.55)))**2;
const side=[-.24,.29,1],high=[-.27,.8,1],top=[-.21,1,.17],low=[-.22,.073,1],front=[-.64,.45,.94];
const steps=[];
function addStep(p,key,x,d,v=high,far=0,y=0,z=0){
 const focus=p.local(x,z,y),direction=unit(p.axis(x,v));
 steps.push({p,key,id:'feed-'+key,x,d,focus,direction,far,y,z});
}
const l=(...a)=>addStep(F,...a),b=(...a)=>addStep(B,...a);
const src=mods[1],a=src.driver,r=src.pair;
l('start',0,.152,front);
l('cathode',0,.039,front);
l('grid',G.grid,.021,side);
l('anode',G.gap,.128,side,.164);
l('lens',G.sol,.382,front,.521);
l('fct1',G.fct,.204,high,.347);
l('gap',G.pb,.256,front,.585);
l('drift',G.travel-.031,.288,side,.83);
l('buncher',G.end,.215,front,.282);
l('fct2',G.fct2,.241,side,.78);
l('capture',1.95,.351,side,.918);
l('cells',2.26,.154,low,.458);
l('first',cols[1].b,2.49,high,5.14);
l('scan',8.66,.662,front,1.67);
l('waist',9.68,.36,high,1.56);
l('driver',a,1.74,side,3.51,.69,-.92);
l('charge',r,.997,high,2.46,.92,-.53);
l('switch',r,.726,side,1.13,.955,-.53);
l('tune',r,.954,high,1.03,.916,-.53);
l('couple',src.a+.185,.652,front,2.65,.066,0);
l('pair',mods[2].b,4.7,high,8.84);
l('divide',mods[3].s,3.93,top,9.65);
l('focus',mods[4].a-.39,.861,side,6.46);
l('chain',mods[8].b,7.12,high,28.3);
l('split',mods[9].s,4.31,top,7.85);
l('reserve',mods[14].b,5.6,high,21.73);
l('trim',mods[16].s,3.63,high,8.86);
l('exit',F.C,.595,side,4.93);
b('chargecheck',2.64,.344,front,2.85);
b('hb1',4.43,1.99,top,3.42);
b('t02',6.09,.368,front,2.63);
b('feedback',6.09,.287,high,.455);
b('otr',screen,.202,front,.936);
b('resolution',7.02,.602,high,1.12);
b('energycut',jaws[0],.146,top,1.55);
b('vacuum',8.82,.581,front,1.83);
b('hb2',11.47,1.85,top,3.81);
b('channel',16.07,1.24,high,5.39);
b('slit1',jaws[1],.159,side,4.48);
b('exchange',27.66,4.79,high,8.47);
b('slit2',jaws[2],.145,side,8.92);
b('rise',40.27,2.51,low,5.71);
b('ramp',45.17,2.13,side,5.26);
b('level',49.84,1.75,low,6.31);
b('incline',54,2.18,side,4.18);
b('climb',71.44,5.41,low,15.43);
b('parallel',81.62,1.73,high,9.27);
b('mouth',84.63,.727,front,3.03);
b('lambertson',85.73,.522,low,1.82);
b('join',86,handoff.distance,[-.24,1,.52],.634);
steps.at(-1).direction=handoff.direction;
export const feedStages=steps.slice(1).map(q=>q.id),allFeedStages=feedStages;
export const feedEntry={focus:steps[0].focus,distance:steps[0].d,direction:steps[0].direction};
const zoom=(m,n,g)=>m*(n/m)**g;
export function feedState(id,f){
 const i=feedStages.indexOf(id);if(i<0)return null;
 const a=steps[i],b=steps[i+1],p=b.p;
 f=clamp(f);const t=ease(f),far=b.far;
 const up=far?clamp(.076*Math.log(far/a.d),.065,.39):0,down=far?clamp(.076*Math.log(far/b.d),.065,.39):0;
 const q=far?ease(f,.94*up,1-.94*down):t;
 const distance=far?zoom(zoom(a.d,far,ease(f,0,up)),b.d,ease(f,1-down,1)):zoom(a.d,b.d,q);
 const x=lerp(a.p===p?a.x:0,b.x,q),y=lerp(a.y,b.y,q),z=lerp(a.z,b.z,q);
 const focus=p.local(x,z,y),point=p.at(x),direction=unit(mix(a.direction,b.direction,t));
 const E=p===F?energy(i>=14&&i<=18?9.68:x):PLS.energy;
 const rfTime=i<=15?3.1*t:i===16?PLS.flip+(PLS.off-PLS.flip)*t:i===17?3.14:i===18?PLS.flip+(PLS.off-PLS.flip)*t:3.17;
 const rf=compression(rfTime);
 const k=-.31+1.53*t,shot=Math.floor(10*t+1e-9),err=feedback(shot);
 const foil=i===31?ease(f,0,.26):i===32?1-ease(f,.025,.27):0;
 const flash=i===31?ease(f,.925,.993):i===32?1-ease(f,0,.12):0;
 return {i,id,key:b.key,stage:id,f,t,q,p,x,s:x,point,focus,distance,direction,energy:E,E,
 beta:beta(E),span:p===F?durationAt(x):durationAt(F.C),elapsed:450*(2*t-1),
 foil,flash,rf,rfTime,k,shot,err,tilt:p.tilt(x),heading:p.heading(x)};
}
