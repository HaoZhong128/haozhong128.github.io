import {overviewRail} from './facility-overview.js';
import {bucket} from './tps-feed.js';
import {tools} from './facility-hardware.js';
import {tps} from './tps-ui.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,feedDump,gun,layout,Hq} from './tps-feed-orbit.js';
import {tpsRing as S,tpsIDs,tpsPorts,surveyedGaps,tpsRF,TPS,powderWorld,powderDirection} from './tps-ring-orbit.js';
import {endPath} from './tps-end.js';
import {buildFeed} from './tps-feed-view.js';
import {buildTpsRing} from './tps-ring-view.js';
import {buildEnd} from './tps-end-view.js';
import {add,mul} from './tps-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildTpsRing},{system:'end',build:buildEnd,world:powderWorld,dir:powderDirection}];
const optical=x=>powderWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 const teal=0x007d75,blue=0x1756a8,navy=0x14314f,lilac=0x7439ad,copper=0xc16525;
 for(const [p,id,c,r] of [[L,'feed-emission',copper,.66],[B,'feed-eleven',copper,.502],[R,'feed-rings',teal,.59],[H,'feed-separate',0xbe4f28,.526],[S,'tps-ports',blue,.76],[feedDump,'feed-ltd',0x88612a,.35]]){
  rail(id,p.at,0,p.C,Math.ceil(p.C*1.7),r,c,0,r);
  for(const m of p.mag||[]){
   const g=group(m.name,id,p.at(m.s),p.dir(m.s));
   box(g,0,0,0,1.8,1.89,Math.max(.7,m.L*1.135),p===R?0x00897d:c);
  }
 }
 for(const s of Hq)box(group('BTS Q','feed-align',H.at(s),H.dir(s)),0,0,0,1.28,1.28,.55,navy);
 rod(group('Cathode','feed-emission',L.at(0),L.dir(0)),0,0,0,1.32,2.38,0x8c4328,'z');
 for(const x of gun.tube)rod(group('S-band','feed-cells',L.at(x+gun.len*.5),L.dir(0)),0,0,0,1.13,gun.len,0xe59641,'z');
 for(const m of TPS.B)box(group(m.name,'tps-b1',S.at(m.s),S.dir(m.s)),0,0,0,2.41,2.16,m.l*1.23,blue);
 for(const m of tpsIDs){
  const g=group(m.name,m.port===19?'tps-cu15':'tps-ports',S.at(m.s),S.dir(m.s));
  box(g,0,.17,0,m.port===19?2.9:2.12,2.27,m.l*1.32,m.port===19?0xa82a7e:navy);
 }
 for(const m of surveyedGaps)box(group(m.name,'tps-ports',S.at(m.s),S.dir(m.s)),0,.17,0,2.12,2.27,Math.max(1.7,m.l),0x87929e);
 for(const [i,s] of tpsRF.entries())rod(group('SRF',i?'tps-s2rf':'tps-station',S.at(s),S.dir(s)),0,0,0,1.39,2.88,copper,'z');
 rod(group('PETRA','feed-petra',R.at(layout.rf),R.dir(layout.rf)),0,0,0,1.09,3.46,copper,'z');
 for(const m of tpsPorts)if(m.port!==19){
  const path=x=>add(m.p,mul(m.t,x));
  rail('tps-ports',path,0,27,2,.288,0x996439,.32,.39);
  box(group(m.name,'tps-ports',path(26.1),m.t),0,0,0,1.55,1.48,1.8,0x735a43);
 }
 rail('pdSource',optical,0,endPath.end,152,.864,lilac,.56,.65);
 for(const x of [21.6,25,28.5,32,46]){
  const last=x===46,g=group('19A1',last?'pdCircle':'pdDCM',optical(x),powderDirection(endPath.dir(x)));
  box(g,0,.32,0,last?6.54:2.49,last?4.4:2.37,last?6.7:2.15,last?lilac:navy);
  if(last)rod(g,0,2.68,0,2.45,1.93,0xb583e9,'y');
 }
 pin('LINAC · 150 MeV','直线 · 150 MeV',L.at(3),'feed-emission').overviewShift=-54;
 pin('Booster · 496.8 m','增强器 · 496.8 m',R.at(113),'feed-rings').overviewShift=-111;
 pin('BTS','BTS',H.at(16),'feed-separate').overviewShift=4;
 pin('TPS · 518.4 m','储存环 · 518.4 m',S.at(354),'tps-ports').overviewShift=125;
 pin('CU15','CU15',optical(0),'tps-cu15').overviewShift=72;
 pin('19A1','19A1',optical(46),'pdCircle').overviewShift=64;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.39)return false;
 if(s.part==='linac'&&s.distance>55)return false;
 if(k==='linac')return near([0,0,0],27)||near([-40,0,15],18)||near(S.centre,0);
 if(k==='end')return near(optical(4),12);
 return near([0,0,0],32)||near(optical(4),13)||near(S.centre,0);
}
// The wide shots isolate one ring at a time. These low-magnification
// silhouettes sit under the original centreline and shrink on manual zoom.
export function buildTps(kit){
 const site=makeSite(kit,tps,parts,plan,show),adjust=site.onDistance;
 const sleeves=[];
 for(const [key,orbit,mag] of [['linac',R,R.mag],['ring',S,TPS.B]]){
  const {group,box}=tools(kit,site.views[key].active);
  const g=group('Wide view · '+key,null);g.visible=false;
  const addMark=(name,id,s,L,w,color)=>{
   const at=group(name,id,orbit.at(s),orbit.dir(s),g);
   box(at,0,-.88,0,w,1.62,L,color);
  };
  for(const m of mag)addMark(m.name,key==='linac'?'feed-nine':'tps-dba',m.s,(m.L??m.l)*1.67,2.69,key==='linac'?0x007f77:0x1b69b8);
  if(key==='ring'){
   for(const m of tpsIDs)addMark(m.name,m.port===19?'tps-cu15':'tps-ports',m.s,m.l*1.24,3.58,m.port===19?0x9b3386:0x193c60);
   for(const m of surveyedGaps)addMark(m.name,'tps-ports',m.s,Math.max(2.2,m.l),3.2,0x87929e);
   tpsRF.forEach((s,i)=>addMark('SRF',i?'tps-s2rf':'tps-station',s,4,3.59,0xc76222));
  }else addMark('PETRA','feed-petra',layout.rf,4,3.47,0xbd5820);
  sleeves.push(g);
 }
 // Show the second ring while comparing the circumferences or bucket clocks.
 // The two sixfold lattices start 0.8 m apart in the storage-ring s convention.
 const parent=site.views.linac.active,{group,channel,pulse}=tools(kit,parent);
 const comparison=group('Concentric orbits','feed-rings');
 overviewRail(kit.THREE)(comparison,'feed-rings',S.at,0,S.C,980,1.14,0x1b5caa,-.23,.58);
 const reference=channel(comparison,0x923987,1,.99,22);
 site.onDistance=d=>{
  adjust(d);
  const u=Math.min(1,Math.max(0,(d-30)/157)),a=u*u*(3-2*u);
  const s=site.state,strobe=s?.stage==='feed-buckets';
  comparison.visible=parent.visible&&a>0&&(s?.stage==='feed-rings'||strobe||s?.stage==='feed-sine'&&s.f<.24);
  if(comparison.visible){
   const fade=s.stage==='feed-sine'?1-s.f/.24:1;
   Object.assign(comparison.children[0].material,{transparent:true,opacity:.86*a*fade,depthWrite:false});
   const phase=strobe?bucket(Math.round(24*s.t))/layout.hr:(s.x-layout.rf)/S.C;
   pulse(reference,[S.at(S.C*(1/6+phase)-.8)],1.56*a*fade);
  }
  for(const g of sleeves){
   g.visible=g.parent.visible&&a>0;
   if(g.visible)for(const m of g.children)m.scale.setScalar(a);
  }
 };
 return site;
}
const sketch='<circle cx="48" cy="42" r="38" stroke="#1966aa"/><circle cx="48" cy="42" r="31" stroke="#007d6b"/><path stroke="#bc602d" d="M27 23L48 11M38 12L47 4"/><path stroke="#8541b5" d="M75 69L59 85"/>';
const links=[["feed-shpb","RF","150 MeV"],["feed-rings","BR","496.8 m"],["feed-separate","BTS","3 GeV"],["tps-ports","TPS","518.4 m"],["tps-cu15","CU15","16 keV"],["pdCircle","19A1","XRD"]];
export const mountTpsScene=(host,opts,mount)=>showSite(host,opts,mount,buildTps,tps,'19A1',sketch,links,0.000001);
