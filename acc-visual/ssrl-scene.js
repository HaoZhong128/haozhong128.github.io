import {ssrl} from './ssrl-ui.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,gun,layout} from './ssrl-feed-orbit.js';
import {ssrlRing as S,ssrlIDs,ssrlPorts,ssrlRF,SSRL,exafsWorld,exafsDirection} from './ssrl-ring-orbit.js';
import {endPath} from './ssrl-end.js';
import {buildFeed} from './ssrl-feed-view.js';
import {buildSsrlRing} from './ssrl-ring-view.js';
import {buildEnd} from './ssrl-end-view.js';
import {add,mul} from './ssrl-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildSsrlRing},{system:'end',build:buildEnd,world:exafsWorld,dir:exafsDirection}];
const optical=x=>exafsWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 const teal=0x007d75,blue=0x165ca6,navy=0x123d60,lilac=0x7541ae,copper=0xbc5b29;
 for(const [p,id,c,r] of [[L,'feed-surface',copper,.413],[B,'feed-b1',0xa55225,.423],[R,'feed-revolve',teal,.526],[H,'feed-bts',0xc56020,.448],[S,'ssrl-ports',blue,.542]]){
  rail(id,p.at,0,p.C,Math.ceil(p.C*2.4),r,c,0,r);
  for(const m of p.mag||[]){
   if(m.name==='α')continue;
   const g=group(m.name,id,p.at(m.s),p.dir(m.s));const compact=p===R&&m.s>13&&m.s<36||p===H;
   box(g,0,0,0,compact?.676:1.33,compact?.716:1.19,Math.max(.62,m.L*.96),p===R?0x008d81:c);
  }
 }
 box(group('Alpha','feed-alpha',L.at(gun.alpha),L.dir(gun.alpha)),0,0,0,1.8,1.4,1.6,navy);
 for(const x of [gun.c1,gun.c2,gun.c3]){
  const q=group('S-band','feed-dlwg1',L.at(x+gun.len*.5),L.dir(x));rod(q,0,0,0,.78,gun.len,copper,'z');
 }
 for(const m of SSRL.B){
  const g=group(m.name,'ssrl-bend',S.at(m.s),S.dir(m.s));
  const nearBts=m.s>210||m.s<5;
  box(g,0,0,0,nearBts?.748:1.76,nearBts?.82:1.53,nearBts?1.52:1.87,blue);
 }
 for(const m of ssrlIDs){
  const g=group(m.name,'ssrl-ports',m.p,m.t);
  box(g,0,.14,0,m.slot===16?2.67:1.71,1.73,m.l,m.slot===16?0x903270:navy);
 }
 for(const z of ssrlRF)rod(group('RF','ssrl-station',S.at(z),S.dir(z)),0,0,0,.933,1.38,copper,'z');
 rod(group('RF','feed-rf',R.at(layout.rf),R.dir(layout.rf)),0,0,0,1.03,2.23,copper,'z');
 for(const m of ssrlPorts)if(m.name!=='BL4')rail('ssrl-ports',x=>add(m.p,mul(m.t,x)),0,13.8,2,.261,0xb58049,.26,.26);
 rail('cuFan',optical,0,endPath.end,152,.59,lilac,.56,.65);
 for(const x of [10,16,20]){
  const last=x===20,g=group('BL4-1',last?'cuFCC':'cuSlit',optical(x),exafsDirection(endPath.dir(x)));
  box(g,0,.32,0,last?4.52:1.78,last?3.09:2,last?4.26:1.8,last?lilac:navy);
  if(last)box(g,0,2.14,0,3.9,.68,3.44,0xbb99fb);
 }
 pin('LINAC · 120 MeV','直线 · 120 MeV',L.at(5.8),'feed-surface').overviewShift=38;
 pin('BTS','高能输运',H.at(29),'feed-bts').overviewShift=-39;
 pin('Booster · 134 m','增强器 · 134 m',R.at(60),'feed-revolve').overviewShift=-19;
 pin('SPEAR3','SPEAR3',S.at(95),'ssrl-ports').overviewShift=-34;
 pin('BL4 · 2 T','BL4 · 2 T',optical(0),'ssrl-wiggler').overviewShift=29;
 pin('BL4-1','BL4-1',optical(20),'cuFCC').overviewShift=34;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.44)return false;
 if(s.part==='linac'&&s.distance>31)return false;
 if(k==='linac')return near([0,0,0],16);
 if(k==='end')return near(optical(4),14);
 return near([0,0,0],16)||near(optical(4),14);
}
export const buildSsrl=kit=>makeSite(kit,ssrl,parts,plan,show);
const sketch='<ellipse cx="53" cy="31" rx="29" ry="25" stroke="#1966aa"/><ellipse cx="41" cy="67" rx="18" ry="14" stroke="#007d6b"/><path stroke="#bc602d" d="M58 70L68 79M52 58L44 55"/><path stroke="#8541b5" d="M80 37L84 57"/>';
const links=[["feed-alpha","α","120 MeV"],["feed-revolve","BO","134 m"],["feed-bts","BTS","3 GeV"],["ssrl-ports","SR","234 m"],["ssrl-wiggler","BL4","2 T"],["cuFCC","4-1","Cu K"]];
export const mountSsrlScene=(host,opts,mount)=>showSite(host,opts,mount,buildSsrl,ssrl,'BL4-1',sketch,links,0.000001);
