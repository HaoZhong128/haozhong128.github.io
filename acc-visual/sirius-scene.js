import {sirius} from './sirius-ui.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,section,layout} from './sirius-feed-orbit.js';
import {siriusRing as S,siriusIDs,siriusPorts,SIRIUS,carnaubaWorld,carnaubaDirection} from './sirius-ring-orbit.js';
import {endPath} from './sirius-end.js';
import {buildFeed} from './sirius-feed-view.js';
import {buildSiriusRing} from './sirius-ring-view.js';
import {buildEnd} from './sirius-end-view.js';
import {add,mul} from './sirius-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildSiriusRing},{system:'end',build:buildEnd,world:carnaubaWorld,dir:carnaubaDirection}];
const optical=x=>carnaubaWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 const green=0x008171,mint=0x1b9e96,blue=0x1661aa,navy=0x10395a,violet=0x7638ab,copper=0xbc5c28;
 for(const [p,id,col,r]of [[L,'feed-filament',copper,.93],[B,'feed-negative',0x965122,.842],[R,'feed-boost',green,.95],[H,'feed-sync',0xc65528,.975],[S,'sirius-ring',blue,1.09]]){
  rail(id,p.at,0,p.C,Math.ceil(p.C*1.84),r,col,0,.89*r);
  for(const m of p.mag||[]){
   const g=group(m.name,id,p.at(m.s),p.dir(m.s));
   box(g,0,0,0,p===R?2.46:2.65,2.54,Math.max(1,m.L*.937),p===R?mint:navy);
  }
 }
 for(const m of section){
  const g=group('S-band','feed-acc1',L.at(m.x),L.dir(m.x));rod(g,0,0,0,1.56,m.b-m.a,copper,'z');
 }
 for(const m of SIRIUS.B){
  const bc=m.family==='BC';
  const g=group(m.name,bc?'sirius-core':'sirius-five',S.at(m.s),S.dir(m.s));
  box(g,0,0,0,bc?3.46:2.65,bc?3.21:2.56,Math.max(1.16,m.l),bc?navy:blue);
 }
 for(const m of siriusIDs){
  const g=group(m.name,m.sector===6?'sirius-vpu':'sirius-ports',m.p,m.t);
  box(g,0,0,0,3.1,2.87,Math.max(1.8,m.l),m.sector===6?violet:navy);
 }
 for(const [p,x] of [[R,layout.rf],[S,SIRIUS.R1],[S,SIRIUS.R2]]){
  const g=group('RF',p===R?'feed-petra':'sirius-twin',p.at(x),p.dir(x));
  rod(g,0,0,0,1.69,2.23,copper,'z');
 }
 for(const m of siriusPorts)if(m.name!=='CARNAÚBA')rail('sirius-ports',x=>add(m.p,mul(m.t,x)),0,29,2,.695,0xbf8846,.56,.65);
 rail('srVpu',optical,0,endPath.end,88,1.31,violet,1.13,1.36);
 for(const m of [26,54,130]){
  const g=group('CARNAÚBA',m===130?'srMono':'srFocus',optical(m),carnaubaDirection(endPath.dir(m)));
  box(g,0,.28,0,3.64,3.93,5.51,navy);
 }
 const g=group('TARUMÃ','srGrain',optical(endPath.end),carnaubaDirection(endPath.dir(endPath.end)));
 box(g,0,.7,0,8.3,6.38,7.16,violet);box(g,0,4,0,7.37,1.44,6.27,0xb8a3ec);
 pin('LI · 150 MeV','直线 · 150 MeV',L.at(4),'feed-filament').overviewShift=-21;
 pin('TS · 3 GeV','注入线 · 3 GeV',H.at(22),'feed-sync').overviewShift=11;
 pin('BO · 496.8 m','增强器 · 496.8 m',R.at(365),'feed-boost').overviewShift=98;
 pin('SI · 518.4 m','储存环 · 518.4 m',S.at(238),'sirius-ring');
 pin('06SB · VPU29','06SB · VPU29',optical(1),'sirius-vertical').overviewShift=36;
 pin('TARUMÃ','TARUMÃ',optical(130),'srGrain').overviewShift=-49;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.5)return k==='end'&&s.key==='ports';
 if(s.part==='linac'&&s.distance>74)return false;
 if(k==='linac')return near([0,0,0],5);
 if(k==='end')return near(optical(4),8);
 return near([0,0,0],4)||near(optical(4),9);
}
export const buildSirius=kit=>makeSite(kit,sirius,parts,plan,show);
const sketch='<g transform="translate(7 4)"><circle stroke="#1962aa" cx="36" cy="35" r="31"/><circle stroke="#06887a" cx="36" cy="35" r="25"/><path stroke="#b76028" d="M14 26L29 13L40 4"/><path stroke="#7d43ac" d="M67 35V79"/></g>';
const links=[['feed-filament','LI','150 MeV'],['feed-boost','BO','3 GeV'],['sirius-kick','NLK','Injection','注入'],['sirius-five','SI','5BA'],['sirius-vertical','06SB','VPU'],['srScan','TARUMÃ','XRF']];
export const mountSiriusScene=(host,opts,mount)=>showSite(host,opts,mount,buildSirius,sirius,'CARNAÚBA · TARUMÃ',sketch,links,.000001);
