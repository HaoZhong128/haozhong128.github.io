import * as THREE from 'three';
import {STORAGE_GEOMETRY as g,storageOrbit,storageTrajectory,storageInsertionContains,storageSequenceFrame} from './storage-state.js';
import {STORAGE_INJECTION_GEOMETRY,STORAGE_FACILITY_APPROACH} from './storage-injection.js';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const C={steel:0x688b98,dark:0x304e5d,coil:0xb88e66,copper:0xc89b66,edge:0xe2bf8b,beam:0x8af7e2,photon:0xffd783,field:0xb7a0f0,north:0x90c8ce,south:0xc69079};
class OrbitSection extends THREE.Curve{
 constructor(start,end){super();this.start=start;this.end=end;}
 getPoint(t,target=V()){return target.fromArray(storageOrbit(this.start+(this.end-this.start)*t).position);}
}
class InjectionSection extends THREE.Curve{
 constructor(start,end,path){super();this.start=start;this.end=end;this.path=path;}
 getPoint(t,target=V()){return target.fromArray(this.path(this.start+(this.end-this.start)*t).position);}
}
class BoosterLoop extends THREE.Curve{
 constructor(geometry){super();this.geometry=geometry;}
 getPoint(t,target=V()){const {center,radius}=this.geometry,angle=t*Math.PI*2;return target.set(center[0]+radius*Math.cos(angle),center[1],center[2]+radius*Math.sin(angle));}
}

