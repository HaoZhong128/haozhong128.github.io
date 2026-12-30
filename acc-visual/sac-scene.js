import {sac} from './sac-ui.js';
import {buildFeed} from './sac-feed-view.js';
import {buildFel} from './sac-fel-view.js';
import {buildEnd} from './sac-end-view.js';
import {feedLine,bl1Line,bl2Line,bl3Line,xsbt,scssU,modules,softModules,compressors} from './sac-feed-orbit.js';
import {BL2,BL3,bl3World,bl3Direction,bl2Dump,bl3Dump} from './sac-fel-orbit.js';
import {endPath} from './sac-end.js';
import {makeSite,showSite} from './route-site.js';
const parts=[{system:'linac',build:buildFeed},{system:'fel',build:buildFel},{system:'end',build:buildEnd,world:bl3World,dir:bl3Direction}];
const optical=s=>bl3World(endPath.at(s));
function plan({group,box,rail,pin,rod}){
 const blue=0x1762ad,mint=0x078675,copper=0xc76224,navy=0x143455,purple=0x7e3eb5,amber=0xe99d27;
 const map=([x,y,z])=>[x,y*3.2,z*19],X=[1,0,0];
 for(const [p,id,c] of [[feedLine,'feed-cerium',navy],[bl1Line,'soft-source',mint],[bl2Line,'feed-dba',blue],[bl3Line,'feed-newpulse',navy],[xsbt,'feed-selector',0x8c98a5]]){
  rail(id,x=>map(p.at(x)),p.lo,p.hi,Math.ceil(p.C*2),3.32,c,0,3.3);
  for(const m of p.bends){
   const g=group(m.name,id,map(p.at(m.s)),X);
   box(g,0,0,0,8.54,7.68,p===feedLine?1.61:3.05,c);
  }
 }
 for(const [p,arr] of [[feedLine,modules],[bl1Line,softModules]]){
  const gun=group('CeB₆',p===feedLine?'feed-cerium':'soft-source',map(p.at(p.lo)),X);
  rod(gun,0,0,0,7.34,9.73,navy,'z');
  for(const m of arr){
   const g=group(m.name,p===feedLine?'feed-cband':'soft-rf',map(p.at(m.s)),X);
   box(g,0,0,0,9.75,9.26,m.b-m.a,copper);
   rod(g,-3,5,0,1.48,6.4,blue,'y');
  }
 }
 for(const x of scssU){
  const g=group('BL1','soft-array',map(bl1Line.at(x)),X);
  box(g,0,.5,0,11.84,9.07,4.68,mint);
 }
 for(const [p,stop,id,c]of [[BL2,bl2Dump,'sf-line2',blue],[BL3,bl3Dump,'sf-line3',purple]]){
  rail(id,x=>map(p.axis(x)),0,p.length,2,3.08,navy,0,3.18);
  for(const m of p.ids){
   const g=group(p.name+' · '+m.i,id,map(p.axis(m.c)),X);
   box(g,0,0,0,13.53,9.13,5,c);box(g,0,5.13,0,8.73,1.55,4.52,navy);
  }
  rail(id,x=>map(stop.at(x)),0,stop.end,38,3.34,c,0,3.34);
  const g=group(p.name+' · C',p.hard?'sf-stop':'sf-graphite2',map(stop.at(stop.end)),X);
  box(g,0,0,0,10,9,9,navy);
 }
 rail('sf-scatter',x=>map(BL2.axis(BL2.length+x)),0,28,2,2.56,amber,2,2.39);
 rail('saPulse',optical,0,endPath.end,80,2.56,amber,2,2.39);
 for(const m of endPath.mirrors.slice(0,2)){
  const g=group(m.label,'saMirror',optical(m.s),X);box(g,0,0,0,11.22,9.39,4.4,blue);
 }
 const lab=group('EH5 · HERMES','saDrive',optical(endPath.C),X);
 rod(lab,0,0,0,16,19.87,purple,'y');rod(lab,0,9.5,0,14.34,3.91,0xb7a1e1,'y');
 box(lab,26,0,0,30,10,8,mint);
 pin('500 kV · CeB₆','500 kV · 电子枪',map(feedLine.at(5)),'feed-cerium');
 pin('BC3 · 18 fs','BC3 · 18 fs',map(feedLine.at(compressors[2].mid)),'feed-arc3').overviewShift=24;
 pin('60 Hz','60 Hz',map(feedLine.at(375)),'feed-selector').overviewShift=-36;
 pin('BL1 · SCSS+','BL1 · SCSS+',map(bl1Line.at(461)),'soft-source').overviewShift=-8;
 pin('BL2 · 6.5 GeV','BL2 · 6.5 GeV',map(BL2.axis(104)),'sf-line2').overviewShift=9;
 pin('BL3 · 7.8 GeV','BL3 · 7.8 GeV',map(BL3.axis(47)),'sf-line3');
 pin('EH5 · 10.01 keV','EH5 · 10.01 keV',optical(endPath.C),'saDrive').overviewShift=-26;
}
function show(k,s,d,near){
 if(k==='end')return near(optical(4),7);
 if(k==='linac')return d>5&&near([475,0,3],171)||near(BL2.entry,6)||near(BL3.entry,6);
 return near(BL2.entry,5)||near(BL3.entry,5)||near(optical(4),7)||d>5&&near([530,0,3],92);
}
export const buildSac=kit=>makeSite(kit,sac,parts,plan,show);
const sketch='<g transform="translate(1 10)"><path d="M3 19H40" stroke="#bb611b"/><path d="M40 19H94" stroke="#7e3eb5"/><path d="M40 19L57 35H86" stroke="#1864b1"/><path d="M42 51H86" stroke="#08806e"/><circle cx="42" cy="51" r="3.5" fill="#08806e"/></g>';
const links=[['feed-cerium','CeB₆','Gun','电子枪'],['feed-arc3','BC3','18 fs'],['soft-source','BL1','SCSS+'],['sf-line2','BL2','6.5 GeV'],['sf-line3','BL3','7.8 GeV'],['saDrive','EH5','Shock','冲击']];
export const mountSacScene=(host,opts,mount)=>showSite(host,opts,mount,buildSac,sac,'BL1 · BL2 · BL3 · EH5',sketch,links,.000000073);
