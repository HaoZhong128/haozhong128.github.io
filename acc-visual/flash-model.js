import {flashState,photonWorld,remiWorld,remiAngle,gasTarget} from './flash-layout.js';
import {buildInjector} from './flash-injector-view.js';
import {buildBranch} from './flash-branch-view.js';
import {buildSeed} from './flash-seed-view.js';
import {buildForward} from './flash-forward-view.js';
import {buildSASE} from './flash-sase-view.js';
import {buildFL20} from './flash-fl20-view.js';
import {buildREMI} from './flash-remi-view.js';
import {injectorLine,geometry} from './flash-injector.js';
import {arc,common,arcAngle,arcWorld,origin,bends} from './flash-branch.js';
import {seedLine,devices,chicanes,dumpPath,xuvPath,thzPath} from './flash-seed.js';
import {forwardLine,FF,track} from './flash-forward.js';
import {saseLine,modules,compressor,AB,extract,newRoute,diagnostic,exit} from './flash-sase.js';
import {fl20Path,FL20} from './flash-fl20.js';
import {axes} from './flash-remi.js';
import {overviewRail} from './facility-overview.js';
// In the hall view widen the supports on their true beam axes. The local
// instrument geometry remains at its native scale underneath the supports.
function overviewHardware(kit){
 const T=kit.THREE,g=new T.Group(),rail=overviewRail(T);
 g.name='FLASH · overview';kit.equipment.add(g);
 const teal=0x058e8c,navy=0x28516d,amber=0xcc842a,blue=0x286bb3,violet=0x8a56be;
 const lin=injectorLine.at,seed=seedLine.at,ff=s=>arcWorld(forwardLine.at(s)),two=x=>arcWorld(saseLine.at(x));
 const fl=s=>photonWorld(fl20Path.at(s));
 rail(g,'gun',lin,0,140,230,1.31,navy,-.25,.69);
 for(const {a,b,id,band} of geometry.modules)rail(g,id,lin,a,b,1,2.7,band===1.3?0x327da5:amber,.04,1.69);
 for(const {a,b,id}of geometry.chicanes)rail(g,id,lin,a,b,20,2.38,teal,.12,1.42);
 rail(g,'cathode',lin,0,2.1,1,3.45,navy,.17,2);
 rail(g,'through',common.at,0,common.C,1,1,navy);
 rail(g,'kick',arc.at,0,arc.C,90,1.08,teal,-.14,.68);
 for(const [j,[s,L]]of bends.entries())rail(g,['lambert','reverseBend','closeArc','closeArc'][j],arc.at,s-L/2,s+L/2,5,1.98,amber,.03,1.15);
 rail(g,'halo',seed,158,seedLine.b,150,1.05,blue,-.17,.51);
 for(const {a,b,id}of devices)rail(g,id,seed,a,b,1,1.78,blue,.11,1.41);
 for(const {a,b,id}of chicanes)rail(g,id,seed,a,b,20,1.5,amber,.08,1.11);
 for(const [id,path,c]of [['pit',dumpPath,blue],['fl10',xuvPath,amber],['terahertz',thzPath,teal]])rail(g,id,path.at,0,path.C,84,.97,c,0,.65);
 rail(g,'ffBranch',ff,0,forwardLine.C,90,.94,violet,.01,.86);
 for(const [a,l]of forwardLine.bends)rail(g,'ffBranch',ff,a-l/2,a+l/2,3,1.74,amber,.2,1.15);
 rail(g,'ffBend',x=>arcWorld(track(30,x)),FF.cell,FF.exit,26,1.56,violet,.06,1.25);
 rail(g,'bcFinal',two,0,saseLine.C,110,1.21,navy,-.19,.64);
 rail(g,'bcFinal',two,compressor.a,compressor.b,24,1.81,amber,.11,1.23);
 for(const {a,b,id}of [...modules,{...AB,id:'helix'}])rail(g,id,two,a,b,1,1.91,teal,.14,1.38);
 rail(g,'polariX',two,55.1,57.27,1,1.66,blue,.08,1.31);
 for(const path of [extract,diagnostic,newRoute])rail(g,path===diagnostic?'streakMap':'pit2',s=>arcWorld(path.at(s)),0,path.C,30,.85,navy,0,.54);
 rail(g,'toFL20',x=>arcWorld([x,0,0]),saseLine.C,exit[0],1,.76,amber,0,.54);
 rail(g,'divert26',fl,0,fl20Path.C,110,.87,amber,0,.62);
 for(const [p,id]of [[FL20.gmd,'gmd'],[FL20.opis,'opis'],[FL20.M1,'offsetPair'],[FL20.M2,'offsetPair'],[FL20.hall,'userMonitor'],[FL20.divert,'divert26']])rail(g,id,fl,p-.77,p+.77,3,1.94,teal,.11,1.34);
 rail(g,'gasCell',fl,FL20.gasStart,FL20.gasStart+FL20.gasLength,1,1.52,navy,.12,1.16);
 rail(g,'vacuum',s=>remiWorld(axes.at(s)),0,axes.C,24,.92,amber,.04,.6);
 rail(g,'jet',s=>remiWorld([0,0,s]),-1.37,1.37,1,3.71,navy,.18,2.33);
 return g;
}
export function buildFLASH(kit){
 const entries=[],T=kit.THREE;
 function mark(en,zh,p,id,stages=id){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:Array.isArray(stages)?stages:stages.split(' '),kind:'hardware'});
  entries.push(l);return l;
 }
 function mount(name,id,build,origin,angle,map){
  const root=new T.Group();root.name=name;root.userData.chapter=id;kit.equipment.add(root);
  root.position.fromArray(origin);root.rotation.y=-angle;
  const view=build(kit,root,(en,zh,p,id,stages)=>mark(en,zh,map(p),id,stages));
  return {root,view};
 }
 const views={injector:buildInjector(kit,mark),branch:buildBranch(kit,mark),seed:buildSeed(kit,mark)};
 const forward=mount('FLASH3 · FLASHForward','ffBranch',buildForward,origin,arcAngle,arcWorld);
 const sase=mount('FLASH2 · SASE','bcFinal',buildSASE,origin,arcAngle,arcWorld);
 const optics=mount('FL20 · FL26','flAperture',buildFL20,arcWorld(exit),arcAngle,photonWorld);
 const detector=mount('FL26 · REMI','jet',buildREMI,gasTarget,remiAngle,remiWorld);
 Object.assign(views,{forward:forward.view,sase:sase.view,optics:optics.view,experiment:detector.view});
 mark('FLASH1','FLASH1',seedLine.at(209),'apple','overview');
 mark('FL20','FL20',photonWorld(fl20Path.at(20)),'gasCell','overview');
 mark('FL26 · REMI','FL26 · 反应显微镜',gasTarget,'jet','overview');
 const overviewChapters=new Set(['cathode','bc1','bc2','main','lambert','apple','fl10','ffArgon','return2','gasCell','jet']);
 const sleeves=overviewHardware(kit);
 let lastOpacity=-1;
 function onDistance(d){
  const t=Math.max(0,Math.min(1,(d-28)/56));
  sleeves.visible=t>0;
  if(lastOpacity===t)return;
  lastOpacity=t;
  if(!sleeves.visible)return;
  for(const m of sleeves.children){
   m.material.transparent=t<1;m.material.depthWrite=t>=1;m.material.opacity=t*t*(3-2*t);
  }
 }
 const model={views,onDistance,detectorRoot:detector.root,opticsRoot:optics.root,forwardRoot:forward.root,saseRoot:sase.root,state:null,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||model.state.local===local))return model.state;
  const s=flashState(stage,local);
  onDistance(s.distance);
  for(const [system,view]of Object.entries(views))view.update(stage,s.f,s.system===system?s:null);
  for(const l of entries)l.visible=l.stages.includes(stage)&&(stage!=='overview'||overviewChapters.has(l.chapter));
  model.state=s;return s;
 }};
 return model;
}
