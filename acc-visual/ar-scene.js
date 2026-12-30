import {ar,frames} from './ar-ui.js';
import {AR as R} from './pf-feed.js';
import {kekPlan} from './pf-kek.js';
import {arRing as ring,arMagnets,arIDs,arRF,arPorts,testPath} from './ar-ring-orbit.js';
import {buildArRing} from './ar-ring-view.js';
import {buildEnd} from './ar-end-view.js';
import {endPath} from './ar-end.js';
import {add,mul} from './pf-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[frames.injector,{...frames.ring,build:buildArRing},{...frames.optics,system:'end',build:buildEnd}];
const at=s=>R.world(ring.at(s)),dir=s=>R.dir(ring.dir(s)),optical=s=>frames.optics.world(endPath.at(s));
const test=s=>R.world(testPath(s).p);
function plan(kit){
 kekPlan(kit,R);
 const {rail,group,box,rod,pin}=kit;
 const blue=0x1569b3,violet=0x7342ad,teal=0x028881,orange=0xd36b32;
 rail('ar-lap',at,0,ring.C,637,5.56,blue,0,3.5);
 for(const m of arMagnets)if(m.type==='B'){
  const g=group(m.name,'ar-bend',at(m.s),dir(m.s));
  box(g,0,0,0,7.1,5.56,3.15,teal);
 }
 for(const m of arIDs){
  const nw=m.name.startsWith('NW14');
  const g=group(m.name,nw?'ar-u20':'ar-ports',at(m.s),dir(m.s));
  box(g,0,0,0,7.28,6.53,Math.max(2.4,m.l),nw?violet:0x17365c);
 }
 for(const m of arRF){
  const g=group(m.name,'ar-aps',at(m.s),dir(m.s));rod(g,0,0,0,4.31,3.5,orange,'z');
 }
 for(const m of arPorts)if(m.name!=='NW14-36'){
  const axis=s=>R.world(add(m.p,mul(m.t,s)));
  rail('ar-ports',axis,0,34,1,1.97,0xc5943a,.89,1.41);
 }
 rail('ar-se2',test,0,20.3,60,3.62,orange,2.15,2.46);
 const target=group('SE2A','ar-test',test(20.3),R.dir(testPath(20.3).t));
 box(target,0,2.3,0,7.58,7.4,6.38,orange);
 rail('arClock',optical,0,endPath.C,63,4.26,violet,2.17,2.56);
 const lab=group('NW14A','arBragg',optical(endPath.C),frames.optics.dir([1,0,0]));
 box(lab,0,2.55,0,9.2,8.32,10.9,violet);box(lab,0,7.13,0,8.2,1.45,8.3,0xc39feb);
 pin('PF-AR · 377.26 m','PF-AR · 377.26 m',at(191),'ar-solo');
 pin('SE2A','SE2A',test(20.3),'ar-se2').overviewShift=-78;
 pin('NW14A','NW14A',optical(endPath.C),'arClock');
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.5)return k==='end'&&(s.key==='ports'||s.key==='u20'||s.key==='clock');
 if(k==='linac')return near(R.exit,4);
 if(k==='end')return near(optical(4),9);
 return near(R.exit,6)||near(optical(4),10);
}
export const buildAr=kit=>makeSite(kit,ar,parts,plan,show);
const sketch='<path stroke="#1d527a" d="M25 27H10a6 6 0 0 0 0 12H46"/><path stroke="#078374" d="M46 39H73"/><circle stroke="#1674b9" cx="73" cy="55" r="16"/><path stroke="#7b42b0" d="M80 41L94 48"/><path stroke="#c46526" d="M57 57L59 37"/>';
const links=[['feed-cathode','200 kV','Gun','电子枪'],['feed-arkick','ARBT','320 m'],['ar-se2','SE2A','Test','测试束'],['arClock','NW14A','XAS']];
export const mountArScene=(host,opts,mount)=>showSite(host,opts,mount,buildAr,ar,'NW14A',sketch,links,.000017);
