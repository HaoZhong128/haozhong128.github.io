import {sp8} from './sp8-ui.js';
import {feedLine as L,feedTR as H,modules,compressors,layout} from './sp8-feed-orbit.js';
import {sp8Ring as S,sp8IDs,sp8Ports,sp8Stations,SP8,nrsWorld,nrsDirection} from './sp8-ring-orbit.js';
import {endPath} from './sp8-end.js';
import {buildFeed} from './sp8-feed-view.js';
import {buildSp8Ring} from './sp8-ring-view.js';
import {buildEnd} from './sp8-end-view.js';
import {add,mul} from './sp8-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildSp8Ring},{system:'end',build:buildEnd,world:nrsWorld,dir:nrsDirection}];
const optical=x=>nrsWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 const green=0x008773,blue=0x195da5,navy=0x163d5b,lilac=0x7e40ad,copper=0xb55c25;
 for(const [p,id,c,r] of [[L,'feed-cerium',copper,4.06],[H,'feed-choice',green,3.31],[S,'sp8-close',blue,4.63]]){
  rail(id,p.at,0,p.C,Math.ceil(p.C*.66),r,c,0,r);
 }
 for(let j=0;j<modules.length;j+=2){
  const m=modules[j],g=group('SACLA','feed-bank',L.at((m.a+m.b)/2),L.dir((m.a+m.b)/2));
  rod(g,0,0,0,6.53,7.24,copper,'z');
 }
 for(const m of H.mag){
  const g=group(m.name,'feed-transport',H.at(m.s),H.dir(m.s));box(g,0,0,0,10.96,10.35,Math.max(7,m.L),0x11665d);
 }
 for(let j=0;j<29;j++){
  const x=19+j*19.46;
  const g=group('XSBT','feed-transport',H.at(x),H.dir(x));box(g,0,0,0,7.71,8.38,6.2,green);
 }
 const jt=group('XSBT','feed-join',H.at(layout.junction),H.dir(layout.junction));box(jt,0,.96,0,16.1,15.1,19.83,navy);
 for(const m of SP8.B){
  const g=group(m.name,'sp8-dipole',S.at(m.s),S.dir(m.s));box(g,0,0,0,11.31,11.48,m.l*3.04,m.match?0x367fb4:blue);
 }
 for(const m of sp8IDs){
  const hit=m.port===35,g=group(m.name,hit?'sp8-inside':'sp8-normal',m.p,m.t);
  box(g,0,.64,0,12.47,11.73,Math.max(10.9,m.l),hit?lilac:navy);
 }
 for(const {s} of sp8Stations)rod(group('RF','sp8-station',S.at(s),S.dir(s)),0,0,0,7.55,12.89,copper,'z');
 for(const m of sp8Ports)if(Math.abs(m.s-SP8.source)>1)rail('sp8-quadrants',x=>add(m.p,mul(m.t,x)),0,35.1,2,1.81,0xba8247,1.53,1.92);
 rail('nsIso',optical,0,endPath.end,96,3.51,lilac,2.63,2.97);
 const q=group('NRS1','nsTarget',optical(45),nrsDirection([1,0,0]));
 box(q,0,2,0,18.55,15.3,18.81,lilac);box(q,0,11.38,0,16.24,4.12,15.78,0xbe9af0);
 pin('SACLA','SACLA',L.at(58),'feed-cerium').overviewShift=31;
 pin('XSBT · 603 m','XSBT · 603 m',H.at(85),'feed-choice').overviewShift=-5;
 pin('304 m','304 米',H.at(304),'feed-join').overviewShift=-45;
 pin('C01 · 8 GeV','C01 · 8 GeV',S.at(0),'sp8-xsbt').overviewShift=-15;
 pin('SR · 1436 m','储存环 · 1436 m',S.at(673),'sp8-close').overviewShift=5;
 pin('BL35XU','BL35XU',optical(37),'nsTarget').overviewShift=-32;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.5)return k==='end'&&s.key==='quadrants';
 if(k==='linac')return near([0,0,0],17);
 if(k==='end')return near(optical(4),12);
 return near([0,0,0],15)||near(optical(4),12);
}
export const buildSp8=kit=>makeSite(kit,sp8,parts,plan,show);
const sketch='<circle cx="68" cy="44" r="26" stroke="#1862ad"/><path d="M3 56L26 45" stroke="#b76028"/><path d="M26 45Q36 41 41 55T68 70" stroke="#008875"/><path d="M44 34L38 49" stroke="#8643af"/>';
const links=[["feed-cerium","SACLA",""],["feed-choice","XSBT","8 GeV"],["sp8-bump","C01",""],["sp8-gap","SR","H"],["sp8-nrs","BL35XU",""],["nsBeat","NRS1","⁵⁷Fe"]];
export const mountSp8Scene=(host,opts,mount)=>showSite(host,opts,mount,buildSp8,sp8,'BL35XU · NRS1',sketch,links,4.2e-7);
