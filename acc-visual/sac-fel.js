import {switchEntry,bl2Entry,bl3Entry,BL2,BL3,bl2Dump,bl3Dump,bl3World,delay,pathPoint,scale,moduleAt,fieldLength,detour} from './sac-fel-orbit.js';
import {gainAt} from './sac-fel-physics.js';
import {add,sub,mul,unit,clamp,ease,mix,lerp,TAU} from './sac-time.js';
const d=[-.27,.75,1],top=[-.071,1,.216],diagonal=[-.27,1,.59],cross=[-1,.138,.092],side=[-.114,.311,1],up=[-.068,.91,.393];
const start=['start',0,2.2,d],U=BL2.length,H=BL3.length,M=26.32;
const two=[
 start,['line2',.181,.543,diagonal],['gap2',.237,.127,cross],['period',.327,.093,top,.158],
 ['bend',.449,.125,top,.176],['slip',.781,.243,diagonal,.427],['noise',1.733,.224,up,1.215],
 ['sase',4.927,.878,diagonal,3.917],['quad',5.208,.574,d,.768],['pickup',5.476,.216,side,.439],
 ['correct',5.683,.335,diagonal,.362],['match',5.899,.277,top,.399],['lock',6.443,.258,diagonal,.679],
 ['energy',13.581,.251,top,8.081],['density',26.608,.331,up,14.25],
 ['grow2',44.536,2.5,diagonal,19.78],['micro',63.347,.19,cross,21.44],
 ['transfer',74.827,.453,up,12.72],['gain2',93.837,2.27,d,21.18],['sat2',U,5.542,up,17.23],
 ['split2',U+3.188,2.267,side,4.319,'dump'],['turn2',U+7.47,3.135,side,5.681,'dump'],
 ['graphite2',U+bl2Dump.end,2.124,side,12.82,'dump'],
 ['window',U+21.552,2.356,d,7.684,'out'],['scatter',U+M,.291,diagonal,5.624,'out'],
 ['diodes',U+M,.223,cross,null,'out'],['centroid',U+M,.238,d,null,'out'],
 ['pulse',U+M+.151,.253,up,null,'out'],['return',0,2.2,d,314,'back']
];
const three=[
 start,['line3',.21,.55,diagonal],['resonance',.277,.159,top],['swing',.477,.132,up,.287],
 ['field3',4.927,.627,d,5.331],['position3',5.473,.246,diagonal,.712],
 ['beam3',12.448,.314,cross,8.216],['second',25.19,.543,d,14.138],
 ['eighth',47.983,4.868,diagonal,24.932],['bridge',delay.a,3.357,up],
 ['preview',delay.a+2.541,.192,top,3.461,'preview'],['lag',delay.a+2.541,.177,top,null,'preview'],
 ['closure',delay.b,.634,up,3.091,'preview'],['reset',delay.b+.562,.781,diagonal,.868],
 ['nine',56.173,.568,d,1.626],['pump',68.7,.237,top,13.471],
 ['bunch3',81.3,.311,up,14.167],['spectrum',99.143,1.977,diagonal,20.507],
 ['shot',109.374,.531,up,12.11],['width',118.28,.459,d,10.24],
 ['sat3',128.307,3.449,diagonal,11.637],['undend',H,2.391,up,7.066],
 ['split3',H+3.267,2.271,side,4.137,'dump'],['sweep',H+7.804,3.946,d,5.625,'dump'],
 ['shield',H+15.935,4.513,diagonal,9.675,'dump'],['stop',H+bl3Dump.end,1.642,side,3.554,'dump'],
 ['exit',H+4,2.2,[-.26,.79,1],17.66,'out']
];
const stageName=k=>'sf-'+k,stages=a=>a.slice(1).map(t=>stageName(t[0]));
export const bl2Stages=stages(two),bl3Stages=stages(three),felStages=[...bl2Stages,...bl3Stages];
export const felEntry=bl2Entry,felEnd={focus:bl3World([4,0,0]),distance:2.2,direction:unit([-.26,.79,1])};
export function positionExample(u){
 const x=.39*Math.sin(TAU*u),y=.33*Math.cos(TAU*u),flux=1+.187*Math.sin(3*TAU*u);
 const right=.25*flux*(1+x),left=.25*flux*(1-x),top=.25*flux*(1+y),bottom=.25*flux*(1-y);
 return {right,left,top,bottom,flux,x:(right-left)/(right+left),y:(top-bottom)/(top+bottom)};
}
// Observe the chicane at a fixed transverse plane halfway through.
// The packet lengths are magnified together, and the time base is local.
export function delayPair(t,lag){
 const pulse=(tau,width)=>Math.exp(-4*Math.LN2*(tau/width)**2),scale=.00097;
 return {time:t,lag,light:pulse(t,7),charge:pulse(t-lag,18),lightX:t*scale,chargeX:(t-lag)*scale,scale};
}
export function felState(id,f){
 const i=felStages.indexOf(id);if(i<0)return null;
 const hard=i>=bl2Stages.length,B=hard?BL3:BL2,dump=hard?bl3Dump:bl2Dump;
 const frames=hard?three:two,j=hard?i-bl2Stages.length:i;
 const a=frames[j],b=frames[j+1],key=b[0],type=b[5]||'und',back=type==='back';
 f=clamp(f);
 const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]);
 // Let observers see the enlarged bunch for a full beat before the next move.
 const travel=back?f:clamp(f/(b[4]&&peak>3?.79:1));
 const q=b[4]?ease(travel,peak/a[2]>1.06?.277:0,peak/b[2]>1.06?.723:1):u;
 const zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const distance=b[4]?zoom(zoom(a[2],peak,ease(travel,0,.382)),b[2],ease(travel,.618,1)):zoom(a[2],b[2],u);
 const v=unit(mix(unit(a[3]),back?switchEntry.direction:unit(b[3]),ease(travel)));
 const direction=unit(mix(v,unit([-.051,1,.227]),ease(distance,31,172)));
 const x=back?a[1]:lerp(a[1],b[1],q),dx=x-B.length;
 const preview=type==='preview',demo=preview?detour(x,40):null;
 let point=type==='und'?pathPoint(B,x,scale(B)):type==='dump'?dump.at(dx):B.axis(x);
 if(back)point=mix(B.axis(a[1]),switchEntry.focus,q);
 else if(preview)point=add(B.axis(x),[0,0,demo.z]);
 else if(a[5]==='dump'&&type==='out')point=mix(dump.at(dump.end),B.axis(b[1]),q);
 const gain=gainAt(B,x),field=fieldLength(B,x),count=moduleAt(B,x),periods=field/B.period;
 const seg=B.ids.find(m=>m.start<=x&&x<=m.end);
 return {stage:id,i,j,key,B,hard,dump,back,x,dx,q,f,u,point,focus:point,distance,direction,gain,field,count,periods,seg,
  preview,demo,pair:key==='lag'?delayPair(lerp(-17,37,u),demo.fs):null,type,monitor:positionExample(u),phase:key==='match'?Math.PI*(1-u):0};
}
