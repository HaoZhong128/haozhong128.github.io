import {siam} from './siam-ui.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,feedBTF,feedSpectrometer,gun,syn,HQ,LQ} from './siam-feed-orbit.js';
import {siamRing as S,siamMagnets,siamIDs,siamPorts,SIAM,bl22World,bl22Direction} from './siam-ring-orbit.js';
import {endPath,SI} from './siam-end.js';
import {buildFeed} from './siam-feed-view.js';
import {buildSiamRing} from './siam-ring-view.js';
import {buildEnd} from './siam-end-view.js';
import {add,mul} from './siam-time.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'ring',build:buildSiamRing,context:H},{system:'end',build:buildEnd,world:bl22World,dir:bl22Direction}];
const optical=s=>bl22World(endPath.at(s));
function plan({group,rail,box,rod,pin}){
 const mint=0x028578,blue=0x1063ab,navy=0x143858,violet=0x7441a8,copper=0xb8622a;
 for(const [p,id,col,r] of [[L,'feed-heat',copper,.37],[B,'feed-elbow',navy,.24],[R,'feed-rise',mint,.366],[H,'feed-slope',blue,.329],[feedBTF,'feed-fork',0x849aa9,.166],[feedSpectrometer,'feed-branch',0x849aa9,.164],[S,'siam-four',blue,.461]]){
  rail(id,p.at,0,p.C,Math.ceil(p.C*7),r,col,0,r*.94);
  for(const m of p.mag||[]){
   const g=group(m.name,id,p.at(m.s),p.dir(m.s));
   box(g,0,0,0,.97,1.08,m.L*.88,p===R?navy:mint);
  }
 }
 for(const x of [gun.c1,gun.c2]){
  const g=group('S-band','feed-advance',L.at(x+gun.lin*.5),L.dir(x));rod(g,0,0,0,.63,gun.lin,copper,'z');
  box(g,0,.56,0,.45,.33,gun.lin*.89,navy);
 }
 for(const [p,qq] of [[B,LQ],[H,HQ.map(m=>m[0])]])for(const x of qq){
  const g=group('Q',p===B?'feed-match':'feed-pair',p.at(x),p.dir(x));
  box(g,0,0,0,.91,.92,.28,navy);
 }
 for(const m of siamMagnets)if(m.type!=='S'){
  const g=group(m.name,m.type==='B'?'siam-bend':'siam-doublet',S.at(m.s),S.dir(m.s));
  if(m.type==='B')box(g,0,0,0,1.53,1.38,m.l*.964,mint);
  else box(g,0,0,0,1.13,1.07,m.l,navy);
 }
 for(const m of siamIDs){
  const g=group(m.name,'siam-'+m.name.toLowerCase(),m.p,m.t);
  box(g,0,0,0,1.47,1.58,m.l,violet);
 }
 for(const [p,x] of [[R,syn.RF],[S,SIAM.R]]){
  const g=group('RF',p===R?'feed-rf':'siam-feed',p.at(x),p.dir(x));
  rod(g,0,0,0,.879,.889,copper,'z');
 }
 for(const m of siamPorts)if(m.type==='ID')rail('siam-orbit',s=>add(m.p,mul(m.t,s)),0,9,1,.229,0xd59c44,.215,.21);
 rail('smEllipse',optical,0,endPath.end,135,.344,0xd58923,.29,.31);
 const b=group('Si(111)','smBender',optical(SI.p),bl22Direction(SI.tangent));
 box(b,0,0,0,.86,.91,1.19,navy);
 const lab=group('TRXAS','smCell',optical(endPath.end),bl22Direction(SI.D));
 box(lab,0,0,0,1.29,1.37,.72,violet);rod(lab,0,0,-.61,.414,.66,copper,'z');
 pin('40 MeV','40 MeV',L.at(1),'feed-heat');
 pin('SYN · 43.19 m','增强器 · 43.19 m',R.at(11),'feed-rise');
 pin('HBT · 45.94 m','高能输运 · 45.94 m',H.at(25),'feed-bv1');
 pin('1.2 GeV · 81.3 m','储存环 · 81.3 m',S.at(41),'siam-clock');
 pin('BL2.2 · Ti K','BL2.2 · 钛 K 边',optical(endPath.end),'smCrystal').overviewShift=12;
}
function show(k,s,d,near){
 if(s.part==='ring'&&s.wide>.62)return k==='end'?s.key==='orbit'||s.key==='bl22':s.key==='pulse';
 if(k==='linac')return near(H.at(H.C),2);
 if(k==='end')return near(optical(1),3);
 return near(H.at(H.C),2)||near(optical(1),3);
}
export const buildSiam=kit=>makeSite(kit,siam,parts,plan,show);
const sketch='<g transform="translate(1 11)"><path stroke="#ae6120" d="M34 51H12Q3 51 6 40L12 31"/><circle stroke="#038278" cx="19" cy="29" r="12"/><path stroke="#1861ad" d="M20 17L60 9"/><circle stroke="#1861ad" cx="61" cy="28" r="19"/><path stroke="#7345a1" d="M78 20L92 42L88 48"/></g>';
const links=[['feed-heat','100 kV','Gun','电子枪'],['feed-rise','SYN','40 MeV'],['feed-bv1','HBT','17.5°'],['siam-four','SPS-I','1.2 GeV'],['siam-fan','BM02','BL2.2'],['smCell','TRXAS','TiO₂']];
export const mountSiamScene=(host,opts,mount)=>showSite(host,opts,mount,buildSiam,siam,'BL2.2',sketch,links,.0000025);
