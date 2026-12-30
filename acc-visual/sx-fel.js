import {switchEntry,sudEntry,sbpEntry,SUD,SBP,sudDump,sbpDump,sbpWorld,delays,pathPoint,scale,moduleAt,fieldLength,detour} from './sx-fel-orbit.js';
import {gainAt,weights,factor} from './sx-fel-physics.js';
import {add,sub,mul,unit,clamp,ease,mix,lerp,TAU} from './sx-time.js';
const d=[-.27,.75,1],top=[-.071,1,.216],diagonal=[-.27,1,.59],cross=[-1,.138,.092],side=[-.114,.311,1],up=[-.068,.91,.393];
const start=['start',0,2.2,d],U=SUD.length,H=SBP.length;
const two=[

 start,['laser',.018,.612,diagonal],['m80',.118,.267,top],['phase',.355,.202,up,.268],['mod',.745,.283,top,.507],
 ['ds1',1.507,1.241,diagonal],['shear',3.129,.706,up,2.11],['stripe',6.397,1.12,top,4.05],
 ['memory',7.408,.317,up,1.61],['refold',11.617,1.823,top,5.846],['first',13.179,1.344,diagonal,2.357],
 ['second',13.61,.561,d],['wave',13.862,.239,up,.433],['shift',14.371,.296,top,.693],
 ['ds2',14.889,.452,top,.743],['echo',16.321,.267,top,1.97],['comb',17.752,.223,top,1.97],
 ['harmonic',17.932,.187,cross,.264],['radiator',18.375,.411,d,.682],['wiggle',18.436,.142,top],
 ['seed',18.653,.224,up,.344],['phaseLock',21.085,.242,top,3.345],['feedback',23.31,.324,up,3.097],
 ['train',31.459,1.632,d,11.73],['six',41.219,3.41,diagonal,13.27],['u235',43.378,.631,top,3.199],
 ['bank',79.362,12.21,diagonal,45.44],['apple',83.263,.746,d,5.22],['standby',U,3.34,up,8.275],
 ['split',U+sudDump.a+1.01,3.16,side,6.42,'dump'],['copper',U+sudDump.end,2.38,diagonal,14.65,'dump'],
 ['return',0,2.2,d,189,'back']
];
const three=[
 start,['sase',.041,1.23,d],['inVac',.079,.184,cross],['smco',.152,.173,top],
 ['period',.195,.092,top],['bend',.238,.101,diagonal],['noise',.495,.21,top,.438],
 ['slip',1.087,.188,up,.819],['field',3.893,.225,diagonal,3.81],
 ['gap',4.308,.385,top,.571],['pickup',4.755,.332,side,.68],['quad',5.047,.547,cross],
 ['beat',5.425,.215,up,.532],['phaseSpace',8.423,.291,top,4.31],['density',13.412,.322,diagonal,6.722],
 ['micro',19.933,.241,up,8.99],['growth',25.158,.994,d,7.28],['power',30.122,.844,top,6.848],
 ['spectrum',35.295,.328,d,7.49],['fluctuation',40.255,.684,up,6.74],['sat',45.949,1.89,diagonal,7.97],
 ['window',H,3.78,top,7.09],['charge',H+.391,.747,side,null,'dump'],
 ['tds',H+2.064,1.44,diagonal,2.193,'dump'],['streak',H+2.644,.67,cross,1.06,'dump'],
 ['deflect',H+sbpDump.a+.594,2.26,side,2.81,'dump'],['disperse',H+sbpDump.a+1.953,2.415,side,null,'dump'],
 ['screen',H+sbpDump.screen,.736,diagonal,3.65,'dump'],['reconstruct',H+sbpDump.screen,.226,cross,null,'dump'],
 ['retract',H+sbpDump.screen,.953,side,null,'dump'],['shield',H+sbpDump.end-2.67,3.19,d,6.44,'dump'],
 ['stop',H+sbpDump.end,1.817,side,3.889,'dump'],['exit',H+4,2.2,[-.26,.79,1],17.41,'out']
];
const stageName=k=>'sx-'+k,stages=a=>a.slice(1).map(t=>stageName(t[0]));
export const softStages=stages(two),hardStages=stages(three),felStages=[...softStages,...hardStages];
export const felEntry=sudEntry,felEnd={focus:sbpWorld([4,0,0]),distance:2.2,direction:unit([-.26,.79,1])};
export function felState(id,f){
 const i=felStages.indexOf(id);if(i<0)return null;
 const hard=i>=softStages.length,B=hard?SBP:SUD,dump=hard?sbpDump:sudDump;
 const frames=hard?three:two,j=hard?i-softStages.length:i;
 const a=frames[j],b=frames[j+1],key=b[0],type=b[5]||'und',back=type==='back';
 f=clamp(f);
 const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]);
 const q=b[4]?ease(f,peak/a[2]>1.06?.277:0,peak/b[2]>1.06?.723:1):u;
 const zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const distance=b[4]?zoom(zoom(a[2],peak,ease(f,0,.382)),b[2],ease(f,.618,1)):zoom(a[2],b[2],u);
 const v=unit(mix(unit(a[3]),back?switchEntry.direction:unit(b[3]),u));
 const direction=unit(mix(v,unit([-.051,1,.227]),ease(distance,31,172)));
 const x=back?a[1]:lerp(a[1],b[1],q),dx=x-B.length;
 const preview=!hard&&x<18.25,demo=detour(x),strengths=weights(x);
 let point=type==='und'?pathPoint(B,x,scale(B)):type==='dump'?dump.at(dx):B.axis(x);
 if(back)point=mix(dump.at(dump.end),switchEntry.focus,q);

 else if(a[5]==='dump'&&type==='out')point=mix(dump.at(dump.end),B.axis(b[1]),q);
 const gain=gainAt(B,x),field=fieldLength(B,x),count=moduleAt(B,x),periods=field/B.period;
 const seg=B.ids.find(m=>m.start<=x&&x<=m.end);
 return {stage:id,i,j,key,B,hard,dump,back,x,dx,q,f,u,point,focus:point,distance,direction,gain,field,count,periods,seg,
  preview,demo,type,active:B.ids[count-1],strengths,b46:preview?factor(strengths):0};
}
