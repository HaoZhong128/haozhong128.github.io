import {clsState,portAngle,lightWorld,orbitLocal,experimentWorld} from './cls-layout.js';
import {buildInjector} from './cls-injector-view.js';
import {buildRings} from './cls-rings-view.js';
import {buildLight} from './cls-light-view.js';
import {buildCT} from './cls-ct-view.js';
import {sample,flight,plates} from './cls-light.js';
import {BO,SR} from './cls-track.js';
import {injectorLine,geometry} from './cls-injector.js';
import {beamline} from './cls-rings.js';
import {overviewRail} from './facility-overview.js';
function overviewHardware(kit){
 const T=kit.THREE,g=new T.Group(),rail=overviewRail(T);
 g.name='CLS · overview sleeves';kit.equipment.add(g);
 const cyan=0x007987,navy=0x355e7e,amber=0xce781a,lin=injectorLine.at;
 for(const [id,r] of [['current',SR],['rampBR',BO]])rail(g,id,r.at,0,r.C,304,.49,navy,-.21,.18);
 rail(g,'linac',lin,0,21.7,1,.69,navy,-.18,.25);
 for(const {a,b} of geometry.acc)rail(g,'linac',lin,a,b,1,.92,0xc87e2a,.11,.58);
 rail(g,'gun',lin,-.28,.77,1,1.01,cyan,.04,.71);
 rail(g,'ecs',lin,21.7,29.2,68,.73,navy,0,.26);
 rail(g,'rise',lin,29.2,injectorLine.C,512,.48,cyan,-.09,.23);
 rail(g,'bts',beamline.at,0,beamline.C,222,.49,cyan,-.08,.26);
 const light=z=>lightWorld(flight(z));
 rail(g,'accept',light,.85,9.65,1,.37,amber,.067,.21);
 rail(g,'filters',light,9.65,41.2,1,.45,amber,.067,.24);
 rail(g,'laue',light,41.2,44.55,1,.48,amber,.067,.24);
 rail(g,'mono',light,44.55,55,1,.49,amber,.067,.24);
 for(const [z,w,d,id] of [[0,1.18,1.66,'poles'],[9.65,1,1,'accept'],...plates.map(p=>[p.z,.96,.55,p.name==='SiC'?'aperture':'filters']),[44.39,1.19,1.42,'laue'],[55.31,1.93,2.06,'cell']]){
  rail(g,id,light,z-d*.5,z+d*.5,1,w,id==='cell'||id==='poles'?cyan:navy,.18,.69);
 }
 return g;
}
export function buildCLS(kit){
 const entries=[],T=kit.THREE;
 function mark(en,zh,p,id,stages=id){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:Array.isArray(stages)?stages:stages.split(' '),kind:'hardware'});
  entries.push(l);return l;
 }
 const localMark=map=>(en,zh,p,id,stages)=>mark(en,zh,map(p),id,stages);
 const lightRoot=new T.Group(),detectorRoot=new T.Group();
 lightRoot.name='S05 · BMIT-ID';lightRoot.userData.chapter='poles';
 lightRoot.position.fromArray(lightWorld([0,0,0]));lightRoot.rotation.y=portAngle;
 detectorRoot.name='SOE1 · CT';detectorRoot.userData.chapter='cell';
 detectorRoot.position.fromArray(sample);
 lightRoot.add(detectorRoot);kit.equipment.add(lightRoot);
 const views={
  injector:buildInjector(kit,mark),rings:buildRings(kit,mark),
  optics:buildLight(kit,lightRoot,localMark(lightWorld),orbitLocal),
  experiment:buildCT(kit,detectorRoot,localMark(experimentWorld))
 };
 const sleeves=overviewHardware(kit);
 const model={views,lightRoot,detectorRoot,state:null,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||model.state.local===local))return model.state;
  const s=clsState(stage,local);sleeves.visible=stage==='overview';
  for(const [system,view]of Object.entries(views))view.update(stage,s.f,s.system===system?s:null);
  for(const l of entries)l.visible=l.stages.includes(stage);
  model.state=s;return s;
 }};
 return model;
}
