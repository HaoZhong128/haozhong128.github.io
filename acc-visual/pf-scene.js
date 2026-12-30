import {pf,frames} from './pf-ui.js';
import {PF as R} from './pf-feed.js';
import {kekPlan} from './pf-kek.js';
import {pfRing as ring,pfMagnets,pfIDs,pfRF,pfPorts} from './pf-ring-orbit.js';
import {buildPfRing} from './pf-ring-view.js';
import {buildEnd} from './pf-end-view.js';
import {endPath} from './pf-end.js';
import {add,mul} from './pf-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[frames.injector,{...frames.ring,build:buildPfRing},{...frames.optics,system:'end',build:buildEnd}];
const at=s=>R.world(ring.at(s)),dir=s=>R.dir(ring.dir(s)),optical=s=>frames.optics.world(endPath.at(s));
function plan(kit){
 kekPlan(kit,R);
 const {rail,group,box,rod,pin}=kit;
 const blue=0x176ab0,violet=0x7742af,teal=0x008c83,orange=0xc56832;
 rail('pf-lap',at,0,ring.C,420,3.85,blue,0,3.5);
 for(const m of pfMagnets)if(m.type==='B'){
  const g=group(m.name,'pf-bend',at(m.s),dir(m.s));
  box(g,0,0,0,6.7,5.6,2.36,teal);
 }
 for(const m of pfIDs){
  const g=group(m.name,m.i===14?'pf-vline':'pf-ports',at(m.s),dir(m.s));
  box(g,0,0,0,5.7,5.3,Math.max(1.2,m.l),m.i===14?violet:0x163859);
 }
 for(const m of pfRF){
  const g=group(m.name,'pf-copper',at(m.s),dir(m.s));rod(g,0,0,0,3.67,1.05,orange,'z');
 }
 for(const m of pfPorts)if(m.i!==14){
  const axis=s=>R.world(add(m.p,mul(m.t,s)));
  rail('pf-ports',axis,0,28,1,1.4,0xc5943a,.89,1.41);
 }
 rail('pcFan',optical,0,endPath.end,55,2.84,violet,2.04,2.38);
 const lab=group('14C2','pcSplit',optical(endPath.end),frames.optics.dir([1,0,0]));
 box(lab,0,1.8,0,9.8,8.2,10.9,violet);box(lab,0,6.3,0,8.2,1.3,8.3,0xc39feb);
 pin('PF · 187 m','PF · 187 m',at(42),'pf-lap');
 pin('14C2 · 17.8 keV','14C2 · 17.8 keV',optical(endPath.end),'pcSplit');
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.5)return k==='linac'?s.key==='topup':s.key==='ports'||s.key==='vline';
 if(k==='linac')return near(R.exit,3);
 if(k==='end')return near(optical(4),8);
 return near(R.exit,4)||near(optical(4),9);
}
export const buildPf=kit=>makeSite(kit,pf,parts,plan,show);
const sketch='<g transform="translate(0,19)"><path stroke="#1d527a" d="M25 27H10a6 6 0 0 0 0 12H50"/><path stroke="#078374" d="M50 39L67 33L79 23"/><circle stroke="#1674b9" cx="79" cy="12" r="11"/><path stroke="#7b42b0" d="M69 8L49 28"/></g>';
const links=[['feed-cathode','200 kV','Gun','电子枪'],['feed-pfkick','PFBT','171 m'],['pf-clear','PF','Injection','注入'],['pcSplit','BL-14C2','CT']];
export const mountPfScene=(host,opts,mount)=>showSite(host,opts,mount,buildPf,pf,'BL-14C2',sketch,links,.000031);
