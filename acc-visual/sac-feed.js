import {feedLine,bl1Line,bl2Line,bl3Line,xsbt,BC1,BC2,BC3,BC4,mid,dogleg,compressors,modules,columns,gun,switchEntry,bl2Entry,bl3Entry} from './sac-feed-orbit.js';
import {clamp,ease,lerp,add,mul,sub,mix,unit,TAU,rad} from './sac-time.js';
export {feedLine,bl1Line,bl2Line,bl3Line,xsbt,BC1,BC2,BC3,BC4,mid,dogleg,compressors,modules,columns,gun,switchEntry,bl2Entry,bl3Entry} from './sac-feed-orbit.js';
export const SACLA={charge:250,width:18,rate:60,bl2:6500,bl3:7800};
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
 [28,58,3000,6500],[58,68,6500,7800]
];
export function energy(x,bl3=false){
 if(x<=gun.anode)return .5*clamp(x/gun.anode);
 if(x<gun.aps[0]-1)return .50-.10*ease(x,1.285,1.521)+.74*ease(x,2.918,3.075)-.14*ease(x,3.43,3.53);
 if(x<13)return 1+17*ease(x,4.68,6.68)+17*ease(x,7.68,9.68)-5*ease(x,10.135,10.725);
 for(const [first,last,start,end]of stacks){
  if(first===58&&!bl3)return 6500;
  if(x<modules[first].a)return start;
  if(x>modules[last-1].b)continue;
  let n=0;
  for(let j=first;j<last;j++)for(const q of modules[j].cols)n+=clamp((x-q.a)/q.L);
  return lerp(start,end,n/(2*(last-first)));
 }
 return bl3?7800:6500;
}
const stages=[[0,1000],[1.398,1000],[2.99,218],[3.48,160],[4.68,17],[6.68,10.2],[10.72,9]];
const widths=[[9,3],[3,.30],[.30,.018]];
export function lengthAt(x){
 for(let k=1;k<stages.length;k++){
  const [a,d]=stages[k-1],[b,e]=stages[k];
  if(x<=b)return lerp(d,e,ease(x,a,b));
 }
 for(const [j,m]of compressors.entries()){
  const [a,b]=widths[j];
  if(x<=m.b)return lerp(a,b,ease(x,m.a,m.b));
 }
 return .018;
}
export function transfer(c,t,x){
 const i=compressors.indexOf(c),[a,b]=widths[i];
 const delta=(b/a-1)*t*.299792458/c.R;
 return {before:t,delta,after:t+delta*c.R*ease(x,c.a,c.b)/.299792458};
}
export const chargeAt=x=>1000-300*ease(x,gun.aperture,2.61)-450*ease(x,BC1.mid-.12,BC1.mid+.12);
export const slide=(m,x)=>Math.sin(Math.PI*clamp((x-m.a)/(m.b-m.a)))**2;
export const splitField=(x,b3=false)=>b3?0:bl2Line.heading(x)/rad;
export const dba=(x)=>{
 const u=clamp((x-dogleg[0])/(dogleg[1]-dogleg[0]));
 const v=clamp((x-dogleg[2])/(dogleg[3]-dogleg[2]));
 return .15*(1-Math.abs(2*u-1))-.15*(1-Math.abs(2*v-1));
};
export function csr(x,phase=Math.PI){
 const first=ease(x,dogleg[0],dogleg[1]),second=ease(x,dogleg[2],dogleg[3]);
 const a=phase*clamp((x-dogleg[1])/(dogleg[2]-dogleg[1]));
 return [first*Math.sin(a),first*Math.cos(a)+second];
}
export function darkShift(delta,x){return delta*slide(BC4,x)*.058;}
export function trigger(slot){
 const bl=slot%2===0?2:3;
 return {id:bl,ms:slot*1000/60,angle:bl===2?1.5:0,E:bl===2?6500:7800};
}
export function rfEnvelope(t){
 const fade=u=>Math.exp(-Math.max(0,u)/1.14);
 const amp=1.54;
 const cavity=t<2?amp*(1-fade(t)):amp*((2-fade(2))*fade(t-2)-1);
 return {cavity,out:cavity-(t<2?1:-1)};
}
export const crest=t=>Math.cos(t*rad);
const top=[-.13,1,.17],roof=[-.22,1,.39],side=[-.19,.18,1],high=[-.27,.75,1],front=[-.66,.37,.83];
const main=[],second=[],third=[];
function push(arr,p,key,x,d,v=high,far=0,z=0,y=0){
 const focus=p.local(x,z,y),direction=unit(p.axis(x,v));
 arr.push({key,id:'feed-'+key,p,x,d,focus,direction,far,z,y});
}
const l=(...a)=>push(main,feedLine,...a),b=(...a)=>push(second,bl2Line,...a),c=(...a)=>push(third,bl3Line,...a);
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
b('start2',382,2.2);b('kick',383.21,1.26,roof,2.8);b('clear',388.33,1.92,top,4.54);
b('dc',394.88,1.65,roof,5.09);b('dba',404.18,3.29,high,8.64);
b('phase',416.98,5.27,roof,11.4);b('reverse',435.36,3.81,top,11.73);
b('counter',440.91,1.81,roof,5.84);b('combine',445.51,2.95,top,4.23);
b('parallel',452.51,4.62,roof,7.64);b('iso',464.38,4.18,high,8.04);
b('match2',475.52,2.09,high,8.33);b('bl2',480,2.2,high,4.61);
c('start3',382,2.2);c('newpulse',382,2.2,high,3.64);c('zero',383.28,1.135,roof,2.46);
c('bypass',394.57,1.75,top,7.86);c('spec',403.34,2.1,roof,6.3);
c('dark',BC4.mid,.419,top,9.57);c('delay',BC4.s[2]+.48,1.46,roof,3.56);
c('measure',BC4.b,3.95,top,9.31);c('collimate',436.51,1.39,high,7.92);
c('match3',456.36,2.42,high,12.37);c('bl3',460,2.2,high,3.58);
const lookup=new Map();
function register(arr,idx){
 return arr.slice(1).map((b,i)=>{lookup.set(b.id,{a:arr[i],b,i,idx});return b.id;});
}
export const feedStages=register(main,0),bl2FeedStages=register(second,2),bl3FeedStages=register(third,3);
export const allFeedStages=[...feedStages,...bl2FeedStages,...bl3FeedStages];
export const feedEntry={focus:main[0].focus,direction:main[0].direction,distance:main[0].d};
export const feedEnd=switchEntry;
const zoom=(a,b,t)=>a*(b/a)**t;
export function feedState(id,f){
 const row=lookup.get(id);
 if(!row)return null;
 const {a,b,i,idx}=row,{p,key,far}=b;
 f=clamp(f);const t=ease(f),rise=far?clamp(.079*Math.log(far/a.d),.063,.393):0,fall=far?clamp(.079*Math.log(far/b.d),.063,.393):0;
 const q=far?ease(f,rise*.94,1-fall*.94):t,x=lerp(a.x,b.x,q);
 const distance=far?zoom(zoom(a.d,far,ease(f,0,rise)),b.d,ease(f,1-fall,1)):zoom(a.d,b.d,t);
 const z=lerp(a.z,b.z,q),y=lerp(a.y,b.y,q);
 const focus=p.local(x,z,y),direction=unit(mix(a.direction,b.direction,t)),point=p.at(x);
 const E=energy(x,idx===3),span=lengthAt(x),charge=chargeAt(x);
 const comp=compressors.find(c=>x>=c.a&&x<=c.b);
 const phase=Math.PI*clamp((x-dogleg[1])/(dogleg[2]-dogleg[1]));
 return {stage:id,id,i,idx,key,p,q,x,s:x,f,t,distance,focus,direction,point,E,energy:E,beta:beta(E),span,charge,comp,
  heading:p.heading(x),phase,raw:2*t-1,clock:trigger(Math.min(5,Math.floor(6*t)))};
}
