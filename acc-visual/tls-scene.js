import {tls} from './tls-ui.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,feedDump,gun,layout,Hq} from './tls-feed-orbit.js';
import {tlsRing as S,tlsIDs,tlsPorts,tlsRF,TLS,mottWorld,mottDirection} from './tls-ring-orbit.js';
import {endPath} from './tls-end.js';
import {buildFeed} from './tls-feed-view.js';
import {buildTlsRing} from './tls-ring-view.js';
import {buildEnd} from './tls-end-view.js';
import {add,mul} from './tls-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildTlsRing},{system:'end',build:buildEnd,world:mottWorld,dir:mottDirection}];
const optical=x=>mottWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 const teal=0x007d75,blue=0x165ca6,navy=0x123d60,lilac=0x7541ae,copper=0xbc5b29;
 for(const [p,id,c,r] of [[L,'feed-emission',copper,.33],[B,'feed-sixty',copper,.276],[R,'feed-ring',teal,.393],[H,'feed-lift',0xc56020,.35],[S,'tls-lattice',blue,.447],[feedDump,'feed-dump',0x917152,.19]]){
  rail(id,p.at,0,p.C,Math.ceil(p.C*3),r,c,0,r);
  for(const m of p.mag||[]){
   const g=group(m.name,id,p.at(m.s),p.dir(m.s));box(g,0,0,0,1.21,1.05,Math.max(.46,m.L*.96),p===R?0x008d81:m.plane==='V'?0x7b499b:c);
  }
 }
 for(const s of Hq)box(group('BTS Q','feed-match',H.at(s),H.dir(s)),0,0,0,.886,.886,.344,navy);
 rod(group('Cathode','feed-emission',L.at(0),L.dir(0)),0,0,0,.58,.65,0x774825,'z');
 const q=group('S-band','feed-cells',L.at(gun.start+gun.len*.5),L.dir(0));rod(q,0,0,0,.653,gun.len,0xe09341,'z');
 for(const m of TLS.B)box(group(m.name,'tls-bend',S.at(m.s),S.dir(m.s)),0,0,0,1.39,1.21,m.l,blue);
 for(const m of tlsIDs){
  const g=group(m.name,m.port===9?'tls-undulator':'tls-ports',S.at(m.s),S.dir(m.s));
  box(g,0,.08,0,m.port===9?2.03:1.39,1.39,m.l,m.port===9?0x923579:navy);
 }
 for(const s of tlsRF)rod(group('SRF','tls-station',S.at(s),S.dir(s)),0,0,0,.81,1.2,copper,'z');
 rod(group('RF','feed-cavity',R.at(layout.rf),R.dir(layout.rf)),0,0,0,.78,1.57,copper,'z');
 for(const m of tlsPorts)if(m.port!==9)rail('tls-ports',x=>add(m.p,mul(m.t,x)),0,10,2,.164,0xad8249,.26,.26);
 rail('moU5',optical,0,endPath.end,152,.42,lilac,.56,.65);
 for(const x of [12.5,15.7156,20.2094,24.6,endPath.end]){
  const last=x===endPath.end,g=group('09A2',last?'moTarget':'moGrating',optical(x),mottDirection(endPath.dir(x)));
  box(g,0,.32,0,last?3.45:1.35,last?2.56:1.2,last?3.7:1.4,last?lilac:navy);
  if(last)rod(g,0,1.88,0,1.3,1.03,0xba92eb,'y');
 }
 pin('LINAC · 50 MeV','直线 · 50 MeV',L.at(2.5),'feed-emission').overviewShift=-119;
 pin('Booster · 72 m','增强器 · 72 m',R.at(40),'feed-ring').overviewShift=-26;
 pin('BTS · +4.15 m','输运 · +4.15 m',H.at(49),'feed-lift').overviewShift=-34;
 pin('TLS · 120 m','储存环 · 120 m',S.at(8),'tls-lattice').overviewShift=-29;
 pin('U50','U50',optical(0),'tls-undulator').overviewShift=19;
 pin('09A2','09A2',optical(endPath.end),'moTarget').overviewShift=13;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.44)return false;
 if(s.part==='linac'&&s.distance>26)return false;
 if(k==='linac')return near([0,0,0],11);
 if(k==='end')return near(optical(4),12);
 return near([0,0,0],11)||near(optical(4),12);
}
export const buildTls=kit=>makeSite(kit,tls,parts,plan,show);
const sketch='<circle cx="68" cy="31" r="22" stroke="#1966aa"/><circle cx="19" cy="60" r="13" stroke="#007d6b"/><path stroke="#bc602d" d="M22 57L28 61M19 47L68 9"/><path stroke="#8541b5" d="M88 40L69 73"/>';
const links=[["feed-emission","GUN","50 MeV"],["feed-ring","BR","72 m"],["feed-lift","BTS","+4.15 m"],["tls-lattice","TLS","120 m"],["tls-undulator","U50","265 eV"],["moTarget","09A2","Mott","莫特散射"]];
export const mountTlsScene=(host,opts,mount)=>showSite(host,opts,mount,buildTls,tls,'09A2',sketch,links,0.000001);
