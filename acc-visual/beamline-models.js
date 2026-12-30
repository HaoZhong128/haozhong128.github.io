import * as THREE from 'three';
import {BEAMLINE_GEOMETRY as g,beamlineFrame,beamlineOptics,collimatorHit,focusingHit,beamlineElectron} from './beamline-state.js';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C={navy:0x233e4e,dark:0x304f60,steel:0x7297a5,silver:0xb0cccf,copper:0xc29467,edge:0xe1bd87,mint:0x84eed6,gold:0xffd176,amber:0xa16e3b,glass:0x82b9c7};
const D=V(...g.collimatedDirection),Z=V(0,0,1),N=V(-D.y,D.x,0);

export function buildBeamlineLesson(view){
 const hardware=new THREE.Group();hardware.name='beamline-lesson-hardware';view.equipment.add(hardware);
 const effects=new THREE.Group();effects.name='beamline-lesson-effects';effects.userData.noLessonGlow=true;view.beams.add(effects);
 const parts=[];
 const part=(id,name,description,step,target)=>{
  const group=new THREE.Group();group.name=id;group.userData.part=id;group.userData.lessonStep=step;hardware.add(group);
  parts.push({id,name,description,step,target:[...target],group});return group;
 };
 const basic=(color,opacity=1)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthTest:false,depthWrite:false,toneMapped:false});
 const opticalMesh=(geometry,color,parent=effects,opacity=1)=>{const mesh=new THREE.Mesh(geometry,basic(color,opacity));mesh.renderOrder=8;mesh.userData.noLessonGlow=true;parent.add(mesh);return mesh;};
 const line=(points,color,opacity=1,parent=effects)=>{
  const object=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color,transparent:true,opacity,depthTest:false,depthWrite:false,toneMapped:false}));
  object.renderOrder=7;object.frustumCulled=false;object.userData.noLessonGlow=true;parent.add(object);return object;
 };
 const linePoints=(object,points)=>{
  let attribute=object.geometry.getAttribute('position');
  if(attribute.count<points.length){object.geometry.dispose();object.geometry=new THREE.BufferGeometry();attribute=new THREE.BufferAttribute(new Float32Array(points.length*3),3);attribute.setUsage(THREE.DynamicDrawUsage);object.geometry.setAttribute('position',attribute);}
  points.forEach((point,index)=>attribute.setXYZ(index,point.x,point.y,point.z));attribute.needsUpdate=true;object.geometry.setDrawRange(0,points.length);
 };
 const arrow=(color,length=2)=>{
  const object=new THREE.ArrowHelper(V(1,0,0),V(),length,color,.55,.32);object.userData.noLessonGlow=true;
  object.traverse(child=>{child.renderOrder=9;child.userData.noLessonGlow=true;if(child.material){child.material.depthTest=false;child.material.depthWrite=false;child.material.toneMapped=false;child.material.transparent=true;}});
  effects.add(object);return object;
 };
 const flange=(point,direction,radius,parent)=>{
  const mesh=view.mesh(new THREE.TorusGeometry(radius,.12,7,32),view.material(C.silver,.65,.35),parent);mesh.position.copy(point);mesh.quaternion.setFromUnitVectors(Z,direction);return mesh;
 };
 const openPipe=(a,b,radius,parent)=>{
  const start=V(...a),end=V(...b),axis=end.clone().sub(start).normalize();
  const mesh=view.mesh(new THREE.CylinderGeometry(radius,radius,start.distanceTo(end),28,1,true,0,Math.PI),view.material(C.glass,.45,.4,{transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}),parent);
  mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(V(0,1,0),axis);
  flange(start,axis,radius,parent);flange(end,axis,radius,parent);return mesh;
 };
 const support=(x,y,z,width,parent)=>{
  view.box(x,1.1,z,width+2,1.2,8,C.navy,parent);view.box(x,y/2,z,width,Math.max(1,y-2),4.4,C.dark,parent);
  view.box(x,y-.4,z,width+1,.8,6.5,C.steel,parent);
  for(const dx of [-width/3,width/3])view.cylinder(x+dx,1.8,z+2.5,.17,.3,C.edge,parent);
 };

 const vacuum=part('beam-vacuum','光束线真空输送组件','开窗展示的真空管沿实际光路连接各光学组件，减少空气吸收与散射。光路在反射镜和晶体表面发生转折。',3,[24,20,0]);
 const source=part('beam-source','储存环辐射引出段','电子经过波荡器后沿储存环弧线继续运动；同步辐射从前进方向的小角锥离开，只有有限角度被前端接收。',0,g.source);
 const mask=part('beam-front-end','前端接收孔与吸收掩模','实体掩模只留中央开孔。超出接收角的光停在吸收面，开孔以内的光才进入后续光学系统。',0,[-80,12,0]);
 const slit=part('slit','四叶狭缝','上下、左右叶片限定光束通过的空间范围。狭缝只做筛选，不会自动把发散光变为平行光。',1,[-66,12,0]);
 const coll=part('collimating-mirror','掠入射准直镜','发散射线在弯曲镜面的不同位置反射后沿相同方向传播。镜面为原理示意，发散角和反射偏转均放大。',1,g.collimator);
 const mono=part('monochromator','双晶单色器','两片 Si(111) 晶体选取窄能带。5–25 keV 能量控制联动晶体布拉格角与第二晶体的位置，维持固定出射光路。',2,g.crystal1);
 const focus=part('mirror','聚焦反射镜','窄带光在曲面镜上发生反射，向样品位置会聚。镜面和射线使用同一组几何交点。',2,g.focus);
 const sample=part('sample-stage','样品与实验接口','经过接收、限束、准直、选能和聚焦的同步辐射照射样品，再进入用户实验。',3,g.sample);

 view.box(-10,-.1,0,224,.9,13,C.navy,vacuum);
 for(const z of [-6,6])view.box(-10,.5,z,222,.12,.12,0x547782,vacuum);
 const axisAt=x=>[x,g.crystal1[1]+(x-g.crystal1[0])*Math.tan(g.collimatorAngle),g.exitOffset];
 for(const [a,b,r] of [
  [[-111,12,0],[-82,12,0],2.9],
  [[-77.5,12,0],[-68,12,0],1.65],
  [[-64,12,0],[-57,12,0],1.8],
  [[-18,axisAt(-18)[1],0],[-12,axisAt(-12)[1],0],2.8],
  [axisAt(12),axisAt(27),2.35],
  [[58, g.focus[1]+(58-g.focus[0])*(g.sample[1]-g.focus[1])/(g.sample[0]-g.focus[0]),g.exitOffset],[90, g.focus[1]+(90-g.focus[0])*(g.sample[1]-g.focus[1])/(g.sample[0]-g.focus[0]),g.exitOffset],2.15],
 ])openPipe(a,b,r,vacuum);
 for(const x of [-100,-72,19,74])support(x,x<0?8:11,0,2.6,vacuum);

 // A small storage-ring continuation makes the electron / photon split explicit.
 view.box(-121,7.7,0,16,.8,6.2,C.dark,source);
 for(let i=0;i<7;i++){
  const x=-127+i*2;
  view.box(x,9.3,0,1.7,1.3,4.2,i%2?C.copper:C.steel,source);
  view.box(x,14.7,-1.3,1.7,1.3,1.7,i%2?C.steel:C.copper,source);
 }
 const orbitPoints=Array.from({length:45},(_,i)=>V(...beamlineElectron(2.2+i/44*12.4).position));
 // The first bend belongs to the open extraction chamber: the tangent photon
 // outlet must not cross a closed wall while separating from the stored beam.
 const arcPipePoints=Array.from({length:37},(_,i)=>V(...beamlineElectron(4.2+i/36*10.4).position));
 view.tube(arcPipePoints,.34,C.steel,source);
 for(const t of [3.8,6.4,9]){
  const path=beamlineElectron(t),group=new THREE.Group();group.position.fromArray(path.position);group.rotation.y=-Math.atan2(path.direction[2],path.direction[0]);source.add(group);
  for(const y of [-1.5,1.5]){view.box(0,y,0,4,.8,3.4,C.steel,group);view.box(0,y*.7,0,3.5,.3,2.8,C.copper,group);}
  view.box(0,-6.4,0,2.5,7,3,C.dark,group);
 }
 const electronGuide=line([V(-129,12,0),V(...g.source),...orbitPoints],C.mint,.22);
 const electron=opticalMesh(new THREE.SphereGeometry(.26,12,8),C.mint);electron.name='beamline-storage-electron';
 const electronTrail=line([V(),V()],C.mint,.9);
 const electronArrow=arrow(C.mint,2.5);

 // Four real solids surround each clear opening. Rays stop at the front face.
 const aperture=(parent,geometry,outerHeight,outerWidth,color)=>{
  const {x,halfHeight:hy,halfWidth:hz,depth}=geometry,cy=12,cx=x+depth/2;
  for(const sign of [-1,1]){
   const top=view.box(cx,cy+sign*(hy+(outerHeight-hy)/2),0,depth,outerHeight-hy,outerWidth*2,color,parent);top.userData.apertureSolid=true;
   const side=view.box(cx,cy,sign*(hz+(outerWidth-hz)/2),depth,hy*2,outerWidth-hz,color,parent);side.userData.apertureSolid=true;
  }
  // Trim follows the hole, so there is never a decorative solid over the aperture.
  for(const y of [cy-hy,cy+hy])view.box(x-.05,y,0,.12,.08,hz*2,C.edge,parent);
  for(const z of [-hz,hz])view.box(x-.05,cy,z,.12,hy*2,.08,C.edge,parent);
 };
 aperture(mask,g.mask,5.1,4,C.copper);support(-79.2,6.6,0,5,mask);
 for(const y of [8,16])for(const z of [-3,3]){const bolt=view.cylinder(-80.12,y,z,.18,.2,C.silver,mask,'x');bolt.userData.apertureBolt=true;}
 aperture(slit,g.slit,4,3.4,C.silver);support(-65.4,7.6,0,4.3,slit);
 for(const y of [6,18]){view.cylinder(-65.4,y,0,.42,2.4,C.copper,slit);view.box(-65.4,y+(y<12?-1.5:1.5),0,2,1.6,2,C.dark,slit);}
 for(const z of [-5,5])view.cylinder(-65.4,12,z,.4,2.3,C.steel,slit,'z');

 const curvedMirror=(points,parent,z,width,thickness=-.58)=>{
  const ordered=points.slice().sort((a,b)=>a[0]-b[0]),shape=new THREE.Shape();shape.moveTo(ordered[0][0],ordered[0][1]);
  ordered.slice(1).forEach(p=>shape.lineTo(p[0],p[1]));
  ordered.slice().reverse().forEach(p=>shape.lineTo(p[0],p[1]+thickness));shape.closePath();
  const body=view.mesh(new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false}),view.material(C.silver,.75,.24),parent);body.position.z=z-width/2;
  for(const edge of [-width/2,width/2])view.tube(ordered.map(p=>V(p[0],p[1],z+edge)),.055,C.edge,parent);
  return body;
 };
 const collPoints=Array.from({length:45},(_,i)=>collimatorHit(-.024+i/44*.048).position);
 const collSurface=curvedMirror(collPoints,coll,0,4);collSurface.name='beamline-parabolic-collimator';
 support(-38,7.8,0,22,coll);
 for(const x of [-49,-28]){view.cylinder(x,9.3,0,.28,2.6,C.copper,coll);view.cylinder(x,8.1,0,1.1,.3,C.silver,coll);}

 // Local x is the collimated beam, local y is laboratory z. A local z rotation
 // therefore remains the existing setPhotonEnergy() Si(111) control contract.
 const crystalBasis=new THREE.Matrix4().makeBasis(D,Z,D.clone().cross(Z));
 const firstPivot=new THREE.Group(),secondPivot=new THREE.Group();
 for(const pivot of [firstPivot,secondPivot]){pivot.quaternion.setFromRotationMatrix(crystalBasis);mono.add(pivot);}
 firstPivot.position.fromArray(g.crystal1);
 const crystal1=view.box(0,-.10,0,5.8,.2,6.2,0xa9dfd4,firstPivot);
 const crystal2=view.box(0,-.10,0,5.8,.2,6.2,0xa9dfd4,secondPivot);
 crystal1.name='beamline-first-crystal';crystal2.name='beamline-second-crystal';
 view.monochromatorCrystal=crystal1;
 // Centers lie on the reflecting faces; slabs sit behind those faces.
 crystal1.geometry.translate(0,-.10,0);crystal1.position.y=0;
 crystal2.geometry.translate(0,.10,0);crystal2.position.y=0;
 view.box(-1.3,13.5,.5,21,1.2,10,C.steel,mono);
 support(-1.3,12.8,.5,16.5,mono);
 for(const z of [-3.8,4.8])view.box(-1.3,14.3,z,19,.35,.35,C.copper,mono);
 const firstPedestal=view.cylinder(-6,16.1,0,.6,3,C.dark,mono),secondPedestal=view.cylinder(0,16.1,1.7,.6,3,C.dark,mono);
 const energyStop=view.box(10.4,axisAt(10)[1],0,.8,6,.7,C.copper,mono);energyStop.name='beamline-undiffracted-energy-stop';
 for(const z of [-4,5])for(const x of [-10,8])view.cylinder(x,14.35,z,.16,.25,C.edge,mono);

 const focusOrigins=Array.from({length:37},(_,i)=>V(...g.crystal1).add(V(0,0,g.exitOffset)).addScaledVector(N,-1.1+i/36*2.2).toArray());
 const focusSurface=curvedMirror(focusOrigins.map(p=>focusingHit(p).position),focus,g.exitOffset,4.2,.58);focusSurface.name='beamline-parabolic-focusing-mirror';
 support(40,24,g.exitOffset,15,focus);
 // Edge mounts keep both the incoming fan and reflected converging beam clear.
 for(const x of [35,45])for(const side of [-1,1]){
  const z=g.exitOffset+side*1.7;
  const post=view.cylinder(x,26.55,z,.28,4.2,C.copper,focus);post.name='beamline-focus-edge-mount';
  view.cylinder(x,24.5,z,.9,.28,C.silver,focus);
 }

 view.box(96,2,g.exitOffset,16,3,14,C.dark,sample);
 view.cylinder(96,8,g.exitOffset,5.3,9,C.steel,sample);view.cylinder(96,13.2,g.exitOffset,6.1,1.1,C.silver,sample);
 view.cylinder(96,15.3,g.exitOffset,2.2,3.1,C.dark,sample);view.cylinder(96,17.1,g.exitOffset,1.5,.6,C.edge,sample);
 const specimen=view.mesh(new THREE.CylinderGeometry(.55,.55,1.8,12),view.material(0x9fddcc,.2,.25,{transparent:true,opacity:.68}),sample);specimen.position.fromArray(g.sample);specimen.name='beamline-specimen';
 for(const x of [91,101])view.box(x,14.2,g.exitOffset,1.5,.6,7,C.steel,sample);
 view.box(103,18,g.exitOffset,.6,6,6,C.dark,sample);view.box(102.65,18,g.exitOffset,.08,4.7,4.7,0x396d79,sample);
 const sampleSpot=opticalMesh(new THREE.SphereGeometry(.19,12,8),C.gold);sampleSpot.position.fromArray(g.sample);sampleSpot.name='beamline-sample-light';

 const photons=Array.from({length:9},(_,index)=>{
  const accepted=index>=2&&index<=6,color=accepted?C.gold:C.amber;
  const packet=new THREE.Group();packet.name=`beamline-photon-${index}`;packet.userData.noLessonGlow=true;effects.add(packet);
  opticalMesh(new THREE.SphereGeometry(.14,9,7),color,packet);
  for(const offset of [-.3,.3]){const ring=opticalMesh(new THREE.TorusGeometry(.22,.025,5,18),color,packet,.85);ring.rotation.y=Math.PI/2;ring.position.x=offset;}
  const guide=line([V(),V()],color,.16),trail=line([V(),V()],color,accepted?.88:.52),head=arrow(color,accepted?2.2:1.7);
  const segments=Array.from({length:7},()=>opticalMesh(new THREE.CylinderGeometry(accepted?.045:.035,accepted?.045:.035,1,6),color,effects,accepted?.7:.4));
  const stop=opticalMesh(new THREE.SphereGeometry(.13,9,7),C.amber,effects,.95);
  return {packet,guide,trail,head,segments,stop};
 });
 const contactMarkers=[g.collimator,g.focus].map(p=>{const dot=opticalMesh(new THREE.SphereGeometry(.13,10,8),C.mint);dot.position.fromArray(p);return dot;});
 view.label('同步辐射 · 向前发出',V(-113,22,0),null,undefined,0);
 view.label('有限接收 · 掩模吸收外侧光',V(-80,22,0),null,'01',0);
 view.label('狭缝 · 限束',V(-66,22,0),null,'02',1);
 view.label('曲面反射 · 准直',V(-38,22,0),null,'02',1);
 view.label('双晶 Si(111) · 选能',V(-1,29,2),null,'03',2);
 view.label('反射镜 · 聚焦',V(40,38,g.exitOffset),null,'03',2);
 view.label('样品 · 实验接口',V(96,28,g.exitOffset),null,'04',3);
 view.box(-8,20,-7.6,224,41,.3,0x587b8b,view.buildings,{transparent:true,opacity:.13,depthWrite:false});
 for(const entry of parts)entry.group.traverse(object=>{if(object.isMesh){object.userData.part=entry.id;object.userData.lessonStep=entry.step;}});
 view.extraParts??=[];view.extraParts.push(...parts);
 const views=[
  {target:V(-97,12,-1),position:V(-88,43,84)},
  {target:V(-47,14,0),position:V(-35,44,89)},
  {target:V(16,23,1),position:V(28,58,99)},
  {target:V(72,21,1.7),position:V(82,52,87)},
 ];
 view.defaultTarget=V(-10,13,-2);view.defaultPosition=V(61,117,240);
 const lesson={hardware,effects,views,photons,electron,sourceEffects:[electron,electronGuide,electronTrail,electronArrow],specimen,sampleSpot,parts,state:null,update};
 function update(seconds,frame){
  let elapsed=seconds;
  if(frame){const step=Math.max(0,Math.min(3,Number.isFinite(frame.step)?frame.step:0));elapsed=step*12+Math.max(0,Math.min(1,Number.isFinite(frame.progress)?frame.progress:0))*12;}
  const state=beamlineFrame(elapsed,view.photonEnergy??12),optics=beamlineOptics(state.photonEnergy);lesson.state=state;
  crystal1.rotation.z=optics.theta;crystal2.rotation.z=optics.theta;secondPivot.position.fromArray(optics.crystal2);
  // Mount the crystals at their lower transverse edges, keeping the central
  // incident and reflected rays clear of the mechanical support columns.
  for(const [pedestal,center] of [[firstPedestal,optics.crystal1],[secondPedestal,optics.crystal2]]){
   const mount=V(...center).addScaledVector(N,-2.8);pedestal.position.set(mount.x,(14.7+mount.y)/2,mount.z);pedestal.scale.y=(mount.y-14.7)/3;
  }
  for(let i=0;i<photons.length;i++){
   const mesh=photons[i],ray=state.rays[i],photon=state.photons[i];
   mesh.packet.position.fromArray(photon.position);mesh.packet.quaternion.setFromUnitVectors(V(1,0,0),V(...photon.direction));
   mesh.packet.visible=photon.visible&&!photon.completed;
   linePoints(mesh.guide,ray.nodes.map(n=>V(...n.position)));mesh.guide.visible=ray.accepted||state.step===0;
   mesh.guide.material.opacity=ray.accepted?.12:.14;
   const trail=photon.trail.length>1?photon.trail.map(p=>V(...p)):[V(...g.source),V(...g.source)];
   linePoints(mesh.trail,trail);mesh.trail.visible=photon.visible;
   mesh.trail.material.opacity=ray.accepted?.9:state.step===0?.48:.18;
   mesh.head.visible=photon.visible&&!photon.completed;mesh.head.position.fromArray(photon.position).addScaledVector(V(...photon.direction),-2.5);mesh.head.setDirection(V(...photon.direction));
   mesh.stop.visible=photon.absorbed;mesh.stop.position.fromArray(ray.nodes.at(-1).position);mesh.stop.material.opacity=state.step===0||ray.accepted?.9:.25;
   mesh.segments.forEach((segment,j)=>{
    segment.visible=photon.visible&&j<trail.length-1;
    if(!segment.visible)return;
    const start=trail[j],end=trail[j+1],delta=end.clone().sub(start),length=delta.length();
    segment.position.copy(start).add(end).multiplyScalar(.5);segment.scale.y=Math.max(.0001,length);segment.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());
    segment.material.opacity=ray.accepted?.65:state.step===0?.35:.12;
   });
  }
  electron.position.fromArray(state.electron.position);electron.visible=state.step===0;
  linePoints(electronTrail,Array.from({length:30},(_,i)=>V(...beamlineElectron(Math.max(0,state.time-1.3+i/29*1.3)).position)));electronTrail.visible=state.step===0;
  electronGuide.visible=state.step===0;
  electronArrow.position.fromArray(state.electron.position).addScaledVector(V(...state.electron.direction),-3);electronArrow.setDirection(V(...state.electron.direction));electronArrow.visible=state.step===0;
  contactMarkers[0].visible=state.time>=20;contactMarkers[1].visible=state.time>=35;sampleSpot.visible=state.time>=46;
  return state;
 }
 view.setPhotonEnergy?.(view.photonEnergy??12);update(0);return lesson;
}
