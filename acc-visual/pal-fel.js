import {feedFork,softFeedEnd,hardFeedEnd} from './pal-feed.js';
import {SX,HX,SSS,seed,sxDump,hxDump,sxWorld,hxWorld,sssAt,pathPoint,scale,delayAt,moduleAt,lengthInField,sssEnd} from './pal-fel-orbit.js';
import {felAt,acquire,edgePoints} from './pal-fel-physics.js';
import {add,sub,mul,unit,clamp,ease,mix,lerp,TAU} from './pal-time.js';
const d=[-.26,.79,1],top=[-.08,1,.17],diagonal=[-.31,1,.61],cross=[-1,.17,.09],side=[-.13,.35,1];
const start=['start',0,1.6,d],R=SSS.origin,US=SX.length,UH=HX.length;
const soft=[
 start,['bank',.12,.389,diagonal],['period',.192,.102,top],['motion',.368,.178,top,.29],
 ['slip',.912,.572,diagonal,.78],['noise',1.91,.535,cross,1.36],['emit',4.96,1.93,d,3.6],
 ['quad',5.206,.55,diagonal],['position',5.474,.272,side,.57],['match',5.88,.433,diagonal,.74],
 ['energy',9.03,.649,top,3.85],['density',15.133,.486,diagonal,7.61],
 ['sase',23.122,2.38,diagonal,9.3],['train',33.285,.426,cross,12.7],
 ['saturation',US,3.4,d,11],['softdump',US+sxDump.rear,4.15,side,5.25,'dump'],
 ['softstop',US+sxDump.end,2.32,d,6.2,'dump'],['straight',US+4,2.41,d,11,'out'],
 ['gas',R+35,2.91,diagonal,29,'out'],['monitor',R+40,1.2,d,5.5,'out'],
 ['m1',R+59.61,.817,top,20.7,'out'],['m2',R+61.068,.937,top,1.85,'out'],
 ['slit',R+68,.263,d,7.54,'out'],['premirror',R+68.51,.482,side,.77,'out'],
 ['grating',R+69.01,.344,side,.773,'out'],['col1',R+72.01,.469,d,3.36,'out'],
 ['col2',R+81.01,.337,d,9.63,'out'],['pass',R+89.01,.112,side,9.01,'out'],
 ['waist',R+93.01,.263,top,4.63,'out'],['mcp',R+100,.185,d,7.15,'out'],
 ['film',R+105,.29,top,5.83,'out'],['rotate',R+105,.164,d,0,'out'],
 ['attenuate',R+106,.254,d,1.16,'out'],['kb4',R+111.01,.625,top,6.1,'out'],
 ['kb5',R+111.51,.578,side,.81,'out'],['pin',R+112.598,.212,d,1.242,'out'],
 ['sample',R+113.01,.158,diagonal,.587,'out'],['magnet',R+113.01,.126,top,0,'out'],
 ['diode',R+113.421,.174,d,.566,'out'],['pixel',R+113.52,.183,cross,0,'out'],
 ['ratio',R+113.52,.189,cross,0,'out'],['scan',R+113.52,.393,cross,0,'out'],
 ['xmcd',R+113.52,3.89,d,0,'out'],['next',0,2.2,d,438,'return']
];
const hard=[
 start,['tune',.146,.212,top],['angle',.278,.119,top,.194],['und',4.937,2.31,diagonal,4.67],
 ['steer',5.444,.294,d],['growth',24.97,2.9,d,21],['eighth',47.342,3.34,diagonal,23],
 ['chicane',48.922,1.18,top,2.92],['disperse',50.357,.62,top,1.82],['diamond',50.90,.104,diagonal,.932],
 ['bragg',50.90,.083,side],['notch',50.90,.091,top],['wake',50.946,.128,diagonal],
 ['delay',52.076,.357,top,1.47],['overlap',53.315,.627,diagonal,1.42],
 ['seed',54.661,.391,d,1.56],['organize',68.457,.741,diagonal,15],
 ['narrow',92.074,1.61,top,26],['power',116.03,1.82,diagonal,25],
 ['twentyone',UH,3.31,d,19],['divert',UH+hxDump.rear,4.35,side,6.3,'dump'],
 ['screen',UH+hxDump.screen,1.218,d,4.52,'dump'],['hardstop',UH+hxDump.end,2.04,side,3.07,'dump'],
 ['xss',UH+4,2.2,d,11.9,'out']
];
const stages=list=>list.slice(1).map(([k])=>'pf-'+k);
export const softStages=stages(soft),hardStages=stages(hard),felStages=[...softStages,...hardStages];
export const felEntry=softFeedEnd,felEnd={focus:hxWorld([4,0,0]),distance:2.2,direction:unit(d)};
const lookup=Object.fromEntries(felStages.map((id,i)=>[id,i]));
export function felState(id,f){
 const i=lookup[id];if(i===undefined)return null;
 const hx=i>=softStages.length,n=i-(hx?softStages.length:0),frames=hx?hard:soft,B=hx?HX:SX,dump=hx?hxDump:sxDump;
 const a=frames[n],b=frames[n+1],key=b[0],type=b[5]||'und',back=type==='return';
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]);
 const rise=peak/a[2]>1.08,fall=peak/b[2]>1.08;
 const q=peak>1.13&&b[4]?ease(f,rise?.268:0,fall?.732:1):u;
 const zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const distance=b[4]?zoom(zoom(a[2],peak,ease(f,0,.391)),b[2],ease(f,.609,1)):zoom(a[2],b[2],u);
 const dir=unit(mix(unit(a[3]),back?feedFork.direction:unit(b[3]),u));
 const direction=unit(mix(dir,unit([-.053,1,.193]),ease(distance,30,166)));
 const length=B.length,x=lerp(a[1],b[1],q),dx=x-length,z=x-R;
 const light=t=>hx?hxWorld([t-UH,0,0]):sssAt(t-R);
 let point=type==='und'?pathPoint(B,x,scale(B)):type==='dump'?dump.at(dx):light(x);
 if(back)point=mix(sssEnd,feedFork.focus,q);
 else if(a[5]==='dump'&&type==='out')point=mix(dump.at(dump.end),light(b[1]),q);
 const focus=point;
 const gain=felAt(B,Math.min(x,length)),field=lengthInField(B,x),periods=field/B.period;
 const count=moduleAt(B,x),seg=back?null:B.modules.find(m=>m.start<=x&&x<=m.end);
 // Alternate complete helicity scans. Only one CCD frame is exposed
 // at a time. During reversal the two scans meet at the high-energy end.
 const scan=key==='scan',diff=key==='xmcd';
 const sweep=scan?(f<.5?ease(f,0,.44):1-ease(f,.56,1)):diff||key==='magnet'?u:null;
 const helical=key==='film'?u:key==='rotate'?Math.cos(Math.PI*u):
  scan?-Math.cos(Math.PI*ease(f,.44,.56)):n>=31&&n<=39?-1:1;
 const h=helical<0?-1:1,j=Math.round(u*28);
 const reading=sweep===null?(i<28||i>41?edgePoints[30]:null):edgePoints[Math.round(sweep*80)];
 const E=reading?.E??776;
 const plus=reading?.plus??acquire(E,1,h>0?j:(j+11)%29);
 const minus=reading?.minus??acquire(E,-1,h<0?j:(j+11)%29);
 const pulse=h===1?plus:minus,opposite=h===1?minus:plus;
 const theta=key==='match'?(1-u)*Math.PI:0;
 return {stage:id,key,i,n,hx,B,f,u,q,x,z,dx,back,type,point,focus,distance,direction,dump,light:light(x),
  periods,field,count,seg,gain,delay:hx?delayAt(x):0,phase:theta,helical,pulse,opposite,E,plus,minus,delta:plus.depth-minus.depth,turning:scan&&f>.44&&f<.56};
}
