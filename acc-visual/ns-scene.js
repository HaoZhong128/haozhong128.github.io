import {ns} from './ns-ui.js';
import {feedLine,ltb,booster,feedTR,sections} from './ns-feed-orbit.js';
import {nsRing as ring,nsMagnets,nsRF,nsIDs,nsPorts,chxDirection,chxWorld} from './ns-ring-orbit.js';
import {chxPath} from './ns-chx.js';
import {buildFeed} from './ns-feed-view.js';
import {buildNsRing} from './ns-ring-view.js';
import {buildChx} from './ns-chx-view.js';
import {add,mul} from './ns-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'injector',build:buildFeed},{system:'ring',build:buildNsRing,context:feedTR},
 {system:'chx',build:buildChx,world:chxWorld,dir:chxDirection}];
const optical=s=>chxWorld(chxPath.at(s));
function plan({group,rod,box,rail,pin}){
 const navy=0x173f68,copper=0xbd642b,teal=0x007f79,blue=0x1566a8,plum=0x7844af;
 for(const [p,step,width,col,h]of [[feedLine,'feed-rf',3.7,navy,0],[ltb,'feed-dogleg',2.75,navy,0],
 [booster,'feed-ramp',3.44,teal,0],[feedTR,'feed-kick',2.85,copper,0],[ring,'ns-slots',5.1,blue,0]]){
  rail(step,p.at,0,p.C,Math.ceil(p.C/.76),width,col,h,width*.74);
 }
 const gun=group('YU-171','feed-gun',feedLine.at(0),feedLine.dir(0));
 rod(gun,0,0,0,3.8,5,blue,'z');rod(gun,0,0,-3.5,2.3,2.1,copper,'z');
 for(const m of sections){
  const b=group(m.name,'feed-fourth',feedLine.at(m.s),feedLine.dir(m.s));
  box(b,0,0,0,4.36,4.15,4.88,copper);box(b,0,2.31,0,3,.61,3.85,0xf2a449);
 }
 for(const q of booster.turns){
  const b=group(q.name,'feed-arc',booster.at(q.s),booster.dir(q.s));
  box(b,0,0,0,4.72,3.13,q.L,q.name.includes('BF')?teal:0x1d78b4);
 }
 for(const m of nsMagnets)if(m.type==='B'){
  const b=group(m.name,'ns-arc',ring.at(m.s),ring.dir(m.s));
  box(b,0,0,0,7.54,5.1,5.6,teal);box(b,0,2.72,0,5,.86,4.5,0x39a49d);
 }
 for(const m of nsRF){
  const b=group(m.id,'ns-cell',ring.at(m.s),ring.dir(m.s));
  rod(b,0,0,0,4.67,3.3,copper,'z');
 }
 for(const q of nsIDs){
  const b=group(q.name,q.name==='CHX'?'ns-field':q.type==='DW'?'ns-wigglers':'ns-ports',q.p,q.t);
  box(b,0,0,0,6.82,6.62,q.l+.32,q.name==='CHX'?plum:q.type==='DW'?0x9a415c:navy);
 }
 for(const p of nsPorts)if(p.name!=='CHX'){
  const beam=t=>add(p.p,mul(p.t,t));
  rail('ns-ports',beam,0,50,2,1.91,0xca9032,1.88,1.76);
 }
 rail('cxFront',optical,0,chxPath.end,82,3.7,plum,1.89,2.7);
 for(const s of [31.55,48.7,chxPath.end]){
  const h=group('CHX · '+s,s<40?'cxCrystal':s<60?'cxSample':'cxSpeckle',optical(s),chxDirection(chxPath.dir(s)));
  box(h,0,0,0,8,7,8,plum);box(h,0,4,0,7,1.45,6,0xa877d9);
 }
 pin('Linac · 170 MeV','直线 · 170 MeV',feedLine.at(0),'feed-gun');
 pin('Booster · 158.4 m','增强器 · 158.4 m',booster.at(.67*booster.C),'feed-turn');
 pin('C30','C30',feedTR.at(feedTR.C),'ns-blade');
 pin('3 GeV · 30 DBA','3 GeV · 30 个双弯单元',ring.at(4.75*ring.L),'ns-slots');
 pin('11-ID · CHX','11-ID · CHX',optical(48.7),'cxFront');
}
const show=(k,s,d,near)=>{
 if(s.part==='ring'&&s.wide>.56)return k==='injector'&&s.key==='topup';
 if(s.system==='booster'&&s.wide>.68)return false;
 if(d>40)return true;
 if(k==='injector')return near(feedTR.at(feedTR.C),5);
 if(k==='chx')return near(optical(4),12);
 return s.system==='booster'&&s.route==='bts'&&s.s>37||near(optical(4),12)||near(feedTR.at(feedTR.C),5);
};
export const buildNs=kit=>makeSite(kit,ns,parts,plan,show);
const sketch='<circle cx="53" cy="42" r="36" stroke="#176fad"/><circle cx="64" cy="20" r="8" stroke="#00857c"/><path stroke="#b86929" d="M74 34L57 23M65 13L79 18"/><path stroke="#7549b4" d="M54 78H7"/>';
const links=[['feed-gun','YU-171','Gun','电子枪'],['feed-ramp','170 → 3000 MeV'],['ns-blade','C30','Injection','注入'],['cxFront','11-ID','CHX']];
export const mountNsScene=(host,opts,mount)=>showSite(host,opts,mount,buildNs,ns,'CHX',sketch,links,.000002);
