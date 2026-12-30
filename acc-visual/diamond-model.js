import {diamondState,portAngle,lightWorld,orbitLocal,experimentWorld} from './diamond-layout.js';
import {buildInjector} from './diamond-injector-view.js';
import {buildRings} from './diamond-rings-view.js';
import {buildLight} from './diamond-light-view.js';
import {buildRIXS} from './diamond-rixs-view.js';
import {sample,flight,exitYaw} from './diamond-light.js';
import {BO,SR} from './diamond-track.js';
import {injectorLine,geometry} from './diamond-injector.js';
import {beamline,stations} from './diamond-rings.js';
import {RIXS,armPoint,flightPoint} from './diamond-rixs.js';
import {overviewRail} from './facility-overview.js';
function overviewHardware(kit){
 const T=kit.THREE,g=new T.Group(),rail=overviewRail(T);
 g.name='Diamond · overview sleeves';kit.equipment.add(g);
 const cyan=0x007987,navy=0x355e7e,amber=0xce781a,lin=injectorLine.at;
 for(const [id,r] of [['buckets',SR],['ramp',BO]])rail(g,id,r.at,0,r.C,420,1.47,navy,-.28,.35);
 rail(g,'first',lin,0,15,1,1.43,navy,-.23,.41);
 for(const {a,b} of geometry.acc)rail(g,'second',lin,a,b,1,1.83,0xc87e2a,.11,.93);
 rail(g,'gun',lin,0,1,1,1.95,cyan,.04,1.45);
 rail(g,'match',lin,15,injectorLine.C,204,1.08,cyan,-.1,.52);
 rail(g,'transfer',beamline.at,0,beamline.C,272,1.12,cyan,-.1,.6);
 const light=z=>lightWorld(flight(z));
 for(const [a,b,id]of [[0,26,'reject'],[26,40.5,'focusH'],[40.5,43,'preMirror'],[43,43.4,'vpg'],[43.4,71,'slit'],[71,80,'image'],[80,81,'crystal']])
  rail(g,id,light,a,b,1,.91,amber,.067,.41);
 for(const [z,id]of [[0,'hu56'],[26,'reject'],[40.5,'focusH'],[43.4,'vpg'],[71,'slit'],[80,'image'],[81,'crystal']])
  rail(g,id,light,z-.7,z+.7,1,2.23,z===81||z===0?cyan:navy,.21,1.27);
 const arm=z=>experimentWorld(armPoint(z<RIXS.r1?[0,0,z]:flightPoint(z-RIXS.r1)));
 rail(g,'arm',arm,0,RIXS.r1,1,1.21,cyan,.1,.81);
 rail(g,'arm',arm,RIXS.r1,13,1,1.21,cyan,.1,.81);
 rail(g,'camera',arm,12.37,13.28,1,2.41,navy,.5,1.89);
 return g;
}
// At a scale of several metres per pixel, distinguish the bends, RF and
// insertion regions without moving the centreline or the track of the beam.
function distantMagnets(kit){
 const T=kit.THREE,obj=new T.Object3D(),layers=[];
 for(const [line,chapter]of [[BO,'ramp'],[SR,'dba']]){
  const root=new T.Group();root.userData.chapter=chapter;kit.equipment.add(root);layers.push(root);
  const bends=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.46,metalness:.29}),line.bends.length);
  root.add(bends);bends.name='Diamond · bend sleeves';
  line.bends.forEach(([start,L],i)=>{
   const m=start+L/2;
   obj.position.fromArray(line.at(m));obj.position.y=.22;
   obj.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...line.dir(m)));
   obj.scale.set(line===SR?2.38:1.72,.93,L*(line===SR?2.52:1.06));
   obj.updateMatrix();bends.setMatrixAt(i,obj.matrix);
   bends.setColorAt(i,new T.Color(line===BO?0x138f9c:L===.935?0x267da9:0xb86937));
  });
  if(line===SR)for(const {s}of stations.rf)overviewRail(T)(root,'energy',line.at,s-.8,s+.8,1,2.61,0xbb6a25,.42,1.16);
 }
 return (stage,s)=>{
  layers[0].visible=['overview','ramp','topUp'].includes(stage);
  layers[1].visible=['overview','buckets','topUp'].includes(stage)||stage==='energy'&&s.distance>155;
 };
}
export function buildDiamond(kit){
 const entries=[],T=kit.THREE;
 function mark(en,zh,p,id,stages=id){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:Array.isArray(stages)?stages:stages.split(' '),kind:'hardware'});
  entries.push(l);return l;
 }
 const localMark=map=>(en,zh,p,id,stages)=>mark(en,zh,map(p),id,stages);
 const lightRoot=new T.Group(),detectorRoot=new T.Group();
 lightRoot.name='S21 · I21';lightRoot.userData.chapter='hu56';
 lightRoot.position.fromArray(lightWorld([0,0,0]));lightRoot.rotation.y=portAngle;
 detectorRoot.name='I21 · RIXS';detectorRoot.userData.chapter='crystal';
 detectorRoot.position.fromArray(sample);detectorRoot.rotation.y=exitYaw;
 lightRoot.add(detectorRoot);kit.equipment.add(lightRoot);
 const views={
  injector:buildInjector(kit,mark),rings:buildRings(kit,mark),
  optics:buildLight(kit,lightRoot,localMark(lightWorld),orbitLocal),
  experiment:buildRIXS(kit,detectorRoot,localMark(experimentWorld))
 };
 mark('I21 · RIXS','I21 · 共振非弹性散射',experimentWorld(armPoint(flightPoint(RIXS.r2))),'arm','overview');
 const sleeves=overviewHardware(kit),far=distantMagnets(kit);
 const contextual=[];
 lightRoot.traverse(m=>{
  if(!m.isMesh||m.userData.capacity)return;
  if(!contextual.some(row=>row.m===m.material)){
   const a=m.material;
   contextual.push({m:a,opacity:a.opacity,transparent:a.transparent,depthWrite:a.depthWrite});
  }
 });
 let faded=false;
 const model={views,lightRoot,detectorRoot,state:null,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||model.state.local===local))return model.state;
  const s=diamondState(stage,local);sleeves.visible=stage==='overview';far(stage,s);
  const dim=s.system==='injector'||s.system==='rings'&&stage!=='energy'||stage==='energy'&&s.distance>80;
  if(faded!==dim){
   faded=dim;
   for(const {m,opacity,transparent,depthWrite}of contextual){
    m.opacity=dim?opacity*.10:opacity;m.transparent=dim||transparent;m.depthWrite=!dim&&depthWrite;
    m.needsUpdate=true;
   }
  }
  for(const [system,view]of Object.entries(views))view.update(stage,s.f,s.system===system?s:null);
  for(const l of entries)l.visible=l.stages.includes(stage);
  model.state=s;return s;
 }};
 return model;
}