export function buildStorageLesson(view){
 const injectionGeometry=view.storageFacilityContext?STORAGE_FACILITY_APPROACH:STORAGE_INJECTION_GEOMETRY,storageInjectionPath=injectionGeometry.path,source=injectionGeometry.booster;
 const transferTarget=storageInjectionPath(4.3).position;
 const hardware=new THREE.Group();hardware.name='storage-lesson-hardware';view.root.add(hardware);
 const effects=new THREE.Group();effects.name='storage-lesson-effects';effects.userData.noLessonGlow=true;view.beams.add(effects);
 const parts=[];
 const part=(id,name,description,step,target)=>{
  const group=new THREE.Group();group.name=id;group.userData.part=id;group.userData.lessonStep=step;hardware.add(group);
  parts.push({id,name,description,step,target:[...target],group});return group;
 };
 const material=(color,extra={})=>view.material(color,.55,.4,extra);
 const mesh=(geometry,color,parent,extra={})=>view.mesh(geometry,material(color,extra),parent);
 const line=(points,color,parent=effects,opacity=1)=>{
  const object=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false,depthTest:false}));object.renderOrder=6;object.frustumCulled=false;parent.add(object);return object;
 };
 const ring=(parent,x,inner,outer,thickness=.2,color=C.edge)=>{
  const shape=new THREE.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);const hole=new THREE.Path();hole.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(hole);
  const object=mesh(new THREE.ExtrudeGeometry(shape,{depth:thickness,steps:1,bevelEnabled:false,curveSegments:32}),color,parent);object.rotation.y=Math.PI/2;object.position.x=x-thickness/2;return object;
 };
 const arcTube=(parent,start,end,radius,color,extra={})=>mesh(new THREE.TubeGeometry(new OrbitSection(start,end),Math.max(12,Math.ceil((end-start)/1.2)),radius,8,false),color,parent,extra);
 const arrow=(parent,origin,direction,color,size=1.5)=>{
  const object=new THREE.ArrowHelper(V(...direction),V(...origin),size,color,.36,.2);object.line.material.transparent=true;object.cone.material.transparent=true;object.line.material.depthTest=false;object.cone.material.depthTest=false;object.renderOrder=8;parent.add(object);return object;
 };

 // Each selectable assembly is a sibling. Moving one in exploded view cannot move another twice.
 const booster=source?part('storage-booster-source','BOOSTER 来束来源','增强器的中心、半径和引出方位沿用总览。这里展开储存环注入区的直线段和 BR 线末端，角度和器件尺寸已放大。',0,source.center):null;
 const transfer=part('storage-hebt-transfer','HEBT 高能输运线','输运线的束流管、聚焦与弯转硬件共用同一轴线，将 BOOSTER 来束送到有高度偏移的注入通道。',0,transferTarget);
 const septa=part('storage-injection-septa','Lambertson 隔场磁铁','一台倾斜安装的隔场磁铁引导来束靠近循环束。出口两轨道竖直相距约 5.2 mm，图中放大了高度差。',0,[-40,12,80]);
 const kickers=part('storage-injection-kickers','五节条带踢轨器','同一真空室内有五节 300 mm 电极，合计竖直偏转约 1.61 mrad。发亮的电极标出束团的通过位置。',0,[-25,8.5,80]);
 const magnets=part('storage-magnets','弯转与聚焦磁铁','弧线段由重复磁铁单元引导电子转弯，并约束横向束流。两段插入件所在的直线不放置这些磁铁。',1,[-85,8,0]);
 const vacuum=part('storage-vacuum','闭合真空轨道','两段直线与圆弧连续相切；波荡器和射频腔的中心孔都在同一条轨道上。管道中间的青线表示电子束轴线。',1,[58,8,59]);
 const undulator=part('storage-undulator','紧凑波荡器','上下相对的磁极沿电子前进方向交替。电子在开放的磁隙中作小幅横向摆动，辐射向前发出，电子仍沿环运行。',2,g.undulator.center);
 const rf=part('storage-rf-cavity','同轴射频补能腔','三个剖开的腔室与直线束流管同轴；电子在同步相位穿过间隙，电场对负电子做正功，补回辐射损失。尺寸与腔室数量仅作原理示意。',3,g.rf.center);
 undulator.position.fromArray(g.undulator.center);rf.position.fromArray(g.rf.center);rf.rotation.y=Math.PI;

 // The source keeps the overview topology; only the facility approach omits it.
 // Every visible aperture follows the same path that drives the incoming packet.
 if(source){
 mesh(new THREE.TubeGeometry(new BoosterLoop(source),140,.42,8,true),C.steel,booster,{transparent:true,opacity:.58,depthWrite:false});
 const boosterBase=mesh(new THREE.TubeGeometry(new BoosterLoop(source),140,1.9,6,true),C.dark,booster);boosterBase.scale.y=.16;boosterBase.position.y=source.center[1]*(1-.16)-1.9;
 for(let index=0;index<24;index++){
  const angle=index/24*Math.PI*2,assembly=new THREE.Group();assembly.position.set(source.center[0]+source.radius*Math.cos(angle),source.center[1],source.center[2]+source.radius*Math.sin(angle));assembly.rotation.y=-angle-Math.PI/2;booster.add(assembly);
  view.box(0,-1.1,0,3.1,.7,2.4,C.steel,assembly);view.box(0,1.1,-.55,3.1,.7,1.3,C.steel,assembly);
  view.box(0,-.65,0,2.6,.25,2.15,C.coil,assembly);view.box(0,.65,-.55,2.6,.25,1.2,C.coil,assembly);
  if(index%3===0)view.box(0,-5.6,0,1.5,7,1.8,C.dark,assembly);
 }
 }
 mesh(new THREE.TubeGeometry(new InjectionSection(2.2,12,storageInjectionPath),220,.4,8,false),C.steel,transfer,{transparent:true,opacity:.38,depthWrite:false});
 const injectionGuide=line(Array.from({length:241},(_,i)=>V(...storageInjectionPath(i/20).position)),C.beam,effects,.47);injectionGuide.name='storage-injection-guide';
 const deviceGroup=(device,parent)=>{
  const group=new THREE.Group();group.name=device.id;group.position.fromArray(device.position);group.quaternion.setFromUnitVectors(V(1,0,0),V(...device.direction));group.userData.injectionDevice=true;group.userData.injectionTime=device.time;parent.add(group);return group;
 };
 for(const device of [...injectionGeometry.focusers,injectionGeometry.bend]){
  const group=deviceGroup(device,transfer),length=device.length;
  for(const y of [-1.1,1.1]){view.box(0,y,-.35,length,.65,2.4,C.steel,group);view.box(0,y*.65,-.35,length*.83,.25,2.05,C.coil,group);}
  view.box(0,0,-1.5,length,2.9,.45,C.dark,group);view.box(0,-3.2,-.2,1.3,3,1.8,C.dark,group);
  for(const end of [-1,1])ring(group,end*(length/2+.28),.43,.66,.13,C.steel);
 }
 for(const device of injectionGeometry.septa){
  const group=deviceGroup(device,septa),length=device.length;
  // Open top/front plates expose the incoming aperture. The second channel
  // follows the curved circulating orbit below and behind it, not a fake parallel beam.
  view.box(0,-1.15,-.3,length,.7,2.4,C.steel,group);view.box(0,1.15,-.7,length,.7,1.55,C.steel,group);
  view.box(0,0,-1.4,length,3.1,.55,C.dark,group);view.box(0,-.68,-.1,length,.18,1.9,C.copper,group);
  view.box(0,.69,-.65,length,.25,1.3,C.coil,group);
  for(const end of [-1,1])ring(group,end*(length/2+.2),.42,.64,.14,C.edge);
  const circulatingS=g.length-g.radius*Math.asin((-16-device.position[0])/g.radius);
  arcTube(septa,circulatingS-length/2,circulatingS+length/2,.64,C.copper,{transparent:true,opacity:.28,depthWrite:false});
  const circulating=storageOrbit(circulatingS).position;
  view.box(circulating[0],circulating[1]-1.1,circulating[2]-.6,length,.65,2.2,C.dark,septa);
 }
 const kickerPulses=[];
 for(const device of injectionGeometry.kickers){
  const group=deviceGroup(device,kickers),length=device.length;
  // Two long electrodes are an identifiable stripline, with no opaque body over the beam.
  for(const y of [-.72,.72])view.box(0,y,-.1,length,.16,1.25,C.copper,group);
  view.box(0,-1.35,-.3,length+.04,.55,2.1,C.dark,group);
  if(device.section===1||device.section===5)ring(group,(device.section===1?-1:1)*length/2,.43,.64,.12,C.steel);
  const sleeve=view.cylinder(0,0,0,1.02,length+.055,C.steel,group,'x');
  sleeve.material=new THREE.MeshBasicMaterial({color:0x59b0ca,transparent:true,opacity:.12,depthWrite:false});
  for(const x of [-length/3,length/3])view.cylinder(x,1.12,-.48,.14,.65,C.edge,group);
  const pulse=new THREE.Group();pulse.name=`${device.id}-pulse`;pulse.position.fromArray(device.position);pulse.quaternion.copy(group.quaternion);effects.add(pulse);
  for(const x of [-.5,0,.5]){
   const stroke=arrow(pulse,[x,.55,0],[0,1,0],C.beam,1.05);stroke.line.material.opacity=.9;stroke.cone.material.opacity=.9;
  }
  const flash=mesh(new THREE.CylinderGeometry(.98,.98,length,18,1,true),0xffad25,pulse,{transparent:true,opacity:.5,depthWrite:false});flash.rotation.z=Math.PI/2;
  kickerPulses.push(pulse);
 }
 const incomingPacket=new THREE.Group();incomingPacket.name='storage-incoming-packet';effects.add(incomingPacket);
 const incomingCore=new THREE.Mesh(new THREE.SphereGeometry(.43,14,10),new THREE.MeshBasicMaterial({color:0x00b8a6,depthTest:false,depthWrite:false}));incomingCore.scale.x=1.35;incomingCore.renderOrder=10;incomingPacket.add(incomingCore);
 const emptyBucket=new THREE.Group();emptyBucket.name='storage-empty-rf-bucket';effects.add(emptyBucket);
 for(const y of [-.9,.9])for(const z of [-.9,.9])line([V(0,y,z*.55),V(0,y,z),V(0,y*.55,z)],C.photon,emptyBucket,.9);

 const magnetPositions=[];
 // Reserve the final arc sector for the two-channel injection apparatus. A
 // repeating stock magnet here would physically obstruct the incoming channel.
 for(let s=35;s<g.length-40;s+=8.25)if(!storageInsertionContains(s,7)&&storageOrbit(s).section.endsWith('arc'))magnetPositions.push(s);
 const dummy=new THREE.Object3D();
 const instances=(geometry,color,locations,localOffset,scale=[1,1,1])=>{
  const object=new THREE.InstancedMesh(geometry,material(color),locations.length);magnets.add(object);
  locations.forEach((s,index)=>{
   const p=storageOrbit(s),angle=Math.atan2(-p.tangent[2],p.tangent[0]);dummy.position.fromArray(p.position);dummy.rotation.set(0,angle,0);
   dummy.position.add(V(...localOffset).applyAxisAngle(V(0,1,0),angle));dummy.scale.set(...scale);dummy.updateMatrix();object.setMatrixAt(index,dummy.matrix);
  });return object;
 };
 for(const y of [-2.05,2.05])instances(new THREE.BoxGeometry(5.5,1.25,5.3),C.steel,magnetPositions,[0,y,0]);
 for(const y of [-1.3,1.3])instances(new THREE.BoxGeometry(4.7,.5,4.5),C.coil,magnetPositions,[0,y,0]);
 instances(new THREE.BoxGeometry(5.5,3.2,.85),C.dark,magnetPositions,[0,0,-2.35]);
 instances(new THREE.BoxGeometry(3.8,4.9,4.4),C.dark,magnetPositions,[0,-5.5,0]);
 instances(new THREE.BoxGeometry(6.6,.65,6.2),0x4c6875,magnetPositions,[0,-7.7,0]);
 // A narrow base follows the same racetrack; it is not a second, misleading beam orbit.
 const base=arcTube(magnets,0,g.length,3.15,0x263e4b);base.scale.y=.12;base.position.y=-.9;
 for(const [start,end] of [[0,7],[25,g.rf.s-4.5],[g.rf.s+4.5,g.length]])arcTube(vacuum,start,end,.48,0x9dbcc0,{transparent:true,opacity:.5,depthWrite:false});
 const orbitPoints=Array.from({length:401},(_,i)=>V(...storageOrbit(i/400*g.length).position));
 line(orbitPoints,0x4b9c9a,effects,.45).name='storage-closed-beam-axis';
 for(const s of [0,7,25,32,g.rf.s-4.5,g.rf.s+4.5]){
  const p=storageOrbit(s),flange=mesh(new THREE.TorusGeometry(.67,.095,6,20),C.steel,vacuum);flange.position.fromArray(p.position);flange.quaternion.setFromUnitVectors(V(0,0,1),V(...p.tangent));
 }

 // Four magnetic periods, with opposite poles above and below a fully visible beam gap.
 view.box(0,-3.3,-.1,20.5,.7,4.6,C.dark,undulator);
 view.box(0,3.3,-1.3,20.5,.7,1.8,C.dark,undulator);
 for(let i=0;i<8;i++){
  const x=-9+(i+.5)*2.25;
  view.box(x,2.3,-1.1,2.09,1.3,1.7,i%2?C.south:C.north,undulator);
  view.box(x,-2.3,0,2.09,1.3,3.55,i%2?C.north:C.south,undulator);
  for(const y of [-3.72,3.72])view.cylinder(x,y,-1.1,.16,.2,0xd3c6a4,undulator);
 }
 for(const x of [-10,10])view.box(x,0,-2.35,.7,6.4,.6,C.steel,undulator);
 for(const x of [-6.7,6.7]){
  view.box(x,-5.6,-.1,2.2,3.8,3.2,C.steel,undulator);view.box(x,-7.65,-.1,4.2,.55,5.4,C.dark,undulator);
 }
 // Thin rear half-shells expose the gap rather than drawing a solid tube over the electron.
 const gapShell=mesh(new THREE.CylinderGeometry(1.05,1.05,18,28,1,true,Math.PI/2,Math.PI),0x8ec6c6,undulator,{transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false});gapShell.rotation.z=-Math.PI/2;
 const wiggleGuide=line(Array.from({length:161},(_,i)=>V(...storageTrajectory(7+18*i/160).position)),C.beam,effects,.24);wiggleGuide.name='storage-wiggle-guide';
 const magneticArrows=[];
 for(let i=0;i<8;i++){
  const positive=i%2===0,object=arrow(effects,[-9+(i+.5)*2.25,8+(positive?-1.1:1.1),79.15],[0,positive?1:-1,0],positive?C.north:C.south,2.2);object.line.material.opacity=.3;object.cone.material.opacity=.3;magneticArrows.push(object);
 }
 const photonGuide=line([V(12,8,80),V(64,8,80)],C.photon,effects,.18);

 // Lathed, open half-cells preserve a real central aperture and show the rounded cell profile.
 const profile=[new THREE.Vector2(.62,-1.5),new THREE.Vector2(.82,-1.23),new THREE.Vector2(1.8,-.94),new THREE.Vector2(2.48,-.5),new THREE.Vector2(2.6,0),new THREE.Vector2(2.48,.5),new THREE.Vector2(1.8,.94),new THREE.Vector2(.82,1.23),new THREE.Vector2(.62,1.5)];
 for(const center of g.rf.gapOffsets){
  const cell=mesh(new THREE.LatheGeometry(profile,40,Math.PI/2,Math.PI),C.copper,rf,{side:THREE.DoubleSide});cell.rotation.z=-Math.PI/2;cell.position.x=center;cell.userData.rfCell=true;
  for(const side of [-1,1])view.tube(profile.map(p=>V(center+p.y,side*p.x,0)),.055,C.edge,rf);
  const seam=mesh(new THREE.TorusGeometry(2.6,.065,6,34,Math.PI),C.edge,rf);seam.rotation.y=Math.PI/2;seam.rotation.z=Math.PI/2;seam.position.x=center;
 }
 for(const x of [-4.5,-1.5,1.5,4.5])ring(rf,x,.62,x===-4.5||x===4.5?1.08:.86,.16);
 for(const x of [-5.2,5.2]){
  const neck=mesh(new THREE.CylinderGeometry(.62,.62,1.4,24,1,true),C.steel,rf,{side:THREE.DoubleSide});neck.rotation.z=Math.PI/2;neck.position.x=x;ring(rf,x+Math.sign(x)*.62,.62,1.02,.18,C.steel);
 }
 for(const x of [-3,3]){
  view.box(x,-4.7,.65,1.5,4.2,2.8,C.steel,rf);view.box(x,-7.6,.25,3,.65,4.6,C.dark,rf);
 }
 for(const [x,z,height] of [[-3,-.8,4.3],[3,.65,3.8]]){
  view.cylinder(x,3.05,z,.36,2.1,C.steel,rf);view.cylinder(x,height,z,.72,.24,C.edge,rf);
  for(let i=0;i<6;i++){const angle=i/6*Math.PI*2;view.cylinder(x+Math.cos(angle)*.53,height+.16,z+Math.sin(angle)*.53,.075,.14,C.steel,rf);}
 }
 view.box(-3,4.9,-.8,1.5,1.2,1.3,0x8a9faf,rf);

 const rfArrows=g.rf.gapOffsets.map(offset=>{
  const position=g.rf.center.map((value,i)=>value+g.rf.axis[i]*offset);
  const electric=arrow(effects,[position[0],9.1,-81.15],[1,0,0],0xd2adff,1.1);
  const force=arrow(effects,[position[0],6.85,-81.15],[-1,0,0],C.beam,1.1);
  electric.userData.rfFieldArrow='electric';force.userData.rfFieldArrow='force';
  for(const [object,color] of [[electric,0xd2adff],[force,C.beam]]){
   const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,1,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:1,depthTest:false}));
   shaft.renderOrder=8;object.add(shaft);object.storageShaft=shaft;
  }
  const slab=new THREE.Mesh(new THREE.BoxGeometry(.18,2.1,1.55),new THREE.MeshBasicMaterial({color:C.field,transparent:true,opacity:.08,side:THREE.DoubleSide,depthWrite:false}));slab.position.fromArray(position);effects.add(slab);return {electric,force,slab};
 });

 const electron=new THREE.Mesh(new THREE.SphereGeometry(.36,18,12),new THREE.MeshBasicMaterial({color:0xc7fff1,depthTest:false}));electron.userData.storageElectron=true;electron.renderOrder=10;effects.add(electron);
 const circulation=new THREE.InstancedMesh(new THREE.SphereGeometry(.44,10,7),new THREE.MeshBasicMaterial({color:C.beam,depthTest:false}),32);circulation.name='storage-circulating-bunches';circulation.instanceMatrix.setUsage(THREE.DynamicDrawUsage);circulation.frustumCulled=false;circulation.renderOrder=9;effects.add(circulation);
 const trail=new THREE.InstancedMesh(new THREE.CylinderGeometry(.075,.075,1,7),new THREE.MeshBasicMaterial({color:0x41efbe,transparent:true,opacity:.98,depthTest:false}),99);
 trail.name='storage-electron-thin-trail';trail.instanceMatrix.setUsage(THREE.DynamicDrawUsage);trail.frustumCulled=false;trail.renderOrder=7;effects.add(trail);
 const trailDummy=new THREE.Object3D(),trailStart=V(),trailEnd=V(),trailDirection=V(),up=V(0,1,0);
 const packets=Array.from({length:8},(_,index)=>{
  const group=new THREE.Group();group.name=`storage-photon-packet-${index}`;group.scale.setScalar(1.4);effects.add(group);
  const packetMaterial=new THREE.MeshBasicMaterial({color:0xffcc61,transparent:true,opacity:1,depthTest:false});
  for(let i=0;i<3;i++){
   const wave=new THREE.Mesh(new THREE.TorusGeometry(.27+i*.105,.025,5,26,Math.PI*1.5),packetMaterial);wave.rotation.y=Math.PI/2;wave.position.x=(i-1)*.46;wave.renderOrder=9;group.add(wave);
  }
  const head=new THREE.Mesh(new THREE.OctahedronGeometry(.14),packetMaterial);head.position.x=.9;head.renderOrder=9;group.add(head);
  const ray=line([V(),V()],C.photon,effects,.28);return {group,packetMaterial,ray};
 });

 if(source)view.label('BOOSTER 来源',V(source.center[0],source.center[1]+8,source.center[2]),null,'01',0);
 view.label('HEBT · 6 GeV',V(transferTarget[0],transferTarget[1]+8,transferTarget[2]),null,undefined,0);
 view.label('隔场磁铁 · 高度偏移',V(-42,19,80),null,undefined,0);
 view.label('五节条带 · 竖直踢入',V(-25,22,80),null,undefined,0);
 view.label('预留空 RF 桶',V(-18,5,76),null,undefined,0);
 view.label('闭合轨道 · 磁铁单元',V(-72,16,38),null,'02',1);
 view.label('波荡器 · 周期磁隙',V(0,15,80),null,'03',2);
 view.label('光子沿发射方向前进 →',V(34,12,80),null,undefined,2);
 view.label('射频腔 · 同轴剖面',V(0,15,-80),null,'04',3);
 view.label('E 电场 / F 电子受力',V(-8,13,-81),null,undefined,3);
 for(const entry of parts)entry.group.traverse(object=>{if(object.isMesh){object.userData.part=entry.id;object.userData.lessonStep=entry.step;if(entry.group===rf)object.userData.noLessonGlow=true;}});
 view.extraParts??=[];view.extraParts.push(...parts);

 const views=[
  {target:V(-12,7,10),position:V(96,230,285)},
  {target:V(0,5,0),position:V(155,210,255)},
  {target:V(6,8,80),position:V(20,40,116)},
  {target:V(0,8,-80),position:V(14,21,-108)},
 ];
 view.defaultTarget=views[0].target.clone();view.defaultPosition=views[0].position.clone();
 const update=(seconds,frame)=>{
  let elapsed=seconds;
  if(frame){const step=Math.max(0,Math.min(3,Number.isFinite(frame.step)?frame.step:0));elapsed=step*12+(Number.isFinite(frame.progress)?Math.max(0,Math.min(1,frame.progress))*12:Math.max(0,Math.min(12,(frame.elapsed??step*12)-step*12)));}
  const state=storageSequenceFrame(elapsed,frame?.step,injectionGeometry),isInjection=state.step===0;
  electron.visible=!isInjection;electron.position.fromArray(state.electron.position);electron.scale.setScalar(state.step===1?2.15:state.step===3?.8:1);
  incomingPacket.visible=isInjection;incomingPacket.position.fromArray(state.electron.position);incomingPacket.quaternion.setFromUnitVectors(V(1,0,0),V(...state.electron.direction));
  emptyBucket.visible=isInjection;injectionGuide.visible=isInjection;
  if(isInjection){emptyBucket.position.fromArray(state.injection.targetBucket.position);emptyBucket.quaternion.setFromUnitVectors(V(1,0,0),V(...state.injection.targetBucket.direction));}
  kickerPulses.forEach((pulse,index)=>{const value=state.injection.kickers[index].pulse;pulse.visible=isInjection&&value>0;pulse.scale.setScalar(.8+value*.2);});
  for(let index=0;index<state.trail.length-1;index++){
   trailStart.fromArray(state.trail[index]);trailEnd.fromArray(state.trail[index+1]);trailDirection.copy(trailEnd).sub(trailStart);
   const segmentLength=trailDirection.length();trailDummy.position.copy(trailStart).add(trailEnd).multiplyScalar(.5);
   trailDummy.quaternion.setFromUnitVectors(up,segmentLength>1e-8?trailDirection.multiplyScalar(1/segmentLength):up);trailDummy.scale.set(1,segmentLength,1);trailDummy.updateMatrix();trail.setMatrixAt(index,trailDummy.matrix);
  }
  trail.instanceMatrix.needsUpdate=true;
  circulation.visible=state.step===1;
  if(circulation.visible){for(let i=0;i<32;i++){dummy.position.fromArray(storageOrbit(state.electron.s+i*g.length/32).position);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);dummy.updateMatrix();circulation.setMatrixAt(i,dummy.matrix);}circulation.instanceMatrix.needsUpdate=true;}
  wiggleGuide.visible=state.step===2;photonGuide.visible=state.step===2;magneticArrows.forEach(object=>object.visible=state.step===2);
  packets.forEach(packet=>{packet.group.visible=false;packet.ray.visible=false;});
  for(const photon of state.photons){
   const index=Number(photon.id.split('-').at(-1)),packet=packets[index];packet.group.visible=photon.visible;packet.ray.visible=photon.visible&&photon.age>.02;packet.group.position.fromArray(photon.position);packet.group.quaternion.setFromUnitVectors(V(1,0,0),V(...photon.direction));packet.packetMaterial.opacity=photon.intensity;
   const attribute=packet.ray.geometry.attributes.position;attribute.setXYZ(0,...photon.origin);attribute.setXYZ(1,...photon.position);attribute.needsUpdate=true;packet.ray.material.opacity=.23*photon.intensity;
  }
  rfArrows.forEach((pair,index)=>{
   const field=state.fields[index];
   for(const [object,value] of [[pair.electric,field.electricField],[pair.force,field.electronForce]]){
    const length=.3+Math.abs(value)*1.6,opacity=field.crossing?1:.7;
    object.visible=field.active&&Math.abs(value)>.035;object.setDirection(V(...g.rf.axis).multiplyScalar(value<0?-1:1));object.setLength(length,.36,.24);object.line.material.opacity=opacity;object.cone.material.opacity=opacity;
    object.storageShaft.scale.y=Math.max(.05,length-.36);object.storageShaft.position.y=object.storageShaft.scale.y/2;object.storageShaft.material.opacity=opacity;
   }
   pair.slab.visible=field.active;pair.slab.material.opacity=.025+Math.abs(field.electricField)*.12;
  });
  return state;
 };
 update(0,{step:0,progress:0});
 effects.traverse(object=>{if(object.material&&(object.material.isMeshBasicMaterial||object.material.isLineBasicMaterial))object.material.toneMapped=false;});
 return {update,views,parts,geometry:g};
}
