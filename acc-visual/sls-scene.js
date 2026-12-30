import {sls} from './sls-ui.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,gun,layout} from './sls-feed-orbit.js';
import {slsRing as S,slsIDs,slsPorts,slsRF,slsMagnets,xilWorld,xilDirection} from './sls-ring-orbit.js';
import {endPath} from './sls-end.js';
import {buildFeed} from './sls-feed-view.js';
import {buildSlsRing} from './sls-ring-view.js';
import {buildEnd} from './sls-end-view.js';
import {add,mul} from './sls-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildSlsRing},{system:'end',build:buildEnd,world:xilWorld,dir:xilDirection}];
const optical=x=>xilWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 const teal=0x008070,blue=0x1562af,navy=0x153a59,lilac=0x7540ae,copper=0xbc5b29;
 for(const [p,id,c,r] of [[L,'feed-heater',copper,.47],[B,'feed-qa',0x954520,.5],[R,'feed-sector',teal,.52],[H,'feed-kick',0xc76b29,.45],[S,'sls-thirds',blue,.59]]){
  rail(id,p.at,0,p.C,Math.ceil(p.C*2.9),r,c,0,r);
  for(const m of p.mag||[]){
   const g=group(m.name,id,p.at(m.s),p.dir(m.s));box(g,0,0,0,1.18,1.33,m.L*.913,p===R?0x009888:c);
  }
 }
 for(const x of [gun.c1,gun.c2]){
  const q=group('3 GHz','feed-ac1',L.at(x+gun.len*.5),L.dir(x));rod(q,0,0,0,.81,gun.len,copper,'z');
 }
 for(const m of slsMagnets)if(['BN','BS','BE'].includes(m.family)){
  const sb=m.family==='BS',g=group(m.name,sb?'sls-sb':'sls-arc',S.at(m.s),S.dir(m.s));
  box(g,0,0,0,sb?1.79:1.22,sb?1.73:1.39,sb?1.32:.83,sb?navy:blue);
 }
 for(const m of slsIDs){
  const xil=m.name==='XIL-II',g=group(m.name,xil?'sls-u70':'sls-sectors',m.p,m.t);
  box(g,0,.14,0,1.43,1.72,m.l,xil?lilac:navy);
 }
 for(const z of slsRF)rod(group('500 MHz','sls-quartet',S.at(z),S.dir(z)),0,0,0,.868,.945,copper,'z');
 rod(group('RF','feed-mono',R.at(layout.rf),R.dir(layout.rf)),0,0,0,.882,1.14,copper,'z');
 for(const m of slsPorts)if(m.name!=='XIL-II')rail('sls-sectors',x=>add(m.p,mul(m.t,x)),0,14,2,.295,0xb58646,.212,.314);
 rail('xlPink',optical,0,endPath.end,162,.609,lilac,.44,.666);
 for(const x of [14.1,16.7,18.77,22,endPath.end]){
  const last=x===endPath.end,g=group('XIL-II',last?'xlWafer':'xlFocus',optical(x),xilDirection(endPath.dir(x)));
  box(g,0,.33,0,last?4.38:1.94,last?3.01:1.9,last?4.25:1.5,last?lilac:navy);
  if(last)rod(g,0,1.84,0,1.78,.486,0xc29bfc);
 }
 pin('LINAC · 100 MeV','直线 · 100 MeV',L.at(6),'feed-heater').overviewShift=-45;
 pin('BRTL · 2.7 GeV','BRTL · 2.7 GeV',H.at(14),'feed-kick').overviewShift=8;
 pin('BO · 270 m','增强器 · 270 m',R.at(65),'feed-sector').overviewShift=-109;
 pin('SR · 288 m','储存环 · 288 m',S.at(114),'sls-thirds').overviewShift=15;
 pin('U70','U70',optical(0),'sls-swing').overviewShift=60;
 pin('XIL-II','XIL-II',optical(33),'xlMeet').overviewShift=-14;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.5)return k==='end'&&s.key==='sectors';
 if(s.part==='linac'&&s.distance>53)return false;
 if(k==='linac')return near([0,0,0],10);
 if(k==='end')return near(optical(4),8);
 return near([0,0,0],8)||near(optical(4),9);
}
export const buildSls=kit=>makeSite(kit,sls,parts,plan,show);
const sketch='<circle cx="57" cy="43" r="35" stroke="#1668af"/><path d="M40 15Q87 2 87 52Q72 94 30 55Q21 29 40 15" stroke="#007d6a"/><path stroke="#8541b5" d="M27 60L6 24M6 24l7 6"/>';
const links=[["feed-heater","LI","100 MeV"],["feed-sector","BO","3 Hz"],["feed-kick","BRTL","Y3"],["sls-reverse","SR","7BA"],["sls-swing","U70","EUV"],["xlMeet","XIL-II","±1"]];
export const mountSlsScene=(host,opts,mount)=>showSite(host,opts,mount,buildSls,sls,'XIL-II',sketch,links,4.8e-8);
