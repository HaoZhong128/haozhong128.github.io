import {apsState,portAngle,lightWorld,orbitLocal,experimentWorld} from './aps-layout.js';
import {buildInjector} from './aps-injector-view.js';
import {buildStorage} from './aps-storage-view.js';
import {buildLight} from './aps-light-view.js';
import {buildXPCS} from './aps-xpcs-view.js';
import {sample} from './aps-light.js';
import {BO,PAR,linacAxis,sections,ptbAxis,injStations} from './aps-injector.js';
import {BTS} from './aps-storage.js';
import {axis} from './aps-light.js';
// At the full-site scale a 10 cm pipe occupies a fraction of a pixel.
// Exaggerated shells sit on the same centre lines and disappear on approach.
function overviewHardware(kit){
 const T=kit.THREE,main=new T.Group(),bo=new T.Group(),ports=new T.Group();
 kit.equipment.add(main,bo,ports);
 function rail(root,id,at,a,b,n,width,c,h=-.42,depth=.48){
  const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:c,roughness:.45,metalness:.38}),n),obj=new T.Object3D();
  m.name='Overview · '+id;m.userData.chapter=id;
  for(let j=0;j<n;j++){
   const p=at(a+(b-a)*j/n),q=at(a+(b-a)*(j+1)/n);
   obj.position.set((p[0]+q[0])/2,h,(p[2]+q[2])/2);obj.rotation.y=Math.atan2(q[0]-p[0],q[2]-p[2]);
   obj.scale.set(width,depth,Math.hypot(q[0]-p[0],q[2]-p[2])*1.015);obj.updateMatrix();m.setMatrixAt(j,obj.matrix);
  }root.add(m);
 }
 rail(main,'linac',linacAxis,-113,injStations.parX,68,2.9,0x547a99);
 for(const a of sections)rail(main,a.name==='L2'?'linac':'ltp',linacAxis,a.a,a.b,1,2.21,0xcd7d32,.35,.96);
 rail(main,'parStack',PAR.at,0,PAR.C,48,1.58,0x017f82);
 rail(main,'ptb',ptbAxis,injStations.parX,injStations.boJoinX,20,1.63,0x65738c);
 rail(main,'bts',BTS.at,0,1,44,1.5,0x187d87);
 rail(bo,'boRamp',BO.at,0,BO.C,180,2.48,0x6794ae,-.6,.75);
 for(const a of BO.elements.filter(a=>a.kind==='bend'||a.kind==='rf')){
  rail(bo,'boRamp',BO.at,a.s-a.length*.48,a.s+a.length*.48,1,1.92,a.kind==='rf'?0xd0802f:0x236896,.17,.65);
 }
 const light=z=>lightWorld(axis(z));
 rail(ports,'tangent',light,2.4,79.4,18,1.89,0xdf8a21,.86,.82);
 for(const [a,b,w,id] of [[25.4,27.1,3.1,'slits'],[27.7,31.1,4.2,'mirrors'],[33.4,35,3.8,'bragg'],[51,53,3.4,'lenses'],[61.2,63.4,3.4,'lenses'],[66,68.65,5.9,'sample'],[77,80,6.2,'speckle']]){
  rail(ports,id,light,a,b,1,w,0x176d82,1.05,1.85);
 }
 return stage=>{main.visible=stage==='overview';bo.visible=main.visible||stage==='boRamp';ports.visible=main.visible;};
}
export function buildAPS(kit){
 const entries=[],T=kit.THREE;
 function mark(en,zh,p,id,stages=id){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:Array.isArray(stages)?stages:stages.split(' '),kind:'hardware'});
  entries.push(l);return l;
 }
 const localMark=map=>(en,zh,p,id,stages)=>mark(en,zh,map(p),id,stages);
 const lightRoot=new T.Group(),detectorRoot=new T.Group();
 lightRoot.name='8-ID · U21 / HDCM / CRL';lightRoot.userData.chapter='undulator';
 lightRoot.position.fromArray(lightWorld([0,0,0]));lightRoot.rotation.y=portAngle;
 detectorRoot.name='8-ID-I · XPCS';detectorRoot.userData.chapter='sample';
 detectorRoot.position.fromArray(sample);lightRoot.add(detectorRoot);kit.equipment.add(lightRoot);
 const views={
  injector:buildInjector(kit,mark),storage:buildStorage(kit,mark),
  optics:buildLight(kit,lightRoot,localMark(lightWorld),orbitLocal),
  experiment:buildXPCS(kit,detectorRoot,localMark(experimentWorld))
 };
 const wide=overviewHardware(kit);
 const model={views,lightRoot,detectorRoot,state:null,update({stage,local}){
  if(model.state?.stage===stage&&(stage==='overview'||model.state.local===local))return model.state;
  const s=apsState(stage,local);wide(stage);
  for(const [system,view]of Object.entries(views))view.update(stage,s.f,s.system===system?s:null);
  for(const l of entries)l.visible=l.stages.includes(stage);
  model.state=s;return s;
 }};
 return model;
}

