import {soleil} from './soleil-ui.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,gun,layout} from './soleil-feed-orbit.js';
import {soleilRing as S,soleilIDs,soleilPorts,soleilRF,SOLEIL,desirWorld,desirDirection} from './soleil-ring-orbit.js';
import {endPath} from './soleil-end.js';
import {buildFeed} from './soleil-feed-view.js';
import {buildSoleilRing} from './soleil-ring-view.js';
import {buildEnd} from './soleil-end-view.js';
import {add,mul} from './soleil-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildSoleilRing},{system:'end',build:buildEnd,world:desirWorld,dir:desirDirection}];
const optical=x=>desirWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 const teal=0x007d75,blue=0x165ca6,navy=0x123d60,lilac=0x7541ae,copper=0xbc5b29;
 for(const [p,id,c,r] of [[L,'feed-surface',copper,.66],[B,'feed-initial',0x9c4d27,.60],[R,'feed-lattice',teal,.705],[H,'feed-entrant',0xc46628,.661],[S,'soleil-turn',blue,.754]]){
  rail(id,p.at,0,p.C,Math.ceil(p.C*2.23),r,c,0,r);
  for(const m of p.mag||[]){
   const g=group(m.name,id,p.at(m.s),p.dir(m.s));box(g,0,0,0,1.73,1.63,Math.max(.62,m.L*.954),p===R?0x009888:c);
  }
 }
 for(const x of [gun.c1,gun.c2]){
  const q=group('3 GHz','feed-s1',L.at(x+gun.len*.5),L.dir(x));rod(q,0,0,0,.958,gun.len,copper,'z');
 }
 for(const m of SOLEIL.B){
  const g=group(m.name,'soleil-b1',S.at(m.s),S.dir(m.s));
  box(g,0,0,0,2.06,2.18,m.l*1.84,blue);
 }
 for(const m of soleilIDs){
  const hu=m.name==='DESIRS',g=group(m.name,hu?'soleil-desirs':'soleil-canted',m.p,m.t);
  box(g,0,.14,0,1.93,2.04,m.l,hu?lilac:navy);
 }
 for(const z of soleilRF)rod(group('352 MHz','soleil-cm',S.at(z),S.dir(z)),0,0,0,1.137,.937,copper,'z');
 rod(group('RF','feed-rfbo',R.at(layout.rf),R.dir(layout.rf)),0,0,0,1.008,1.26,copper,'z');
 for(const m of soleilPorts)if(m.name!=='DESIRS')rail('soleil-canted',x=>add(m.p,mul(m.t,x)),0,23,2,.438,0xb58049,.326,.405);
 rail('dsBand',optical,0,endPath.end,320,.82,lilac,.665,.761);
 for(const x of [20.31,28.5,33.4,42.7,46.4]){
  const last=x>45,g=group('DESIRS',last?'dsMobile':'dsPair',optical(x),desirDirection(endPath.dir(x)));
  box(g,0,.33,0,last?5.86:2.59,last?3.97:2.7,last?5.91:2.34,last?lilac:navy);
  if(last)box(g,0,2.46,0,4.98,.67,5,0xc79dfe);
 }
 pin('HELIOS','HELIOS',L.at(6),'feed-surface').overviewShift=82;
 pin('LT2','LT2',H.at(22),'feed-entrant').overviewShift=-19;
 pin('BO · 156.6 m','增强器 · 156.6 m',R.at(8),'feed-lattice').overviewShift=-64;
 pin('SR · 354.1 m','储存环 · 354.1 m',S.at(150),'soleil-turn').overviewShift=-9;
 pin('HU640','HU640',optical(0),'soleil-vertical').overviewShift=19;
 pin('DESIRS','DESIRS',optical(44),'dsMobile').overviewShift=-43;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.5)return false;
 if(s.part==='linac'&&s.distance>46)return false;
 if(k==='linac')return near([0,0,0],8);
 if(k==='end')return near(optical(6),12);
 return near([0,0,0],9)||near(optical(6),12);
}
export const buildSoleil=kit=>makeSite(kit,soleil,parts,plan,show);
const sketch='<circle cx="45" cy="42" r="38" stroke="#1668af"/><circle cx="30" cy="36" r="16" stroke="#007d6a"/><path stroke="#b76028" d="M24 21L40 4M45 36L59 32"/><path stroke="#8541b5" d="M83 42V73l5 6-7-6"/>';
const links=[["feed-surface","LI","HELIOS"],["feed-lattice","BO","3 Hz"],["feed-entrant","LT2","21 mm"],["soleil-turn","SR","2.75 GeV"],["soleil-vertical","HU640","VUV"],["dsSplit","DESIRS","FT"]];
export const mountSoleilScene=(host,opts,mount)=>showSite(host,opts,mount,buildSoleil,soleil,'DESIRS',sketch,links,5e-7);
