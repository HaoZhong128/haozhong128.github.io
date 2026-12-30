import {buildTransferHardware} from './heps-transfer-hardware.js';
import {buildHepsSwapView} from './heps-swap-view.js';
import * as THREE from 'three';
import {travelingField} from './mechanism-state.js';
import {TOUR_PLACEMENTS,applyPlacement,tourWorldPoint,transformPoint,transformVector,injectionPlacement,sourcePosition} from './tour-world.js';
import {storageTrackPoint,circulation,transportAngles} from './layout.js';
import {connectorCurves} from './beam-routes.js';
import {TOUR_SOURCE_TYPE,TOUR_SOURCE_INDEX,HEPS_SOURCES} from './heps-config.js';
import {BEAMLINE_GEOMETRY as optics} from './beamline-state.js';
import {storageFacilityInjectionPath as storageInjectionPath} from './storage-injection.js';
import {sampleInclusions} from './learning.js';
import {facilityRadiationFrame,facilityRFFrame,sourceTrajectory} from './facility-state.js';
const V=(...p)=>new THREE.Vector3(...p),TAU=Math.PI*2;

// One facility: close observations replace only the matching component in place.
export function buildTour(scene){
 scene.overview();
 const inventory=scene.facilityInserts,baseEquipment=[...scene.equipment.children];
 const contextMaterials=[],contextCopies=new Map();
 function registerContext(object,device=object.userData.device,fadeInClose=true){
  const storage=device==='storage',key=`${storage}:${fadeInClose}`;
  if(!contextCopies.has(key))contextCopies.set(key,new Map());
  const copies=contextCopies.get(key);
  object.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const original=mesh.material;let material=copies.get(original);
   if(!material){material=original.clone();copies.set(original,material);contextMaterials.push({material,storage,fadeInClose,opacity:material.opacity,transparent:material.transparent,depthWrite:material.depthWrite,emissive:material.emissive?.getHex(),emissiveIntensity:material.emissiveIntensity});}
   mesh.material=material;
  });
 }
 for(const object of baseEquipment)registerContext(object,object===inventory.group?'storage':object.userData.device,object!==inventory.group);
 for(const object of scene.buildings.children)registerContext(object,object.userData.device,false);
 const basePaths=scene.particles.splice(0);for(const p of basePaths){p.mesh.visible=false;p.line.visible=false;}
 const baseLabels=[...scene.labels];for(const label of baseLabels)label.tourVisible=false;
 let facilityView=false,lastFrame=null;
 const models=new Map(),dummy=new THREE.Object3D();
 for(const [device,method] of Object.entries({linac:'buildLinac',booster:'buildBooster',storage:'buildStorage',beamlines:'buildBeamline'})){
  const view=Object.create(Object.getPrototypeOf(scene));
  Object.assign(view,{route:device,root:new THREE.Group(),beams:new THREE.Group(),buildings:new THREE.Group(),equipment:new THREE.Group(),materials:{},labels:[],particles:[],dynamic:[],rfArrows:[],boosterFieldArrows:[],linacShells:[],extraParts:[],storageDetail:'ring',storageFacilityContext:device==='storage',photonEnergy:12,cutaway:true,cutPosition:68});
  view.root.add(view.beams,view.buildings,view.equipment);
  const placement=device==='storage'?injectionPlacement:TOUR_PLACEMENTS[device];
  view.label=(text,point,_device,index,lessonStep)=>{
   if(device==='storage'&&(lessonStep!==0||text.includes('BOOSTER')))return;
   if(device==='beamlines'&&text.includes('电子'))return;
   const before=scene.labels.length;scene.label(text,V(...transformPoint(placement,point.toArray())),null,index);
   for(const label of scene.labels.slice(before)){label.tourText=text;label.tourDevice=device;label.tourStep=lessonStep;view.labels.push(label);}
  };
  view[method]();
  if(device==='booster'&&placement.mirrorZ===-1)for(const arrow of view.boosterFieldArrows)arrow.setDirection(V(0,1,0));
  for(const arrow of view.rfArrows)view.beams.add(arrow);
  for(const child of [...view.root.children])if(![view.beams,view.buildings,view.equipment].includes(child))view.equipment.add(child);
  for(const layer of ['beams','buildings','equipment']){applyPlacement(view[layer],placement);scene[layer].add(view[layer]);}
  models.set(device,view);
 }
 const injector=models.get('linac'),boost=models.get('booster'),injection=models.get('storage'),beam=models.get('beamlines'),lesson=beam.beamlineLesson;
 // Closed shells remain visible until the chapter opens their internal structure.
 const gunCover=injector.cylinder(-92,8.3,0,4.55,23.6,0x587e8c,injector.equipment,'x');
 const bunchCovers=injector.injector.parts.filter(p=>p.step===1).map(p=>{const m=injector.cylinder(p.target[0],8.3,0,3.2,5.5,0xb59168,injector.equipment,'x');return m;});
 for(const p of injection.storageLesson.parts)p.group.visible=['storage-hebt-transfer','storage-injection-septa','storage-injection-kickers'].includes(p.id);
 const guide=injection.beams.getObjectByName('storage-injection-guide');
 guide.geometry.setFromPoints(Array.from({length:241},(_,i)=>V(...storageInjectionPath(2.2+i/240*9.8).position)));
 const injectionEffects=injection.beams.getObjectByName('storage-lesson-effects');
 const allowedInjection=new Set(['storage-injection-guide','storage-incoming-packet']);
 for(const child of injectionEffects.children)if(child.name.endsWith('-pulse'))allowedInjection.add(child.name);
 lesson.parts.find(p=>p.id==='beam-source').group.visible=false;
 const boosterContext=new THREE.Group();applyPlacement(boosterContext,TOUR_PLACEMENTS.booster);scene.equipment.add(boosterContext);
 for(const mesh of boost.boosterLesson.parts.find(p=>p.id==='booster-vacuum').group.children.slice(1))boosterContext.add(mesh.clone());
 const injectionContext=new THREE.Group();applyPlacement(injectionContext,injectionPlacement);scene.equipment.add(injectionContext);
 for(const mesh of injection.storageLesson.parts.find(p=>p.id==='storage-hebt-transfer').group.children)if(mesh.geometry?.type==='TubeGeometry')injectionContext.add(mesh.clone());
 registerContext(boosterContext,'booster',false);registerContext(injectionContext,'transport',false);

 const connection=(name,curve,color=0x87abb5)=>{
  const pipe=scene.tube(curve,.13,color,scene.equipment);pipe.name=name;pipe.userData.transferName=name;pipe.userData.device='transport';registerContext(pipe,'transport',false);return curve;
 };
 const lb=connection('LB · 直线至增强器',connectorCurves.lb);
 const br=connection('BR · 增强器至储存环',connectorCurves.br);
 const rb=connection('RB · 储存环回增强器',connectorCurves.rb,0x8b94b7);
 const swap=buildHepsSwapView(scene),transferHardware=buildTransferHardware(scene);
 const returnPipe=scene.equipment.children.find(x=>x.userData.transferName?.startsWith('RB'));
 const striplineLabel='五节条带 · 竖直踢入';
 const transferPacket=scene.mesh(new THREE.SphereGeometry(.18,12,8),new THREE.MeshBasicMaterial({color:0x00b4a3,depthTest:false,depthWrite:false,toneMapped:false}),scene.beams);
 transferPacket.renderOrder=10;
 transferPacket.name='tour-transfer-packet';

 // The stored beam circulates on the same ring seen in the overall model.
 const ringEffects=new THREE.Group();ringEffects.name='tour-storage-effects';scene.beams.add(ringEffects);
 const orbit=t=>V(...storageTrackPoint(t));
 const ringGuide=scene.line(Array.from({length:385},(_,i)=>orbit(i/384*TAU)),0x70d8cb,ringEffects);ringGuide.material.opacity=.3;
 const circulating=new THREE.InstancedMesh(new THREE.SphereGeometry(.55,10,7),new THREE.MeshBasicMaterial({color:0x00c5b0,depthTest:false,depthWrite:false,toneMapped:false}),24);circulating.renderOrder=10;ringEffects.add(circulating);
 const leader=scene.mesh(new THREE.TorusGeometry(1.55,.24,8,28),new THREE.MeshBasicMaterial({color:0x246ee9,depthTest:false,depthWrite:false}),ringEffects);
 leader.rotation.x=Math.PI/2;leader.renderOrder=11;leader.name='recaptured-bunch-marker';
 const source=inventory.ids.find(x=>x.source===HEPS_SOURCES[TOUR_SOURCE_INDEX].id&&x.type===TOUR_SOURCE_TYPE);
 const sourceEffects=new THREE.Group();sourceEffects.name='tour-radiation-effects';sourceEffects.position.copy(source.group.position);sourceEffects.rotation.copy(source.group.rotation);scene.beams.add(sourceEffects);
 const wiggle=u=>V(...sourceTrajectory(u*.85).position);
 const wiggleLine=scene.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:121},(_,i)=>wiggle(i/120))),120,.015,6,false),new THREE.MeshBasicMaterial({color:0x85ffe0}),sourceEffects);wiggleLine.name='source-wave-trajectory';
 const electron=scene.mesh(new THREE.SphereGeometry(.055,12,8),new THREE.MeshBasicMaterial({color:0xccfff1}),sourceEffects);
 const rays=Array.from({length:2},()=>{const g=new THREE.Group();sourceEffects.add(g);for(let j=0;j<2;j++){const wave=scene.mesh(new THREE.TorusGeometry(.04,.005,5,20),new THREE.MeshBasicMaterial({color:0xc6a36c,transparent:true,opacity:.22,depthWrite:false,toneMapped:false}),g);wave.rotation.y=Math.PI/2;wave.position.x=j*.09;}return g;});
 const axialGeometry=new THREE.CylinderGeometry(1,1,5/48,8);axialGeometry.rotateZ(Math.PI/2);
 const axialBeam=new THREE.InstancedMesh(axialGeometry,new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),48);axialBeam.name='undulator-forward-field';sourceEffects.add(axialBeam);
 const axialGlow=new THREE.InstancedMesh(axialGeometry,new THREE.MeshBasicMaterial({color:0xffc661,transparent:true,opacity:.1,depthWrite:false,toneMapped:false}),48);sourceEffects.add(axialGlow);
 const fronts=Array.from({length:5},()=>{const m=scene.mesh(new THREE.TorusGeometry(.085,.009,6,24),new THREE.MeshBasicMaterial({color:0xffe8a8,transparent:true,opacity:1,depthWrite:false,toneMapped:false}),sourceEffects);m.rotation.y=Math.PI/2;return m;});
 const axialColor=new THREE.Color();
 const rfEffects=new THREE.Group();scene.beams.add(rfEffects);
 const rfFields=inventory.rfs.map(r=>{
  const g=new THREE.Group();g.position.copy(r.group.position);g.rotation.copy(r.group.rotation);rfEffects.add(g);
  const arrow=new THREE.ArrowHelper(V(-1,0,0),V(-.35,.16,.25),.9,0xc9a6ff,.2,.1);g.add(arrow);
  const electron=scene.mesh(new THREE.SphereGeometry(.065,10,7),new THREE.MeshBasicMaterial({color:0x03ad97,depthTest:false,depthWrite:false}),g);electron.renderOrder=10;electron.scale.setScalar(2.55);
  const halo=scene.mesh(new THREE.TorusGeometry(1.02,.078,6,32),new THREE.MeshBasicMaterial({color:r.role==='harmonic'?0x7653c6:0xdb8213,transparent:true,opacity:0,depthWrite:false}),g);
  halo.rotation.y=Math.PI/2;
  return {group:g,arrow,electron,halo,role:r.role};
 });

 // A continuous optical path ends at this same specimen in both chapters.
 const specimen=new THREE.Group();specimen.position.fromArray(optics.sample);beam.equipment.add(specimen);
 for(const p of sampleInclusions){const m=beam.mesh(new THREE.SphereGeometry(p.r*.105,12,9),beam.material(p.color,.15,.3),specimen);m.position.set(p.x*.105,p.y*.12,p.z*.105);}
 lesson.specimen.material.opacity=.3;lesson.specimen.material.depthWrite=false;
 const transmission=new THREE.Group();beam.beams.add(transmission);
 const incoming=V(...optics.sample).sub(V(...optics.focus)).normalize(),detectorPoint=V(...optics.sample).addScaledVector(incoming,7/incoming.x);
 const samplePart=lesson.parts.find(p=>p.id==='sample-stage').group;
 for(const m of samplePart.children)if(m.position.x>102){m.position.y=optics.sample[1]+(m.position.x-optics.sample[0])*incoming.y/incoming.x;m.rotation.z=Math.atan2(incoming.y,incoming.x);}
 beam.line([V(...optics.sample),detectorPoint],0xf0cc82,transmission);
 const packets=Array.from({length:4},()=>beam.mesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshBasicMaterial({color:0xffd176}),transmission));
 const signals=sampleInclusions.map(()=>beam.mesh(new THREE.SphereGeometry(.11,9,7),new THREE.MeshBasicMaterial({color:0xffd998}),transmission));
 beam.tourSpecimen=specimen;beam.tourTransmission=transmission;
 for(const [text,point,step] of [['ID21 · 低温永磁波荡器',V(...sourcePosition).add(V(0,2,0)),'radiation'],['基频补能 · 166.6 MHz',inventory.rfs[3].group.position.clone().add(V(0,9,0)),'storage-rf'],['三次谐波 · 499.8 MHz',inventory.rfs[6].group.position.clone().add(V(0,8,0)),'storage-rf']]){
  const before=scene.labels.length;scene.label(text,point);for(const label of scene.labels.slice(before))label.facilityStep=step;
 }

 function update(frame){
  lastFrame=frame;
  const current=frame.modelDevice,f=frame.modelFrame,t=frame.modelTime;
  const exchanging=frame.shotId==='booster-return'||frame.shotId==='booster-merge';
  const swapState=swap.update(frame);
  transferHardware.update(frame,swapState);
  returnPipe.visible=!exchanging;
  const revealDetail=(frame.view==='close'||current==='linac'||exchanging)&&!facilityView;
  const storageFocus=frame.shotId==='storage-orbit';
  for(const item of contextMaterials){
   const fade=storageFocus&&!item.storage?.16:revealDetail&&item.fadeInClose?.14:1;
   const transparent=fade<1||item.transparent,material=item.material;
   if(material.transparent!==transparent){material.transparent=transparent;material.needsUpdate=true;}
   material.opacity=item.opacity*fade;material.depthWrite=fade<1?false:item.depthWrite;
   if(material.emissive){material.emissive.setHex(storageFocus&&item.storage?0x008e96:item.emissive);material.emissiveIntensity=storageFocus&&item.storage?.16:item.emissiveIntensity;}
  }
  boosterContext.visible=current!=='booster';injectionContext.visible=frame.shotId!=='storage-in';
  for(const object of baseEquipment){
   const device=object.userData.device,index=object.userData.beamlineIndex;
   if(device==='linac')object.visible=current!=='linac';
   if(device==='booster')object.visible=object.geometry?.type!=='TubeGeometry'&&current!=='booster';
   if(index===TOUR_SOURCE_INDEX)object.visible=!['beamlines','endstations'].includes(frame.device);
  }
  for(const [device,v] of models){
   const active=current===device,showHardware=active&&(device!=='storage'||frame.shotId==='storage-in');
   v.equipment.visible=showHardware;v.buildings.visible=false;v.beams.visible=showHardware&&!exchanging;
   for(const label of v.labels){
    const stage=device!=='storage'||(t<6.8?label.tourText.startsWith('HEBT'):t<9.2?label.tourText.startsWith('隔场'):t<11.25?label.tourText===striplineLabel:false);
    label.tourVisible=stage&&!exchanging&&!facilityView&&showHardware&&(label.tourStep===undefined||label.tourStep===f.step);
   }
  }
  for(const label of scene.labels)if(label.facilityStep!==undefined)label.tourVisible=!facilityView&&label.facilityStep===frame.shotId;
  for(const label of baseLabels)label.tourVisible=facilityView;
  const v=models.get(current);v.learningFrame=f;v.applyCutaway();
  v.injector?.update(t,f);v.boosterLesson?.update(t,exchanging?{...f,elapsed:26}:frame.shotId==='booster-in'?{...f,elapsed:Math.max(0,(t-2)*1.2)}:f);if(frame.shotId==='booster-in'&&t<2){boost.boosterLesson.bunch.visible=false;boost.boosterLesson.trail.visible=false;}if(current==='storage'&&frame.shotId==='storage-in')v.storageLesson.update(t,f);v.beamlineLesson?.update(t,f);
  if(exchanging){
   boost.boosterLesson.bunch.visible=boost.boosterLesson.trail.visible=false;
   for(const m of boost.boosterLesson.bumpers)m.material.emissiveIntensity=Math.min(1,Math.max(0,(swapState.seconds-26.4)/1.5));
  }
  for(const part of injector.injector.parts)part.group.visible=current==='linac'&&part.step===f.step;
  gunCover.visible=!(current==='linac'&&f.step===0);bunchCovers.forEach(m=>m.visible=!(current==='linac'&&f.step===1));
  for(const child of injectionEffects.children)if(!allowedInjection.has(child.name))child.visible=false;
  for(const p of v.particles){p.mesh.visible=!p.steps||p.steps.includes(f.step);p.line.visible=p.mesh.visible;if(p.mesh.visible){for(let i=0;i<p.count;i++){dummy.position.copy(p.fn(((t*p.speed+i/p.count)%1+1)%1));dummy.scale.setScalar(p.size);dummy.updateMatrix();p.mesh.setMatrixAt(i,dummy.matrix);}p.mesh.instanceMatrix.needsUpdate=true;}}
  for(const arrow of injector.rfArrows){const field=travelingField(arrow.position.x,t);arrow.visible=current==='linac'&&f.step===2;arrow.setDirection(V(field<0?-1:1,0,0));arrow.setLength(Math.max(.2,Math.abs(field)*5),1.2,.6);}
  const radiation=frame.shotId==='radiation',rf=frame.shotId==='storage-rf';
  inventory.setDetails(radiation?source.source:null,rf,TOUR_SOURCE_TYPE);
  ringEffects.visible=frame.shotId==='storage-orbit';
  const storedAngle=transportAngles.storageIn+circulation*frame.progress*TAU;
  leader.position.copy(orbit(storedAngle));
  for(let i=0;i<24;i++){dummy.position.copy(orbit(storedAngle+i/24*TAU));dummy.scale.setScalar(i?1:1.4);dummy.updateMatrix();circulating.setMatrixAt(i,dummy.matrix);}circulating.instanceMatrix.needsUpdate=true;
  sourceEffects.visible=radiation;
  const radiationState=facilityRadiationFrame(frame.progress);electron.position.fromArray(radiationState.electron.position);
  rays.forEach((ray,i)=>{const photon=radiationState.photons[i];ray.visible=!!photon&&photon.age<.28;if(ray.visible){ray.position.fromArray(photon.position);ray.quaternion.setFromUnitVectors(V(1,0,0),V(...photon.direction));for(const wave of ray.children)wave.material.opacity=.24*Math.min(1,(.28-photon.age)/.1);}});
  radiationState.forward.forEach((field,i)=>{
   const strength=field.intensity/16,radius=field.intensity>.001?.01+.018*Math.sqrt(strength):0;
   dummy.position.fromArray(field.position);dummy.rotation.set(0,0,0);dummy.scale.set(1,radius,radius);dummy.updateMatrix();axialBeam.setMatrixAt(i,dummy.matrix);
   axialColor.setRGB(.25+.75*Math.sqrt(strength),.12+.68*Math.sqrt(strength),.035+.3*Math.sqrt(strength));axialBeam.setColorAt(i,axialColor);
   dummy.scale.set(1,radius*3,radius*3);dummy.updateMatrix();axialGlow.setMatrixAt(i,dummy.matrix);
  });
  axialBeam.instanceMatrix.needsUpdate=true;axialBeam.instanceColor.needsUpdate=true;axialGlow.instanceMatrix.needsUpdate=true;
  fronts.forEach((wave,i)=>{const field=radiationState.wavefronts[i];wave.visible=field.intensity>.01;wave.position.fromArray(field.position);wave.material.opacity=.12+.88*field.intensity/16;});
  rfEffects.visible=rf;rfFields.forEach((field,i)=>{const state=facilityRFFrame(frame.progress,i,field.role);field.arrow.setDirection(V(Math.sign(state.electricField)||1,0,0));field.arrow.visible=Math.abs(state.electricField)>.03;field.arrow.setLength(.2+Math.abs(state.electricField)*.7,.16,.08);field.electron.position.fromArray(state.position);field.halo.material.opacity=.08+.92*Math.exp(-12*state.position[0]**2);});
  if(current==='beamlines'){
   for(const effect of lesson.sourceEffects)effect.visible=false;
   const sampleActive=frame.shotId==='sample',angle=sampleActive?frame.progress*Math.PI:0;
   specimen.rotation.y=angle;lesson.specimen.rotation.y=angle;transmission.visible=sampleActive;
   packets.forEach((m,i)=>m.position.copy(V(...optics.sample)).lerp(detectorPoint,(frame.progress*8+i/packets.length)%1));
   signals.forEach((m,i)=>{const p=sampleInclusions[i];m.position.copy(detectorPoint).add(V(-.08,p.y*.14,(p.z*Math.cos(angle)-p.x*Math.sin(angle))*.38));});
  }
  transferPacket.visible=frame.shotId==='booster-out'&&t>=34||frame.shotId==='booster-in'&&t<2;
  if(transferPacket.visible)transferPacket.material.color.setHex(frame.shotId==='booster-in'?0x207bf3:0x00b4a3);
  if(transferPacket.visible)transferPacket.position.copy(frame.shotId==='booster-in'?lb.getPoint(t/2):br.getPoint(Math.min(1,(t-34)/2)));
 }
 return {models,update,swap,transferHardware,transferPacket,inventory,basePaths,connections:{lb,br,rb},contexts:{booster:boosterContext,injection:injectionContext},ringEffects,sourceEffects,rfEffects,get facilityView(){return facilityView;},setFacilityView(value){facilityView=value;if(lastFrame)update(lastFrame);}};
}
