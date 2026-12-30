import {switchEntry,athosEntry,aramisEntry,ATHOS,ARAMIS,athosDump,aramisDump,aramisWorld,delay,pathPoint,scale,moduleAt,fieldLength,detour} from './swiss-fel-orbit.js';
import {gainAt,slicesOnScreen,energies} from './swiss-fel-physics.js';
import {add,sub,mul,unit,clamp,ease,mix,lerp,TAU} from './swiss-time.js';
const d=[-.27,.75,1],top=[-.071,1,.216],diagonal=[-.27,1,.59],cross=[-1,.138,.092],side=[-.114,.311,1],up=[-.068,.91,.393];
const start=['start',0,2.2,d],U=ATHOS.length,H=ARAMIS.length;
const two=[
 start,['apple',.162,.431,diagonal],['gap',.206,.148,cross],['period',.24,.074,top],
 ['bend',.31,.127,top,.164],['slip',.494,.152,diagonal,.265],['tail',1.031,.204,up,.705],
 ['sase',1.882,.573,diagonal,1.148],['chic',2.234,.376,top,.717],['pickup',2.405,.31,side,.35],
 ['quad',2.543,.364,diagonal],['second',2.877,.346,top,.566],
 ['energy',5.898,.224,up,4.43],['density',10.162,.242,cross,5.93],['grow',15.637,2.53,d,8.35],
 ['firstcolour',21.567,3.742,diagonal,8.58],['bridge',22.442,1.623,up],
 ['dipole',22.813,.699,top],['lag',23.476,.232,top,1.19],['reverse',23.707,.565,diagonal],
 ['closure',24.593,.727,up,1.51],['head',25.267,.373,diagonal,1.23],['vertical',25.674,.22,d,.427],
 ['nitrogen',27.167,.626,diagonal,1.99],['fresh',33.978,.277,up,8.59],['gain',40.647,1.938,d,9.543],
 ['two',U,4.54,up,8.6],['tailpipe',U+8.378,2.3,diagonal,11.27,'dump'],
 ['tds',U+13.65,2.3,up,7.61,'dump'],['zero',U+14.94,1.371,diagonal,2.21,'dump'],
 ['split',U+athosDump.a+1.92,3.813,side,16.23,'dump'],['screen',U+athosDump.screen,.204,[-1,.18,.06],4.454,'dump'],
 ['reconstruct',U+athosDump.screen,.137,[-1,.14,.03],null,'dump'],['copper',U+athosDump.end,2.67,side,23.87,'dump'],
 ['return',0,2.2,d,303,'back']
];
const three=[
 start,['u15',.14,.516,diagonal],['resonance',.185,.142,top],['swing',.236,.088,up],
 ['tight',.315,.129,cross,.19],['noise',.942,.203,diagonal,.919],['field',3.914,.718,d,3.736],
 ['match',4.162,.285,top,.47],['monitor',4.319,.307,side],['qff',4.471,.372,diagonal],
 ['interfere',4.948,.252,top,.631],['micro',10.171,.266,diagonal,6.24],
 ['transfer',20.237,.355,up,12.377],['bunch',26.123,.29,cross,7.5],
 ['amplify',34.327,1.131,d,10.54],['spectrum',43.635,.683,up,11.39],['shot',50.976,.534,d,8.928],
 ['sat',56.748,3.23,diagonal,7.27],['width',H,2.891,up,5.49],
 ['wake',H+11.797,1.37,d,14.57,'dump'],['pair',H+13.691,1.799,diagonal,3.18,'dump'],
 ['timing',H+21.896,1.128,side,11.55,'dump'],['ict',H+26.04,.824,diagonal,5.586,'dump'],
 ['deflect',H+aramisDump.a+1.032,2.602,side,3.018,'dump'],['down',H+aramisDump.a+2.416,2.426,diagonal,3.2,'dump'],
 ['dispersion',H+aramisDump.screen,.155,[-1,.14,.03],3.649,'dump'],['shield',H+aramisDump.end-2.774,3.676,d,20.782,'dump'],
 ['stop',H+aramisDump.end,1.678,side,4.088,'dump'],['exit',H+4,2.2,[-.26,.79,1],50.31,'out']
];
const stageName=k=>'swiss-'+k,stages=a=>a.slice(1).map(t=>stageName(t[0]));
export const athosStages=stages(two),aramisStages=stages(three),felStages=[...athosStages,...aramisStages];
export const felEntry=athosEntry,felEnd={focus:aramisWorld([4,0,0]),distance:2.2,direction:unit([-.26,.79,1])};
export function felState(id,f){
 const i=felStages.indexOf(id);if(i<0)return null;
 const hard=i>=athosStages.length,B=hard?ARAMIS:ATHOS,dump=hard?aramisDump:athosDump;
 const frames=hard?three:two,j=hard?i-athosStages.length:i;
 const a=frames[j],b=frames[j+1],key=b[0],type=b[5]||'und',back=type==='back';
 f=clamp(f);
 const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]);
 const scan=i===30||i===58,travel=scan?clamp(f/.695):f;
 const q=b[4]?ease(travel,peak/a[2]>1.06?.277:0,peak/b[2]>1.06?.723:1):u;
 const zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const distance=b[4]?zoom(zoom(a[2],peak,ease(travel,0,.382)),b[2],ease(travel,.618,1)):zoom(a[2],b[2],u);
 const v=unit(mix(unit(a[3]),back?switchEntry.direction:unit(b[3]),scan?ease(travel):u));
 const direction=unit(mix(v,unit([-.051,1,.227]),ease(distance,31,172)));
 const x=back?a[1]:lerp(a[1],b[1],q),dx=x-B.length;
 const preview=!hard&&x>delay.a&&x<delay.b,demo=detour(x);
 let point=type==='und'?pathPoint(B,x,scale(B)):type==='dump'?dump.at(dx):B.axis(x);
 if(back)point=mix(dump.at(dump.end),switchEntry.focus,q);
 else if(preview)point=add(B.axis(x),[0,0,demo.z]);
 else if(a[5]==='dump'&&type==='out')point=mix(dump.at(dump.end),B.axis(b[1]),q);
 const gain=gainAt(B,x),field=fieldLength(B,x),count=moduleAt(B,x),periods=field/B.period;
 const seg=B.ids.find(m=>m.start<=x&&x<=m.end);
 const retract=i===32||i===59,insertion=scan?ease(f,.42,.64):i===31?1:retract?1-ease(f,0,.18):0;
 const index=Math.round(60*(scan?.18*ease(f,0,.66)+.82*ease(f,.66,1):u)),column=slicesOnScreen[index],energyBin=energies[index];
 return {stage:id,index,column,energyBin,insertion,retract,i,j,key,B,hard,dump,back,x,dx,q,f,u,point,focus:point,distance,direction,gain,field,count,periods,seg,
  preview,demo,type,active:B.ids[count-1],phase:key==='match'?Math.PI*(1-u):0};
}
