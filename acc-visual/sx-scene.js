import {sx} from './sx-ui.js';
import {feedLine,softLine,hardLine,SWITCH,modules,BC1,BC2,softPort,hardPort,transportQ,dbaQ} from './sx-feed-orbit.js';
import {SUD,SBP,sudDump,sbpDump,modulators,sbpWorld,sbpDirection} from './sx-fel-orbit.js';
import {endPath} from './sx-end.js';
import {buildFeed} from './sx-feed-view.js';
import {buildFel} from './sx-fel-view.js';
import {buildEnd} from './sx-end-view.js';
import {add,mul} from './sx-time.js';
import {makeSite,showSite} from './route-site.js';
import {overviewRail} from './facility-overview.js';
import {ease} from './sx-time.js';
const navy=0x12436a,copper=0xbd6528,green=0x007f72,blue=0x1b5fa1,plum=0x8141ae,gold=0xe79406;
const lines=[['feed-cathode',feedLine,navy],['feed-dba',softLine,green],['feed-direct',hardLine,blue]];
const along=[1,0,0],fan=([x,y,z])=>[x,y,z*18];
const parts=[{system:'linac',build:buildFeed},{system:'fel',build:buildFel},{system:'end',build:buildEnd,world:sbpWorld,dir:sbpDirection}];
const optical=x=>sbpWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 for(const [id,p,col] of lines)rail(id,x=>fan(p.at(x)),p.lo,p.hi,Math.ceil(p.C*1.72),3.92,col,0,3.91);
 const gun=group('RF gun','feed-cathode',[0,0,0],along);
 rod(gun,0,0,0,6.25,5.17,copper,'z');rod(gun,0,0,-4.1,4.56,3.46,navy,'z');
 for(const m of modules){
  const g=group(m.name,m.band==='X'?'feed-xband':'feed-'+m.sec.toLowerCase(),fan(m.p.at(m.x)),along);
  rod(g,0,0,0,4.17,m.L*.98,m.band==='X'?plum:copper,'z');
  box(g,0,-4.64,0,8.82,1.46,m.L*.96,navy);
 }
 for(const c of [BC1,BC2])for(const m of c.bends){
  const g=group(c.section,c===BC1?'feed-bc1':'feed-idle',fan(c.p.at(m.x)),along);
  box(g,0,0,0,7.48,6.78,1.44,c===BC1?blue:0x8393b2);
 }
 for(const x of transportQ){
  const g=group('FODO','feed-fodo',feedLine.at(x),along);
  box(g,0,0,0,6.82,6.88,2.31,blue);
 }
 const sw=group('Switch','feed-switch',[SWITCH,0,0],along);
 box(sw,0,0,0,11,11,7.44,navy);box(sw,0,6.11,0,8.31,1.64,6.57,gold);
 for(const m of softLine.bends)box(group('DBA','feed-dba',fan(softLine.at(m.x)),along),0,0,0,7.18,7.41,2.06,green);
 for(const [a,b] of modulators)box(group('U80','sx-laser',fan(SUD.axis((a+b)/2)),along),0,0,0,9.65,8.43,2.29,gold);
 for(const b of [SUD,SBP]){
  const id=b.hard?'sx-sase':'sx-harmonic',col=b.hard?blue:green;
  rail(id,x=>fan(b.axis(x)),0,b.length,1,4.42,col,0,4.2);
  for(const m of b.ids){
   const u=group(m.family+' · '+m.i,m.epu?'sx-apple':m.active?id:'sx-u235',fan(b.axis(m.c)),along);
   box(u,0,0,0,11.4,9.5,b.body,m.active?col:m.epu?0x8067aa:0x788e9a);
   box(u,0,5.43,0,8,1.63,b.body*.94,m.active?gold:0xb7c7cf);
  }
  const d=b.hard?sbpDump:sudDump;
  rail(b.hard?'sx-deflect':'sx-split',x=>fan(d.at(x)),0,d.end,36,3.55,col,-1.6,3.59);
  const stop=group('Cu',b.hard?'sx-stop':'sx-copper',fan(d.at(d.end)),along);
  box(stop,0,-1.6,0,8,6.41,6.94,copper);
 }
 rail('auPulse',optical,0,endPath.end,243,3.89,plum,2.52,3.24);
 for(const x of [21,59,65,70,120]){
  const last=x===120,g=group('CSI',last?'auSpheres':'auPM1',optical(x),along);
  box(g,0,2.3,0,last?18:9.68,last?15:9.65,last?19:3,last?plum:navy);
  if(last)rod(g,0,10.72,0,7.87,2.73,0xad92db);
 }
 pin('S-band','S 波段',feedLine.at(7),'feed-cathode').overviewShift=7;
 pin('L3 · C','L3 · C',feedLine.at(105),'feed-l3').overviewShift=-13;
 pin('1.35 GeV','1.35 GeV',feedLine.at(234),'feed-switch').overviewShift=-27;
 pin('SUD · EEHG','SUD · EEHG',fan(SUD.axis(25)),'sx-echo').overviewShift=-18;
 pin('SBP · SASE','SBP · SASE',SBP.axis(3),'sx-sase').overviewShift=34;
 pin('CSI','CSI',optical(120),'auSpheres').overviewShift=-19;
}
function show(k,s,d,near){
 if(d>26||s.back)return true;
 if(k==='linac')return near(softPort,11)||near(hardPort,11);
 if(k==='fel')return near(softPort,11)||near(hardPort,11)||near(SBP.exit,22);
 return near(SBP.exit,22);
}
export const buildSx=kit=>{const scene=makeSite(kit,sx,parts,plan,show);
 const T=kit.THREE,track=new T.Group(),rail=overviewRail(T);
 track.name='SXFEL · switchyard';track.visible=false;kit.equipment.add(track);
 for(const [id,p,col]of lines)rail(track,id,p.at,p.lo,p.hi,Math.ceil(p.C),1.28,col,-.51,.8);
 for(const b of [SUD,SBP])rail(track,b.hard?'sx-sase':'sx-laser',b.axis,0,b.length,1,1.96,b.hard?blue:green,-.42,1.1);
 rail(track,'sx-split',sudDump.at,0,sudDump.end,38,1.18,green,-.54,.92);
 const distance=scene.onDistance,step=scene.update;
 scene.update=frame=>{const s=step(frame);if(s.stage==='auPulse')scene.onDistance(s.distance);return s;};
 scene.onDistance=d=>{
  distance(d);
  // The first CSI view still looks through the SBP dump magnet.
  const s=scene.state;
  if(s?.stage==='auPulse')scene.views.fel.reveal({...s,focus:sbpWorld(s.focus),distance:d});
  const alpha=scene.state?.back?ease(d,28,151):0;
  track.visible=alpha>0;
  if(alpha)for(const o of track.children)Object.assign(o.material,{transparent:true,depthWrite:false,opacity:alpha});
 };
 return scene;};
const sketch='<path stroke="#164469" d="M6 29H43"/><path stroke="#145cac" d="M43 29H77"/><path stroke="#008679" d="M43 29L55 57H84"/><path stroke="#8348af" d="M77 29H94"/><circle cx="43" cy="29" r="3" fill="#edac23"/>';
const links=[["feed-cathode","RF","Gun","电子枪"],["feed-compress","BC1","700 A"],["feed-dba","DBA","SUD"],["sx-echo","EEHG","5.78 nm"],["sx-sase","SBP","SASE"],["auSpheres","CSI","520 eV"]];
export const mountSxScene=(host,opts,mount)=>showSite(host,opts,mount,buildSx,sx,'CSI',sketch,links,1e-7);
