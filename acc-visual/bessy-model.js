import {bessyState,portAngle,lightWorld,orbitLocal,experimentWorld} from './bessy-layout.js';
import {buildInjector} from './bessy-injector-view.js';
import {buildRings} from './bessy-rings-view.js';
import {buildLight} from './bessy-light-view.js';
import {buildSpeem} from './bessy-speem-view.js';
import {sample,exitFrame,axis,Z} from './bessy-light.js';
import {BO,SR,LTB,lin} from './bessy-track.js';
import {channel} from './bessy-injector.js';
import {beamline} from './bessy-rings.js';
import {overviewRail} from './facility-overview.js';
function overviewHardware(kit){
 const T=kit.THREE,g=new T.Group(),rail=overviewRail(T);
 g.name='BESSY II · overview sleeves';kit.equipment.add(g);
 const cyan=0x007987,navy=0x355e7e,amber=0xce781a;
 for(const [id,r]of [['hybrid',SR],['white',BO]])rail(g,id,r.at,0,r.C,320,.51,navy,-.22,.16);
 rail(g,'travelling',lin,0,7.07,1,.86,navy,-.24,.21);
 for(const [id,a,b]of [['standing',1.2985,2.5025],['travelling',3.6,7.07]])rail(g,id,lin,a,b,1,.68,0xd88840,.15,.33);
 rail(g,'gun',lin,-.43,.47,1,1.09,cyan,.12,.61);
 rail(g,'achromat',channel,0,LTB.C+.55,100,.44,cyan,-.09,.23);
 rail(g,'transfer',beamline.at,0,beamline.C,116,.49,cyan,-.08,.26);
 const light=z=>lightWorld(axis(z));
 const stops=[1.46,5,Z.m1,Z.m2,Z.g,Z.m3,Z.slit,Z.m4,Z.focus];
 for(let j=1;j<stops.length;j++)rail(g,j<3?'tangent':j<5?'grating':j<7?'disperse':'refocus',light,stops[j-1],stops[j],1,.45,amber,.04,.26);
 for(const [z,w,d,id]of [[0,1.04,3.136,'apple'],[Z.m1,1.25,1.37,'select'],[19,1.3,1.27,'grating'],[Z.m3,1.16,1.1,'disperse'],[Z.slit,.95,.69,'slit'],[Z.m4,.86,.54,'refocus'],[Z.focus+.2,2.47,1.36,'surface']]){
  rail(g,id,light,z-d*.5,z+d*.5,1,w,id==='surface'||id==='apple'?cyan:navy,.26,.73);
 }
 return g;
}
export function buildBessy(kit){
 const entries=[],T=kit.THREE;
 function mark(en,zh,p,id,stages=id){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:Array.isArray(stages)?stages:stages.split(' '),kind:'hardware'});
  entries.push(l);return l;
 }
 const localMark=map=>(en,zh,p,id,stages)=>mark(en,zh,map(p),id,stages);
 const lightRoot=new T.Group(),detectorRoot=new T.Group();
 lightRoot.name='L08 · UE49 / PGMa';lightRoot.userData.chapter='apple';
 lightRoot.position.fromArray(lightWorld([0,0,0]));lightRoot.rotation.y=portAngle;
 detectorRoot.name='SPEEM · Fe L₃';detectorRoot.userData.chapter='surface';
 detectorRoot.position.fromArray(sample);
 detectorRoot.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...exitFrame.map(d=>new T.Vector3(...d))));
 lightRoot.add(detectorRoot);kit.equipment.add(lightRoot);
 const views={
  injector:buildInjector(kit,mark),rings:buildRings(kit,mark),
  optics:buildLight(kit,lightRoot,localMark(lightWorld),orbitLocal),
  experiment:buildSpeem(kit,detectorRoot,localMark(experimentWorld))
 };
 const sleeves=overviewHardware(kit);
 const model={views,lightRoot,detectorRoot,state:null,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||model.state.local===local))return model.state;
  const s=bessyState(stage,local);sleeves.visible=stage==='overview';
  for(const [system,view]of Object.entries(views))view.update(stage,s.f,s.system===system?s:null);
  for(const l of entries)l.visible=l.stages.includes(stage);
  model.state=s;return s;
 }};
 return model;
}
