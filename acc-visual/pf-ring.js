import {capturedCharge} from './pf-feed.js';
import {PF,pfRing as ring,track,offset,optics,pfRF,kickerCurrent,budget,selector,bl14World,bl14Direction,vertical} from './pf-ring-orbit.js';
import {TAU,unit,ease,mix,lerp,yaw,clamp} from './pf-time.js';
const {C,source,T}=PF;
const enter=[-.24,1,.52],side=[-.19,.39,1],cross=[-1,.15,.14],roof=[-.08,1,.212],
 diagonal=[-.32,.78,.88],above=[-.19,1,.495],end=[-.26,.79,1],top=unit([-.084,1,.258]);
const W=112,A=C*2,H=A+119.175,R=A+135.046,V=A+C+source;
const frames=[
 ['start',0,.172,enter],['clear',.132,.162,roof,.206],['past',.383,.253,diagonal,.417],
 ['kick',.915,.479,roof,.819],['slope',1.526,.63,above,.841],
 ['focus',2.287,.527,diagonal,.974],['bend',4.664,1.318,roof,2.26],
 ['restore',6.31,.426,above,1.94],['three',6.31,14.51,above],
 ['epu',8.43,2.17,diagonal],['short',15.985,.742,diagonal,8.34],
 ['compact',15.985,.121,cross],['beam',25.68,6.38,above,11.61],
 ['split',27.951,1.871,diagonal],['rf1',41.546,1.228,side,14.8],
 ['rf2',42.829,1.513,above,2.24],['mpw',52.449,1.377,diagonal,10.6],
 ['quad',58.702,.764,above,6.76],['sext',59.123,.396,diagonal,.816],
 ['lattice',72.42,2.65,above,14.2],['lap',C-8.83,4.69,above,W],
 ['quiet',C,.196,roof,9.11],['phase',A,.197,above,W],
 ['damp',A,.148,cross],['normal',A,W,top],['hybrid',A,W,top],['topup',A,W,top],
 ['drift',A,4.31,above,W],['timing',A+.782,.616,diagonal],
 ['bpm',A+2.514,.272,diagonal,1.961],['tune',A+2.514,.291,above],
 ['stabilize',A+2.514,7.31,above],['ports',A+2.514,W,top],
 ['pair',H-1.694,3.7,diagonal,W],['elliptic',H-1.69,.297,diagonal],
 ['flip',H+1.694,1.902,roof,11.1],['sgu',A+128.865,.639,above,8.41],
 ['loss',R-.75,.854,above,6.16],['copper',R,1.24,side,1.56],
 ['field',R,.896,cross],['stable',R,.837,diagonal],['sic',R+.448,.684,diagonal,.996],
 ['balance',R+1.306,1.206,side,1.497],['vline',V-.568,1.795,diagonal,W],
 ['coils',V-.396,.751,diagonal],['outer',V-.151,.298,side,.514],
 ['centre',V,.53,[-.06,.11,1]],['plane',V,.224,[-.45,.29,1]],['critical',V,.349,diagonal],
 ['return',V+.262,.417,side,.459],['light',V+1.423,1.131,above,1.534],
 ['exit',V+4,2.2,end,3.18]
];
export const pfStages=frames.slice(1).map(([k])=>'pf-'+k);
const ids=Object.fromEntries(pfStages.map((id,i)=>[id,i+1])),index=k=>ids['pf-'+k];
const dirs=frames.map(([k,s,d,v])=>d===W?top:k==='exit'?bl14Direction(unit(v)):yaw(ring.frame(s).theta,unit(v)));
export const pfEntry={focus:track(0).p,direction:dirs[0],distance:.172};
export const pfEnd={focus:bl14World([4,0,0]),direction:bl14Direction(unit(end)),distance:2.2};
export const bunchCurrent=(n,hybrid=0)=>n<131?lerp(1.8,400/131,hybrid):n===220?lerp(1.8,50,hybrid):n<250?1.8*(1-hybrid):0;
export function topup(t){
 const dt=1.e3*capturedCharge/PF.T;
 return 450-dt*clamp(t/.853)+dt*ease(t,.853,.907);
}
export function tuneSignal(turn,g=0){
 return Math.exp(-turn/41)*Math.cos(TAU*turn*(.4-.018*(1-g)));
}
export const leak=t=>.16*Math.sin(TAU*t+.214)+.041*Math.cos(TAU*t*3);
export function pfState(id,f){
 const n=ids[id];if(!n)return null;
 const a=frames[n-1],b=frames[n],key=b[0];
 f=clamp(f);const u=ease(f),peak=Math.max(b[4]||0,a[2],b[2]),far=peak>=W;
 const wideStart=a[2]===W,wideEnd=b[2]===W,zoom=(x,y,t)=>x*Math.pow(y/x,t);
 const q=b[4]?ease(f,wideStart?0:.289,wideEnd?1:.711):u;
 const s=lerp(a[1],b[1],q),loc=(s%C+C)%C;
 const distance=far||b[4]?zoom(zoom(a[2],peak,ease(f,0,.418)),b[2],ease(f,.582,1)):zoom(a[2],b[2],u);
 const wide=ease(distance,47,109),direction=unit(mix(unit(mix(dirs[n-1],dirs[n],u)),top,wide));
 const inject=n<=index('damp'),damp=key==='damp',t=inject?s*T/C:0,g=kickerCurrent(t);
 const flight=inject?track(s):null,X=s-V,onID=n>=index('coils');
 const envelope=damp?Math.exp(-5*u):inject?1:0;
 const x=damp?flight.x*envelope*Math.cos(7*TAU*u)*(1-ease(u,.8,1)):flight?.x||0;
 const bump=flight?.bump||0,w=vertical(X),opt=optics(s);
 const point=onID?X>=0?bl14World([X,0,0]):w.p:offset(s,x/1000);
 const focus=mix(point,ring.centre,wide),buckets=key==='normal'?1+Math.floor(u*249):250;
 const hybrid=key==='hybrid'?u:0,current=key==='topup'?topup(f):450;
 const corr=key==='stabilize'?u:key==='timing'?u:0;
 const select=key==='flip'?selector(150*clamp((f-.215)/.57)):null;
 const phase=key==='field'?PF.phi+2*TAU*u:key==='stable'?PF.phi+.387*Math.sin(TAU*u):PF.phi;
 return {stage:id,i:n-1,key,s,loc,point,focus,distance,direction,wide,q,u,f,t,g,bump,x,inject,damp,envelope,w,phase,select,
  stored:flight?.stored||ring.at(s),X,onID,buckets,hybrid,current,corr,...opt,...budget(loc)};
}
