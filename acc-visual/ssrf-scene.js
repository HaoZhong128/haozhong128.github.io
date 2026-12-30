import {ssrf} from './ssrf-ui.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,gun,layout} from './ssrf-feed-orbit.js';
import {ssrfRing as S,ssrfIDs,ssrfPorts,ssrfRF,SSRF,laueWorld,laueDirection} from './ssrf-ring-orbit.js';
import {endPath} from './ssrf-end.js';
import {buildFeed} from './ssrf-feed-view.js';
import {buildSsrfRing} from './ssrf-ring-view.js';
import {buildEnd} from './ssrf-end-view.js';
import {add,mul} from './ssrf-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildSsrfRing},{system:'end',build:buildEnd,world:laueWorld,dir:laueDirection}];
const optical=x=>laueWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 const teal=0x007d75,blue=0x165ca6,navy=0x123d60,lilac=0x7541ae,copper=0xbc5b29;
 for(const [p,id,c,r] of [[L,'feed-surface',copper,.66],[B,'feed-lab',0x9c4d27,.60],[R,'feed-arc',teal,.705],[H,'feed-h1',0xc46628,.661],[S,'ssrf-close',blue,.754]]){
  rail(id,p.at,0,p.C,Math.ceil(p.C*2.23),r,c,0,r);
  for(const m of p.mag||[]){
   const g=group(m.name,id,p.at(m.s),p.dir(m.s));box(g,0,0,0,1.73,1.63,Math.max(.62,m.L*.954),p===R?0x009888:c);
  }
 }
 for(const x of [gun.c1,gun.c2,gun.c3,gun.c4]){
  const q=group('S-band','feed-s1',L.at(x+gun.len*.5),L.dir(x));rod(q,0,0,0,1.055,gun.len,copper,'z');
 }
 for(const m of SSRF.B){
  const g=group(m.name,m.hb?'ssrf-super':'ssrf-dipole',S.at(m.s),S.dir(m.s));
  box(g,0,0,0,m.hb?3.52:2.31,m.hb?3.01:2.38,m.hb?2.76:m.l*1.48,m.hb?0x973d88:blue);
 }
 for(const m of ssrfIDs){
  const g=group(m.name,'ssrf-ports',m.p,m.t);
  box(g,0,.14,0,2.23,2.48,m.l,navy);
 }
 for(const z of ssrfRF)rod(group('RF','ssrf-station',S.at(z),S.dir(z)),0,0,0,1.44,2.27,copper,'z');
 for(const z of [layout.rf,layout.rf2])rod(group('RF','feed-rfpair',R.at(z),R.dir(z)),0,0,0,1.17,2.21,copper,'z');
 for(const m of ssrfPorts)if(m.name!=='BL03HB')rail('ssrf-ports',x=>add(m.p,mul(m.t,x)),0,22.47,2,.394,0xb58049,.343,.405);
 rail('laArc',optical,0,endPath.end,176,.925,lilac,.665,.831);
 for(const x of [20,23,26,36,51.85]){
  const last=x>50,g=group('BL03HB',last?'laSilicon':'laWhite',optical(x),laueDirection(endPath.dir(x)));
  box(g,0,.33,0,last?5.86:2.73,last?4.32:2.8,last?6.61:2.34,last?lilac:navy);
  if(last)box(g,0,2.98,0,5.04,.99,5.8,0xbb99fb);
 }
 pin('LINAC · 150 MeV','直线 · 150 MeV',L.at(8),'feed-surface').overviewShift=25;
 pin('HT','高能输运',H.at(26),'feed-h1').overviewShift=-26;
 pin('BO · 180 m','增强器 · 180 m',R.at(70),'feed-arc').overviewShift=-25;
 pin('SR · 432 m','储存环 · 432 m',S.at(237),'ssrf-close').overviewShift=-25;
 pin('2.29 T','2.29 T',optical(0),'ssrf-super').overviewShift=47;
 pin('BL03HB','BL03HB',optical(49),'laSensor').overviewShift=7;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.5)return false;
 if(s.part==='linac'&&s.distance>46)return false;
 if(k==='linac')return near([0,0,0],8);
 if(k==='end')return near(optical(1),12);
 return near([0,0,0],9)||near(optical(1),12);
}
export const buildSsrf=kit=>makeSite(kit,ssrf,parts,plan,show);
const sketch='<circle cx="44" cy="43" r="36" stroke="#1966aa"/><circle cx="31" cy="55" r="15" stroke="#007d6b"/><path stroke="#bc602d" d="M47 49L59 58M26 69L43 79"/><path stroke="#8541b5" d="M68 70L90 52"/>';
const links=[["feed-surface","LI","150 MeV"],["feed-arc","BO","180 m"],["feed-h1","HT","3.5 GeV"],["ssrf-close","SR","432 m"],["ssrf-super","HB","2.29 T"],["laSensor","03HB","Laue","劳厄"]];
export const mountSsrfScene=(host,opts,mount)=>showSite(host,opts,mount,buildSsrf,ssrf,'BL03HB',sketch,links,1e-8);
