import {nt} from './nt-ui.js';
import {feedLine,feedTR,rf,bends} from './nt-feed.js';
import {ntRing as ring,ntIDs,ntRF,rixsDirection,rixsWorld} from './nt-ring-orbit.js';
import {rixsPath} from './nt-rixs.js';
import {buildFeed} from './nt-feed-view.js';
import {buildNtRing} from './nt-ring-view.js';
import {buildRixs} from './nt-rixs-view.js';
import {add,mul} from './nt-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildNtRing,context:feedTR},
 {system:'rixs',build:buildRixs,world:rixsWorld,dir:rixsDirection}];
const instrument=s=>rixsWorld(rixsPath.at(s));
function layout({group,rod,box,rail,pin}){
 const navy=0x194873,copper=0xc16a32,green=0x00897c,blue=0x146ab0,purple=0x6742ab;
 const source=group('Y845','feed-cathode',feedLine.at(0));
 rod(source,0,0,0,3.1,5.8,navy,'x');rod(source,-3.3,0,0,2,1.3,copper,'x');
 pin('Y845','热阴极枪',feedLine.at(0),'feed-cathode');
 rail('feed-cavity',feedLine.at,0,feedLine.C,70,2.1,navy,0,1.7);
 for(const q of rf){
  const b=group(q.name,'feed-cb'+q.region,feedLine.at(q.s),feedLine.dir(q.s));
  box(b,0,0,0,3,2.6,1.96,copper);
  if(q.i%2===0)box(b,0,1.52,1.04,1.58,.56,2.81,0xe8ab48);
 }
 pin('C-band · 40','C 波段 · 40 管',feedLine.at(58),'feed-cb1');
 rail('feed-bt',feedTR.at,0,80,141,1.77,navy,0,1.48);
 for(const q of bends.slice(0,14)){
  const b=group(q.name,q.s<31?'feed-achromat':q.s<53?'feed-below':q.s<64?'feed-incline':'feed-bt3',feedTR.at(q.s),feedTR.dir(q.s));
  box(b,0,0,0,2.91,2,q.L,q.angle?green:purple);
 }
 rail('nt-fill',ring.at,0,ring.C,256,2.82,blue,0,2.05);
 for(let i=0;i<16;i++)for(const s of [5,9,12.8,16.8]){
  const z=i*ring.L+s,g=group('B-Q','nt-bq',ring.at(z),ring.dir(z));
  box(g,0,0,0,4.2,2.8,2.93,green);box(g,0,1.58,0,3,.4,2.4,0x31a5a0);
 }
 for(const rf of ntRF){
  const g=group(rf.id,'nt-station',ring.at(rf.s),ring.dir(rf.s));
  rod(g,0,0,0,2.31,.75,copper,'z');
 }
 for(const q of ntIDs){
  const primary=q.id==='02U',b=group(q.name,primary?'nt-apple':'nt-ports',q.p,q.t);
  box(b,0,0,0,3.46,3.85,q.l+1.6,primary?purple:0x365379);
  if(!primary)rail('nt-ports',u=>add(q.p,mul(q.t,u)),0,26,3,.97,0xc99340,.79,1);
 }
 rail('rxFront',instrument,0,76,86,1.7,purple,.34,1.46);
 rail('rxScatter',instrument,76,88,30,1.41,0x964588,.68,1.53);
 for(const s of [20,54.5,76,88]){
  const g=group('BL02U · '+s,s===88?'rxCCD':s===76?'rxSample':s>30?'rxGrating':'rxM0',instrument(s),rixsDirection(rixsPath.dir(s)));
  box(g,0,0,0,s<70?3:5.7,4.2,s<70?3.1:6,purple);
  box(g,0,2.26,0,s<70?2.4:4.5,.57,3,0xb277df);
 }
 pin('C04U · injection','C04U · 注入',feedTR.at(80),'feed-dc1');
 pin('3 GeV · 16 × 4BA','3 GeV · 16 × 4BA',ring.at(ring.L*6.25),'nt-fill');
 pin('BL02U · RIXS','BL02U · 二维谱仪',instrument(76),'rxFront');
}
function show(k,s,d,near){
 if(s.system==='ring'&&s.wide>.55)return k==='linac'&&s.key==='topup';
 if(d>25)return true;
 if(k==='linac')return near(feedTR.at(80),4)||near(feedTR.at(40.53),3);
 if(k==='rixs')return near(instrument(4),8);
 if(s.system==='linac')return s.tr>36&&s.tr<45||s.tr>74||near(feedTR.at(80),4);
 return near(instrument(4),8);
}
export const buildNt=kit=>makeSite(kit,nt,parts,layout,show);
const sketch='<path stroke="#bd6029" d="M5 75H49L63 65L78 61"/><circle cx="65" cy="42" r="23" stroke="#0872ad"/><path stroke="#7345b7" d="M63 65L95 67L89 72"/>';
const links=[['feed-cathode','Y845','Gun','电子枪'],['feed-below','BT','Underpass','下穿'],['nt-separation','C04U','Injection','注入'],['rxFront','BL02U','RIXS','二维谱仪']];
export const mountNtScene=(host,opts,mount)=>showSite(host,opts,mount,buildNt,nt,'BL02U',sketch,links);
