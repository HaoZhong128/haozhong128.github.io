import {pls} from './pls-ui.js';
import {feedLine as F,feedTR as B,modules,mag} from './pls-feed.js';
import {plsRing as R,plsMagnets,plsIDs,plsRF,plsPorts,nineWorld,nineDirection} from './pls-ring-orbit.js';
import {endPath} from './pls-end.js';
import {buildFeed} from './pls-feed-view.js';
import {buildPlsRing} from './pls-ring-view.js';
import {buildEnd} from './pls-end-view.js';
import {add,mul} from './pls-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildPlsRing,context:B},{system:'end',build:buildEnd,world:nineWorld,dir:nineDirection}];
const optical=s=>nineWorld(endPath.at(s));
function plan({group,rail,box,rod,pin}){
 const blue=0x156bad,mint=0x048780,violet=0x723cb5,copper=0xb86022;
 rail('feed-cathode',F.at,0,F.C,1,1.84,0x164168,0,1.74);
 for(const m of modules){
  const g=group(m.name,m.j?'feed-switch':'feed-capture',F.at(m.s),F.dir());
  box(g,0,0,0,3.87,3.44,m.b-m.a,copper);
  if(m.j)for(const x of [-1,1])rod(g,-1.18,2.1,m.pair-m.s+x*.89,.78,2.18,blue,'y');
 }
 rail('feed-rise',B.at,0,B.C,172,1.52,mint,0,1.46);
 for(const x of Object.values(mag)){
  const g=group('BTL',x<12?'feed-hb1':'feed-rise',B.at(x),B.dir(x));
  box(g,0,0,0,4.5,4.7,2.88,0x134c68);
 }
 rail('pls-ring',R.at,0,R.C,500,2.09,blue,0,2.32);
 for(const m of plsMagnets)if(m.type==='B'){
  const g=group(m.name,'pls-b1',R.at(m.s),R.dir(m.s));
  box(g,0,0,0,4.97,4.33,2.41,mint);
 }
 for(const m of plsIDs){
  const g=group(m.name,m.name==='9A'?'pls-motion':'pls-ports',m.p,m.t);
  box(g,0,0,0,4.59,4.38,Math.max(m.l,1.81),m.name==='9A'?violet:0x113a57);
 }
 for(const m of plsRF){
  const g=group(m.name,'pls-srf',R.at(m.s),R.dir(m.s));
  rod(g,0,0,0,2.77,2.33,copper,'z');
 }
 for(const m of plsPorts)if(m.name!=='9A'){
  rail('pls-ports',x=>add(m.p,mul(m.t,x)),0,m.type==='ID'?29:23,1,.91,m.active?0xbc8849:0x9babbf,.774,.88);
 }
 rail('plWhite',optical,0,endPath.end,53,1.81,violet,1.35,1.56);
 const g=group('9A','plHeight',optical(endPath.end-2),nineDirection([1,0,0]));
 box(g,0,.48,0,7.68,5.82,8.73,violet);box(g,0,3.6,0,6.69,1.04,7.67,0xb5a0e2);
 pin('80 kV','80 kV',F.at(5),'feed-cathode');
 pin('Linac · 170 m','直线 · 170 m',F.at(96),'feed-switch');
 pin('BTL · +6 m','输运 · 抬升 6 m',B.at(49),'feed-rise');
 pin('PLS-II · 3 GeV','储存环 · 3 GeV',R.at(161),'pls-ring').overviewShift=21;
 pin('9A · U-SAXS','9A · 超小角散射',optical(endPath.end),'plHeight').overviewShift=-88;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.5)return k==='end'?s.key==='ports':s.key==='topup';
 if(k==='linac')return near(B.at(B.C),5);
 if(k==='end')return near(optical(4),9);
 return near(B.at(B.C),5)||near(optical(4),9);
}
export const buildPls=kit=>makeSite(kit,pls,parts,plan,show);
const sketch='<g transform="translate(0 11)"><path stroke="#be6928" d="M4 37L44 51"/><path stroke="#078476" d="M44 51H72"/><circle stroke="#206cb7" cx="72" cy="31" r="20"/><path stroke="#7138b1" d="M55 21L44 40"/></g>';
const links=[['feed-cathode','80 kV','Gun','电子枪'],['feed-rise','BTL','+6 m'],['pls-pass','3 GeV','Ring','储存环'],['pls-fir','FIR','Feedback','反馈'],['pls-motion','9A','IVU20B'],['plPattern','GISAXS','Film','薄膜']];
export const mountPlsScene=(host,opts,mount)=>showSite(host,opts,mount,buildPls,pls,'9A',sketch,links,.0000001);
