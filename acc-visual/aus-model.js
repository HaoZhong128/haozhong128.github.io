import {ausState,portAngle,lightWorld,orbitLocal,experimentWorld} from './aus-layout.js';
import {buildInjector} from './aus-injector-view.js';
import {buildRings} from './aus-rings-view.js';
import {buildLight} from './aus-light-view.js';
import {buildMaia} from './aus-maia-view.js';
import {sample,exitFrame} from './aus-light.js';
import {BO,SR,BTS} from './aus-rings.js';
import {lin,ltb,geometry} from './aus-injector.js';
import {axis,Z} from './aus-light.js';
import {overviewRail} from './facility-overview.js';
function overviewHardware(kit){
 const T=kit.THREE,g=new T.Group(),rail=overviewRail(T);
 g.name='Australian · overview sleeves';kit.equipment.add(g);
 const cyan=0x007987,navy=0x355e7e,amber=0xce781a;
 for(const [id,r]of [['stored',SR],['ramp',BO]])rail(g,id,r.at,0,r.C,280,.45,navy,-.22,.18);
 rail(g,'linac',lin,0,14.58,2,.87,navy,-.23,.19);
 for(const a of geometry.sections)rail(g,a.a<2.8?'bunchers':'linac',lin,a.a,a.b,1,.71,0xd88840,.14,.34);
 rail(g,'gun',lin,-.4,.53,1,1,cyan,.12,.57);
 rail(g,'ltb',ltb,geometry.exit,1.5,64,.4,cyan,-.08,.26);
 rail(g,'bts',BTS.at,0,BTS.C,98,.4,cyan,-.08,.26);
 const xfm=z=>lightWorld(axis(z));
 const stops=[1,5.4,Z.hfm,Z.a,Z.b,Z.v,Z.h,Z.focus];
 for(let j=1;j<stops.length;j++)rail(g,j<=2?'front':j<=4?'mono':'kb',xfm,stops[j-1],stops[j],1,.4,amber,.05,.23);
 for(const [z,w,d,id]of [[0,.87,2,'ivu'],[8.6,.94,.74,'front'],[11.7,.84,.74,'front'],[15.5,1.24,1.42,'hfm'],[19.7,1.16,1.54,'mono'],[30.5,.95,.67,'readBPM'],[31,.95,.27,'ssa'],[33.3,.74,1.62,'kb'],[35.5,1.96,1.33,'sample']]){
  rail(g,id,xfm,z-d*.5,z+d*.5,1,w,id==='sample'||id==='ivu'?cyan:navy,.26,.61);
 }
 return g;
}
export function buildAustralian(kit){
 const entries=[],T=kit.THREE;
 function mark(en,zh,p,id,stages=id){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:Array.isArray(stages)?stages:stages.split(' '),kind:'hardware'});
  entries.push(l);return l;
 }
 const localMark=map=>(en,zh,p,id,stages)=>mark(en,zh,map(p),id,stages);
 const lightRoot=new T.Group(),detectorRoot=new T.Group();
 lightRoot.name='S05 · IVU22 / Si(111) / KB';lightRoot.userData.chapter='ivu';
 lightRoot.position.fromArray(lightWorld([0,0,0]));lightRoot.rotation.y=portAngle;
 detectorRoot.name='XFM · Maia';detectorRoot.userData.chapter='sample';
 detectorRoot.position.fromArray(sample);
 detectorRoot.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...exitFrame.map(d=>new T.Vector3(...d))));
 lightRoot.add(detectorRoot);kit.equipment.add(lightRoot);
 const views={
  injector:buildInjector(kit,mark),rings:buildRings(kit,mark),
  optics:buildLight(kit,lightRoot,localMark(lightWorld),orbitLocal),
  experiment:buildMaia(kit,detectorRoot,localMark(experimentWorld))
 };
 const sleeves=overviewHardware(kit);
 const model={views,lightRoot,detectorRoot,state:null,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||model.state.local===local))return model.state;
  const s=ausState(stage,local);sleeves.visible=stage==='overview';
  for(const [system,view]of Object.entries(views))view.update(stage,s.f,s.system===system?s:null);
  for(const l of entries)l.visible=l.stages.includes(stage);
  model.state=s;return s;
 }};
 return model;
}
