import {pal} from './pal-ui.js';
import {feedLine,softLine,hardLine,modules,softPort,hardPort} from './pal-feed.js';
import {SX,HX,SSS,sssAt,sssEnd,hxExit,seed} from './pal-fel-orbit.js';
import {XSS,xssWorld,xssPort,xssDirection} from './pal-xss.js';
import {buildFeed} from './pal-feed-view.js';
import {buildFel} from './pal-fel-view.js';
import {buildXss} from './pal-xss-view.js';
import {overviewRail} from './facility-overview.js';
import {makeSite,showSite} from './route-site.js';
import {ease} from './pal-time.js';
const parts=[{system:'linac',build:buildFeed},{system:'fel',build:buildFel},
 {system:'xss',build:buildXss,world:xssWorld,dir:xssDirection}];
const sw=[257,0,0],straight=[1,0,0],optical=x=>xssWorld(xssPort(x));
const navy=0x164568,copper=0xc56130,teal=0x008678,blue=0x1767ae,plum=0x8242b2,gold=0xe4941b;
const fan=([x,y,z])=>[x,y,15*z];
const lines=[
 ['feed-l2',feedLine,navy],['feed-achromat',softLine,teal],['feed-l4',hardLine,blue]
];
function plan({group,rod,box,rail,pin}){
 const loc=(p,x)=>p===softLine?fan(p.at(x)):p.at(x);
 for(const [step,p,col]of lines)rail(step,x=>loc(p,x),p.start,p.end,Math.ceil((p.end-p.start)/1.4),7.8,col,0,5.4);
 const gun=group('Photo-injector','feed-source',[0,0,0],straight);
 rod(gun,0,0,0,11,11,navy,'z');rod(gun,0,0,-7,8,4,copper,'z');
 for(const m of modules){
  const b=group(m.name,'feed-'+m.id.toLowerCase(),loc(m.p,(m.a+m.end)/2),straight);
  const col=m.p===softLine?teal:m.p===feedLine?navy:blue;
  box(b,0,0,0,14,9,m.end-m.a,col);box(b,0,5,0,8,2.5,m.end-m.a-.6,copper);
 }
 const fork=group('60 Hz','feed-fork',sw,straight);
 rod(fork,0,0,0,10,16,0x184769);rod(fork,0,8,0,8,3,0xf4ac32);
 for(const b of [SX,HX]){
  const at=x=>b.hard?b.axis(x):fan(b.axis(x)),key=b.hard?'pf-tune':'pf-bank';
  rail(key,at,0,b.length,1,9,navy,0,6);
  for(const m of b.modules){
   const u=group((b.hard?'HX1':'SX1')+' · '+m.i,key,at(m.c),straight);
   box(u,0,0,0,19,14,4.93,b.hard?blue:teal);box(u,0,7.5,0,10,3,4.5,b.hard?0x5db7dd:0x30cbaa);
  }
 }
 const diamond=group('HXRSS','pf-diamond',HX.axis(seed.center),straight);
 rod(diamond,0,4,0,6.1,11,plum);
 rail('pf-straight',s=>fan(sssAt(s)),SX.length-SSS.origin,SSS.ccd,140,6.1,gold,0,5);
 rail('xsPulse',optical,0,XSS.NCI,109,6.1,gold,0,5);
 for(const [p,key,col] of [[fan(sssAt(SSS.G)),'pf-grating',teal],[fan(sssEnd),'pf-sample',teal],
  [optical(XSS.a[0]),'xsBragg',blue],[optical(XSS.C),'xsHuber',plum],[optical(XSS.NCI),'xsMirrors',navy]]){
  const b=group(key,key,p,straight);
  box(b,0,0,0,18,13,14,col);box(b,0,8,0,13,3,10,0x90b8cb);
 }
 pin('RF gun','射频枪',[0,0,0],'feed-source');
 pin('3 GeV · 60 Hz','3 GeV · 60 Hz',sw,'feed-fork');
 pin('SX1 · 7 U','SX1 · 7 段',fan(SX.axis(35)),'pf-bank');
 pin('SSS · 776 eV','SSS · 776 eV',fan(sssEnd),'pf-sample');
 pin('HX1 · 21 U','HX1 · 21 段',HX.axis(34),'pf-tune');
 pin('XSS · 9 keV','XSS · 9 keV',optical(XSS.C),'xsPulse');
}
function show(k,s,d,near){
 if(d>29||s.back)return true;
 if(k==='linac')return near(softPort,8)||near(hardPort,8);
 if(k==='fel')return near(softPort,8)||near(hardPort,8)||near(hxExit,10);
 return near(hxExit,11);
}
export function buildPal(kit){
 const model=makeSite(kit,pal,parts,plan,show),T=kit.THREE;
 // Return across the two branches at their real transverse spacing.
 const guide=new T.Group(),rail=overviewRail(T);
 guide.name='PAL-XFEL · switch';guide.visible=false;kit.equipment.add(guide);
 for(const [id,p,c]of lines)rail(guide,id,p.at,p.start,p.end,Math.ceil((p.end-p.start)/2),1.65,c,-.5,.8);
 rail(guide,'pf-bank',SX.axis,0,SX.length,1,2.6,teal,-.5,1.3);
 rail(guide,'pf-straight',sssAt,SX.length-SSS.origin,SSS.ccd,90,1.46,gold,-.5,.75);
 const distance=model.onDistance;
 model.onDistance=d=>{
  distance(d);
  const a=model.state?.back?ease(d,60,210):0;
  guide.visible=a>0;
  if(a)guide.children.forEach(m=>Object.assign(m.material,{transparent:true,opacity:a,depthWrite:false}));
 };
 return model;
}
const sketch='<path stroke="#184768" d="M5 20H32"/><path stroke="#1767ae" d="M32 20H89"/><path stroke="#008678" d="M32 20L48 62H74"/><path stroke="#e4941b" d="M74 62H91M86 20H93"/><circle cx="32" cy="20" r="4" fill="#e4941b"/>';
const links=[['feed-source','RF','Gun','电子枪'],['feed-fork','60 Hz','Switch','分束'],['pf-bank','SX1','→ SSS'],['pf-tune','HX1','→ XSS']];
export const mountPalScene=(host,opts,mount)=>showSite(host,opts,mount,buildPal,pal,'XSS',sketch,links,.00000024);
