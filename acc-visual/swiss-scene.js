import {swiss} from './swiss-ui.js';
import {feedLine,softLine,hardLine,SWITCH,modules,BC1,BC2,softPort,hardPort} from './swiss-feed-orbit.js';
import {ATHOS,ARAMIS,athosDump,aramisDump,aramisWorld,aramisDirection} from './swiss-fel-orbit.js';
import {endPath} from './swiss-end.js';
import {buildFeed} from './swiss-feed-view.js';
import {buildFel} from './swiss-fel-view.js';
import {buildEnd} from './swiss-end-view.js';
import {add,mul} from './swiss-time.js';
import {makeSite,showSite} from './route-site.js';
import {overviewRail} from './facility-overview.js';
import {ease} from './swiss-time.js';
const navy=0x12436a,copper=0xd6762e,green=0x008679,blue=0x165caa,plum=0x8141ae,gold=0xe79406;
const lines=[['feed-photo',feedLine,navy],['feed-angle',softLine,green],['feed-linac3',hardLine,blue]];
const along=[1,0,0],fan=([x,y,z])=>[x,y,z*18];
const parts=[{system:'linac',build:buildFeed},{system:'fel',build:buildFel},{system:'end',build:buildEnd,world:aramisWorld,dir:aramisDirection}];
const optical=x=>aramisWorld(endPath.at(x));
function plan({group,rail,box,rod,pin}){
 for(const [id,p,col] of lines){
  rail(id,x=>fan(p.at(x)),p.lo,p.hi,Math.ceil(p.C*.68),5.34,col,0,5.33);
 }
 const src=group('Gun','feed-photo',[0,0,0],along);
 rod(src,0,0,0,9.1,10.4,copper,'z');rod(src,0,0,-6.6,6.62,4,navy,'z');
 for(const m of modules){
  const g=group(m.name,m.p===hardLine?'feed-gain':m.x<90?'feed-s1':'feed-c1',fan(m.p.at(m.x)),along);
  box(g,0,0,0,10.4,9,Math.max(.46,m.L*.947),m.p===hardLine?blue:navy);
  box(g,0,5.32,0,8,1.96,Math.max(.31,m.L*.88),copper);
 }
 for(const c of [BC1,BC2])for(const m of c.bends){
  const g=group('Chicane',c===BC1?'feed-bc1':'feed-bc2',fan(c.p.at(m.x)),along);
  box(g,0,0,0,13,11.75,2.87,blue);
 }
 const g=group('Switch','feed-switch',[SWITCH,0,0],along);
 box(g,0,0,0,17,16,11,navy);rod(g,0,8.53,0,4.88,12.2,gold,'z');
 for(const b of [ATHOS,ARAMIS]){
  const id=b.hard?'swiss-u15':'swiss-apple',col=b.hard?blue:green;
  rail(id,x=>fan(b.axis(x)),0,b.length,1,6.52,navy,0,6.2);
  for(const m of b.ids){
   const u=group(b.name+' · '+m.i,id,fan(b.axis(m.c)),along);
   box(u,0,0,0,16,12,b.body,col);
   box(u,0,7.5,0,12,3,b.body,m.vertical?0xc64353:0xf2b238);
  }
  const d=b.hard?aramisDump:athosDump;
  rail(b.hard?'swiss-down':'swiss-split',x=>fan(d.at(x)),0,d.end,42,4.25,col,-2,4.21);
  const stop=group('Cu',b.hard?'swiss-stop':'swiss-copper',fan(d.at(d.end)),along);
  box(stop,0,-2,0,11.32,9.31,12.2,copper);
 }
 rail('bnFlight',optical,0,endPath.C,171,5.81,plum,3.4,5.12);
 for(const x of [42.5,98,142.3]){
  const final=x>130,g=group('Bernina',final?'bnPanel':x<50?'bnSpectrum':'bnDCM',optical(x),along);
  box(g,0,3,0,final?24:13,final?20:12,final?23:7.45,final?plum:navy);
  if(final)box(g,0,14.62,0,20,3.4,18,0xb69ada);
 }
 pin('RF gun','射频枪',[0,0,0],'feed-photo').overviewShift=10;
 pin('BC2','二级压缩',fan(BC2.p.at(BC2.mid)),'feed-bc2').overviewShift=-23;
 pin('28 ns','28 ns',[SWITCH,0,0],'feed-switch').overviewShift=-6;
 pin('Athos · U38','Athos · U38',fan(ATHOS.axis(23)),'swiss-apple').overviewShift=11;
 pin('Aramis · U15','Aramis · U15',ARAMIS.axis(36),'swiss-u15').overviewShift=-24;
 pin('Bernina','Bernina',optical(142),'bnPanel').overviewShift=-22;
}
function show(k,s,d,near){
 if(d>31||s.back)return true;
 if(k==='linac')return near(softPort,8)||near(hardPort,8);
 if(k==='fel')return near(softPort,8)||near(hardPort,8)||near(ARAMIS.exit,46);
 return near(ARAMIS.exit,49);
}
export const buildSwiss=kit=>{const scene=makeSite(kit,swiss,parts,plan,show);
 const T=kit.THREE,track=new T.Group(),rail=overviewRail(T);
 track.name='SwissFEL · switchyard';track.visible=false;kit.equipment.add(track);
 for(const [id,p,col]of lines)rail(track,id,p.at,p.lo,p.hi,Math.ceil(p.C),1.28,col,-.51,.8);
 for(const b of [ATHOS,ARAMIS])rail(track,b.hard?'swiss-u15':'swiss-apple',b.axis,0,b.length,1,1.96,b.hard?blue:green,-.42,1.1);
 rail(track,'swiss-split',athosDump.at,0,athosDump.end,38,1.18,green,-.54,.92);
 const distance=scene.onDistance;
 scene.onDistance=d=>{
  distance(d);
  const alpha=scene.state?.back?ease(d,37,190):0;
  track.visible=alpha>0;
  if(alpha)for(const o of track.children)Object.assign(o.material,{transparent:true,depthWrite:false,opacity:alpha});
 };
 return scene;};
const sketch='<path stroke="#164469" d="M6 55H35"/><path stroke="#145cac" d="M35 55H73"/><path stroke="#008679" d="M35 55L50 28H72"/><path stroke="#8348af" d="M73 55H92"/><circle cx="35" cy="55" r="3" fill="#edac23"/>';
const links=[["feed-photo","S","Gun","电子枪"],["feed-bc2","BC2","20 fs"],["feed-switch","100 Hz","28 ns"],["swiss-apple","Athos","U38"],["swiss-u15","Aramis","U15"],["bnPanel","9 keV","Bernina"]];
export const mountSwissScene=(host,opts,mount)=>showSite(host,opts,mount,buildSwiss,swiss,'Bernina',sketch,links,1e-7);
