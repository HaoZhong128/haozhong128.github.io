import {hlsState,photonWorld,experimentWorld,source,target} from './hls-layout.js';
import {buildLinac} from './hls-linac-view.js';
import {buildTransfer} from './hls-transfer-view.js';
import {buildInjection} from './hls-injection-view.js';
import {buildRing} from './hls-ring-view.js';
import {buildLight} from './hls-light-view.js';
import {buildVUV} from './hls-vuv-view.js';
import {buildTOF} from './hls-tof-view.js';
import {linacLine,linacHardware} from './hls-linac.js';
import {ringWorld,centre,analysis,transfer,straight,transferQuads,horizontal,vertical,sep} from './hls-transfer.js';
import {ring,lattice,half,C} from './hls-orbit.js';
import {lightAxes,insertions} from './hls-light.js';
import {vuvPath,VUV} from './hls-vuv.js';
import {overviewRail} from './facility-overview.js';
function distant(kit){
 const T=kit.THREE,g=new T.Group(),rail=overviewRail(T);
 kit.equipment.add(g);g.name='HLS-II · overview';
 const blue=0x2357a1,teal=0x008577,copper=0xc87e39,navy=0x183f5d,red=0xb94839;
 rail(g,'hotCathode',linacLine.at,0,74.5,1,.46,navy,-.17,.42);
 rail(g,'hotCathode',linacLine.at,0,1.88,1,1.79,teal,.07,.83);
 for(const q of linacHardware.sections){
  const id=q.id==='A-standby'?'hotSpare':'activeString';
  rail(g,id,linacLine.at,q.a,q.b,1,1.06,q.gain?copper:0x7d9aaf,.02,.83);
  rail(g,'klystron',x=>[x,0,-1.17],q.a,q.a+.91,1,.71,navy,.31,1.32);
 }
 for(const [r,id,c]of [[analysis,'analyse',copper],[transfer,'match',teal],[straight,'choosePath',navy],[sep,'septum',teal]])
  rail(g,id,r.at,0,r.C,Math.ceil(r.C*3),.41,c,0,.39);
 for(const [s,l]of [...horizontal,...vertical])rail(g,s>35?'rise':'route',transfer.at,s-l/2,s+l/2,6,.94,blue,.07,.93);
 for(const [j,s]of transferQuads.entries())rail(g,'match',transfer.at,s-.36,s+.36,3,.73,j%2?red:blue,.1,.72);
 rail(g,'otr',analysis.at,analysis.C-.53,analysis.C,1,1.08,navy,.03,.89);
 const orbit=s=>ringWorld(ring.at(s));
 rail(g,'ringOrbit',orbit,0,C,232,.6,navy,-.24,.32);
 for(const {s,L}of lattice.B)rail(g,'ringDipole',orbit,s-L/2,s+L/2,12,1.26,blue,.12,.9);
 for(const [j,{s,L}]of lattice.Q.entries())rail(g,'ringQuad',orbit,s-.17,s+.17,1,.85,j%2?red:blue,.09,.69);
 for(const {s}of lattice.S)rail(g,'ringSextupole',orbit,s-.1,s+.1,1,.76,0x678b9a,.11,.58);
 for(const {s,span}of insertions)rail(g,'lightMap',orbit,s-span/2,s+span/2,1,.89,teal,.12,.81);
 rail(g,'ringMainRF',orbit,7*half-.91,7*half+.91,1,.94,copper,.21,.88);
 for(const a of lightAxes){
  const p=t=>ringWorld(a.at(t)),last=a.line==='BL03U';
  rail(g,last?'vuvSplit':'lightMap',p,a.start,a.L,20,last?.415:.25,last?0x7743ae:0xb37d34,0,.24);
  if(!last)rail(g,'lightMap',p,a.L-1.08,a.L,1,1.36,a.source==='id'?teal:navy,.05,1.16);
 }
 const p=t=>photonWorld(vuvPath.at(t));
 rail(g,'vuvFront',p,VUV.front,vuvPath.C,64,.39,0x7844ac,0,.35);
 for(const [s,id]of [[VUV.M1,'vuvM1'],[VUV.G,'vuvGrating'],[VUV.M2,'vuvM2'],[VUV.slit,'vuvSlit']])
  rail(g,id,p,s-.32,s+.32,2,.79,slate,.09,.76);
 rail(g,'tofCross',x=>experimentWorld([x,0,0]),-.43,1.08,1,1.92,navy,.24,1.53);
 return g;
}
const slate=0x3e6482;
export function buildHLS(kit){
 const T=kit.THREE,labels=[];
 function mark(en,zh,p,id,stages=id){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:Array.isArray(stages)?stages:stages.split(' '),kind:'hardware'});
  labels.push(l);return l;
 }
 function mount(name,build,origin,angle,map){
  const root=new T.Group();root.name=name;kit.equipment.add(root);
  const view=build(kit,root,(en,zh,p,id,stages)=>mark(en,zh,map(p),id,stages));
  root.position.fromArray(origin);root.rotation.y=-angle;
  return {root,view};
 }
 const linac=buildLinac(kit,mark),bts=buildTransfer(kit,mark);
 const inj=mount('HLS-II · injection',buildInjection,centre,0,ringWorld);
 const storage=mount('HLS-II · DBA',buildRing,centre,0,ringWorld);
 const lines=mount('HLS-II · front ends',buildLight,centre,0,ringWorld);
 const vuv=mount('BL03U · optics',buildVUV,source,Math.PI/2,photonWorld);
 const tof=mount('BL03U · reflectron',buildTOF,target,Math.PI/2,experimentWorld);
 const views={linac,transfer:bts,injection:inj.view,ring:storage.view,light:lines.view,optics:vuv.view,experiment:tof.view};
 mark('BL03U · TOF','BL03U · 飞行时间质谱',target,'tofCross','overview');
 mark('A · standby','热备段',linacLine.at(20.7),'hotSpare','overview');
 const show=new Set(['hotCathode','hotSpare','activeString','choosePath','otr','match','septum','ringOrbit','lightMap','tofCross']);
 const sleeves=distant(kit);
 let previous=-1;
 function onDistance(d){
  const opacity=Math.min(1,Math.max(0,(d-31)/50));
  if(opacity===previous)return;previous=opacity;sleeves.visible=opacity>0;
  if(!sleeves.visible)return;
  for(const m of sleeves.children){
   m.material.transparent=opacity<1;m.material.depthWrite=opacity>=1;m.material.opacity=opacity;
  }
 }
 const model={state:null,views,onDistance,detectorRoot:tof.root,ringRoot:storage.root,opticsRoot:vuv.root,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||local===model.state.local))return model.state;
  const s=hlsState(stage,local);
  for(const [key,v]of Object.entries(views))v.update(stage,s.f,key===s.system?s:null);
  views.ring.cutInjection(stage==='approach'||s.system==='injection'&&s.i<=10,stage==='vuvSplit'||stage==='vuvFront');
  for(const l of labels)l.visible=l.stages.includes(stage)&&(stage!=='overview'||show.has(l.chapter));
  onDistance(s.distance);
  model.state=s;return s;
 }};
 return model;
}
