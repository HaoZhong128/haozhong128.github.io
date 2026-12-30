import {openLine,periodicRing} from './facility-orbits.js';
import {add,mul,sub} from './cls-time.js';
// Plan view of the injection layout. The 8 missing magnets make the BR
// centrally symmetric but it is neither circular nor concentric with the SR.
const rad=Math.PI/180,C=102.528,c=C/28,centre=[.87,0,4.36];
const bends=Array.from({length:28},(_,i)=>i).filter(i=>![0,2,11,13].includes(i%14))
 .map(i=>[(i+.5)*c,2.28,18*rad]);
const path=openLine([0,0,0],-6*rad,C,bends);
const shift=sub(centre,mul(path.at(C/2),.5));
const turn=s=>s-C*Math.floor(s/C);
export const BO={C,centre,bends,at:s=>add(path.at(turn(s)),shift),dir:s=>path.dir(turn(s))};
const cellBends=[4.76,9.48].map(s=>[s,1.87,15*rad]);
export const SR=periodicRing([0,0,0],165*rad,170.88,12,cellBends);
SR.bends=Array.from({length:12},(_,i)=>cellBends.map(([s,l,t])=>[s+14.24*i,l,t])).flat();
export const portS=4*14.24;
