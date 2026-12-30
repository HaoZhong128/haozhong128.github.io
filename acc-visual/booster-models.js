import * as THREE from 'three';
import {BOOSTER_AXIS_Y as Y,BOOSTER_RADIUS as R,boosterFrame,boosterInjectionPoint,boosterExtractionPoint,boosterRingPoint} from './booster-state.js';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),asVector=p=>V(p.x,p.y,p.z),TAU=Math.PI*2;
const palette={navy:0x233f4b,steel:0x587e8b,copper:0xc59a6b,mint:0x88ecd9,bright:0xd9fff2,pipe:0x7eadae,field:0xb8a5eb};

export function buildBoosterLesson(view){
 const hardware=new THREE.Group();hardware.name='booster-lesson-hardware';view.root.add(hardware);
 const effects=new THREE.Group();effects.name='booster-lesson-effects';effects.userData.noLessonGlow=true;view.beams.add(effects);
 const parts=[];
 const part=(id,name,description,step,target)=>{
  const group=new THREE.Group();group.name=id;group.userData.part=id;group.userData.lessonStep=step;hardware.add(group);
  parts.push({id,name,description,step,target,group});return group;
 };
 const addMesh=(geometry,material,parent)=>{const mesh=new THREE.Mesh(geometry,material);parent.add(mesh);return mesh;};
 const metal=(color,extra={})=>new THREE.MeshStandardMaterial({color,metalness:.5,roughness:.43,...extra});
 const box=(parent,x,y,z,w,h,d,color)=>{const mesh=addMesh(new THREE.BoxGeometry(w,h,d),metal(color),parent);mesh.position.set(x,y,z);return mesh;};
 const path=(fn,color,parent=effects,count=160)=>{
  const geometry=new THREE.BufferGeometry().setFromPoints(Array.from({length:count+1},(_,i)=>asVector(fn(i/count).position)));
  const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color,transparent:true,opacity:.4,depthWrite:false}));parent.add(line);return line;
 };
 const arrow=(parent,position,direction,color,length=3)=>{
  const result=new THREE.ArrowHelper(asVector(direction),asVector(position),length,color,.85,.45);
  for(const mesh of [result.line,result.cone]){mesh.material.transparent=true;mesh.material.opacity=.8;mesh.material.depthWrite=false;mesh.material.depthTest=false;mesh.material.toneMapped=false;mesh.renderOrder=7;}
  parent.add(result);return result;
 };
 // A genuinely open upper half shows the aperture. The chamber's centreline
 // and the rendered bunch share the same 3D centreline, including vertical injection.
 function vacuumHalf(fn,parent,segments=160,radius=.85){
  const vertices=[],indices=[],cross=12;
  for(let i=0;i<=segments;i++){
   const {position:p,tangent:d}=fn(i/segments),normal={x:d.z,z:-d.x};
   for(let j=0;j<=cross;j++){
    const a=Math.PI+j/cross*Math.PI;
    vertices.push(p.x+normal.x*Math.cos(a)*radius,p.y+Math.sin(a)*radius,p.z+normal.z*Math.cos(a)*radius);
   }
  }
  for(let i=0;i<segments;i++)for(let j=0;j<cross;j++){
   const a=i*(cross+1)+j,b=a+cross+1;indices.push(a,b,a+1,b,b+1,a+1);
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=addMesh(geometry,metal(palette.pipe,{side:THREE.DoubleSide}),parent);mesh.userData.beamAxisY=Y;
  return mesh;
 }
 const ringFn=u=>boosterRingPoint(u*TAU);
 const vacuum=part('booster-vacuum','真空束流管 · 开口剖视','束流在真空管的中心轴线上运动。上半管壁移除，便于观察同一束团；所有束流尺寸均作教学放大。',0,[0,Y,0]);
 vacuumHalf(ringFn,vacuum,240);vacuumHalf(boosterInjectionPoint,vacuum,100);vacuumHalf(boosterExtractionPoint,vacuum,100);
 view.annulus(0,0,R,7,palette.navy,hardware,.7);
 for(const radius of [R-3.5,R+3.5])view.torus(0,.95,0,radius,.11,0x526b74,hardware);
 const transferBed=(fn)=>{
  const pts=Array.from({length:65},(_,i)=>asVector(fn(i/64).position).setY(.45));
  const tube=view.tube(pts,2.1,palette.navy,hardware);tube.scale.y=.23;
 };
 transferBed(boosterInjectionPoint);transferBed(boosterExtractionPoint);
 const orbitPath=path(ringFn,palette.mint),inPath=path(boosterInjectionPoint,palette.mint),outPath=path(boosterExtractionPoint,palette.copper);
 for(let i=0;i<12;i++){
  const f=ringFn((i+.38)/12);f.position.y+=.12;arrow(effects,f.position,f.tangent,palette.mint,2.8);
 }
 for(const [fn,color] of [[boosterInjectionPoint,palette.mint],[boosterExtractionPoint,palette.copper]])for(const u of [.12,.42,.79]){
  const f=fn(u);f.position.y+=.12;arrow(effects,f.position,f.tangent,color,2.7);
 }

 const magnets=part('booster-dipoles','弯转磁铁阵列','射频腔提高能量时，弯转磁场同步增强，使束团保持相同的设计轨道。箭头长度表示相对磁场；绕行快慢是演示速度。',1,[0,Y,-R]);
 const stations=[.94,3*Math.PI/2];
 const angles=Array.from({length:32},(_,i)=>(i+.45)/32*TAU).filter(a=>Math.abs(a-Math.PI)>.39&&stations.every(center=>Math.abs(center-a)>.26)&&Math.abs(a-1.67)>.24&&Math.min(a,TAU-a)>.51);
 const dummy=new THREE.Object3D();
 function magnetBlocks(dimensions,offset,color){
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(...dimensions),metal(color),angles.length);
  angles.forEach((a,i)=>{
   dummy.position.set(Math.cos(a)*(R+offset[0])-Math.sin(a)*offset[2],offset[1],Math.sin(a)*(R+offset[0])+Math.cos(a)*offset[2]);
   dummy.rotation.set(0,-a,0);dummy.scale.set(1,1,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  });magnets.add(mesh);return mesh;
 }
 magnetBlocks([6.8,1.2,5.6],[0,2.3,0],palette.navy);
 magnetBlocks([1.5,6.2,4.6],[2.7,7.8,0],palette.steel);
 magnetBlocks([5.6,1.3,4.6],[.7,10.25,0],palette.steel);
 magnetBlocks([5.6,1.3,4.6],[.7,5.7,0],palette.steel);
 magnetBlocks([1.9,1.05,4.95],[2.65,9.2,0],palette.copper);
 magnetBlocks([1.9,1.05,4.95],[2.65,6.75,0],palette.copper);
 magnetBlocks([3.4,2.1,3.6],[0,4,0],0x405e6b);
 const fieldArrows=[];
 for(const a of [0.72,2.2,3.9,5.2]){
  const p=boosterRingPoint(a).position;p.x*=.88;p.z*=.88;p.y=Y+5.5;
  // Increasing angle is +z at +x. For q<0, downward B gives inward q(v×B).
  const field=arrow(effects,p,{x:0,y:-1,z:0},palette.field,2);fieldArrows.push(field);
 }
 view.boosterFieldArrows=fieldArrows;

 function orientedPart(id,name,description,step,fn,u){
  const f=fn(u),group=part(id,name,description,step,[f.position.x,f.position.y,f.position.z]);
  group.position.copy(asVector(f.position));group.quaternion.setFromUnitVectors(V(0,0,1),asVector(f.tangent));group.scale.setScalar(.5);return group;
 }
 function septum(id,step,fn,u){
  const group=orientedPart(id,step===0?'注入隔板磁铁 Septum':'引出隔板磁铁 Septum','薄隔板分隔有磁场的转移通道与邻近的环形轨道。隔板磁铁提供较大的偏转；两条束流轨迹在空间上分开。',step,fn,u);
  box(group,0,-5.2,0,6.8,1,11,palette.navy);box(group,2.65,-.4,0,1.9,6.8,9.5,palette.steel);
  box(group,.9,2.55,0,5.4,.9,9.5,palette.steel);box(group,.9,-2.65,0,5.4,.9,9.5,palette.steel);
  const wall=box(group,-1.55,0,0,.22,4.3,7,palette.copper);wall.name='thin-septum-wall';
  box(group,2.6,1.25,0,2.2,.85,9.9,palette.copper);box(group,2.6,-1.25,0,2.2,.85,9.9,palette.copper);
  return group;
 }
 septum('booster-injection-septum',0,boosterInjectionPoint,.55);
 septum('booster-extraction-septum',2,boosterExtractionPoint,.52);
 function kicker(id,step,fn,u){
  const group=orientedPart(id,step===0?'注入踢轨器 Kicker':'引出踢轨器 Kicker','踢轨器只在束团经过时产生快速磁场脉冲。注入时并轨，引出时离轨并交给下游隔板磁铁。薄荷色箭头表示电子的偏转方向，并非磁场方向。',step,fn,u);
  box(group,0,-5.2,0,6.8,1,7.2,palette.navy);
  for(const side of [-1,1]){
   box(group,side*2.35,0,0,1.2,4.6,6.2,palette.steel);
   for(const z of [-2.4,-1.2,0,1.2,2.4])box(group,side*3,.1,z,.4,4.85,.38,palette.copper);
  }
  box(group,0,-2.55,0,5.9,.8,6.2,palette.steel);
  const material=metal(palette.mint,{emissive:palette.mint,emissiveIntensity:0,transparent:true,opacity:.08,depthWrite:false});
  const plate=addMesh(new THREE.BoxGeometry(3.2,.08,5.7),material,group);plate.position.y=-1.8;plate.userData.noLessonGlow=true;
  const before=fn(step===0?6.6/8:0).tangent,after=fn(step===0?1:1.2/6).tangent;
  const deflection=V(after.x-before.x,after.y-before.y,after.z-before.z).normalize();
  const field=arrow(effects,{x:group.position.x,y:group.position.y+2,z:group.position.z},deflection,palette.mint,1.5);
  return {group,plate,field};
 }
 const injectionKicker=kicker('booster-injection-kicker',0,boosterInjectionPoint,.925);
 const extractionKicker=kicker('booster-extraction-kicker',2,boosterExtractionPoint,.07);

 const rf=part('booster-rf','6 台五单元射频腔','每次通过时，束团在合适相位从射频电场获得能量，由 0.5 GeV 提高到 6 GeV。紫色电场 E 箭头与电子前进方向相反，电子受力向前。电子已接近光速，演示速度不代表实际速度增幅。',1,[0,Y,-R]);
 // The six installed five-cell structures are grouped for visibility here.
 // Cell pitch, station azimuths and the local orbit bump are schematic.
 const cavities=[];
 const cellShape=new THREE.LatheGeometry([[.51,-.54],[1.03,-.43],[1.39,-.18],[1.39,.18],[1.03,.43],[.51,.54]].map(p=>new THREE.Vector2(...p)),18,Math.PI/2,Math.PI);
 for(const center of stations)for(const k of [-1,0,1]){
  const a=center+k*.13,body=new THREE.Group();
  body.name='petra-'+(cavities.length+1);
  body.position.set(R*Math.cos(a),Y,R*Math.sin(a));body.rotation.y=-a;
  const copper=metal(palette.copper,{side:THREE.DoubleSide,emissive:0xff8d19,emissiveIntensity:0});
  for(let i=-2;i<=2;i++){
   const cell=addMesh(cellShape,copper,body);cell.name='petra-cell';cell.rotation.x=Math.PI/2;cell.position.z=i*1.08;
  }
  box(body,0,-2.18,0,3.8,.6,5.7,palette.navy);box(body,0,-4.3,0,1.4,3.8,2.5,palette.steel);
  for(const z of [-2.76,2.76]){const flange=addMesh(new THREE.TorusGeometry(.77,.12,6,16),metal(0xe0bd88),body);flange.position.z=z;}
  rf.add(body);cavities.push({body,copper,a});
 }
 const bump=part('booster-bump','四磁铁局部凸轨','引出前先抬高局部轨道，使束团靠近隔场磁铁。快踢只在引出时刻作用。',2,[R,Y,0]);
 const bumpers=[-.44,-.23,.25,.44].map((a,i)=>{
  const m=new THREE.Group();m.position.set(R*Math.cos(a),Y,R*Math.sin(a));m.rotation.y=-a;m.name='booster-bump-'+(i+1);
  box(m,0,-1.85,0,3.9,.7,3.4,palette.steel);
  box(m,-1.85,0,0,.46,4.1,3.4,palette.steel);
  const coil=box(m,-.4,1.85,0,2.95,.48,3.35,palette.copper);
  coil.material.emissive.setHex(0xffab28);bump.add(m);return coil;
 });
 const rfArrow=arrow(effects,{x:2,y:Y+1.2,z:-R},{x:-1,y:0,z:0},palette.field,4);

 // There is exactly one physical bunch marker, never a repeated particle path.
 const bunch=addMesh(new THREE.SphereGeometry(.58,14,10),new THREE.MeshBasicMaterial({color:palette.bright,depthTest:false}),effects);
 bunch.name='booster-single-bunch';bunch.userData.boosterBunch=true;bunch.userData.noLessonGlow=true;bunch.renderOrder=9;
 const trailGeometry=new THREE.BufferGeometry();trailGeometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(18),3));
 const trail=new THREE.Line(trailGeometry,new THREE.LineBasicMaterial({color:palette.mint,transparent:true,opacity:.65,depthTest:false}));trail.name='booster-short-trail';trail.renderOrder=8;effects.add(trail);
 const labels=[
  ['注入隔板 → 垂直并轨',V(-50,14,7),'01',0],
  ['RF 升能 · B 同步增强',V(0,20,-R),'02',1],
  ['垂直引出 → 隔板偏转',V(49,14,7),'03',2]
 ];
 for(const [text,point,index,step] of labels)view.label(text,point,null,index,step);
 for(const entry of parts)entry.group.traverse(object=>{if(object.isMesh){object.userData.part=entry.id;object.userData.lessonStep=entry.step;}});
 view.extraParts??=[];view.extraParts.push(...parts);
 const views=[
  {target:V(-50,8,7),position:V(-71,29,37)},
  {target:V(-4,5,3),position:V(89,113,143)},
  {target:V(49,8,7),position:V(73,29,37)}
 ];
 view.defaultTarget=views[1].target.clone();view.defaultPosition=views[1].position.clone();
 function update(seconds,frame){
  const time=Number.isFinite(frame?.elapsed)?frame.elapsed:Number.isFinite(frame?.step)&&Number.isFinite(frame?.progress)?frame.step*12+frame.progress*12:seconds;
  const state=boosterFrame(time);bunch.visible=state.visible;trail.visible=state.visible;bunch.position.copy(asVector(state.position));
  const positions=trail.geometry.attributes.position;
  for(let i=0;i<6;i++){
   const length=i/5*1.8;positions.setXYZ(i,state.position.x-state.tangent.x*length,state.position.y,state.position.z-state.tangent.z*length);
  }positions.needsUpdate=true;trail.geometry.computeBoundingSphere();
  inPath.material.opacity=state.step===0?.8:.22;orbitPath.material.opacity=state.onRing?.72:.32;outPath.material.opacity=state.step===2?.8:.22;
  for(const [key,magnet] of [['injection',injectionKicker],['extraction',extractionKicker]]){
   const intensity=state.kickerPulses[key];magnet.plate.material.opacity=.06+intensity*.76;magnet.plate.material.emissiveIntensity=intensity*1.8;
   magnet.field.visible=intensity>.01;magnet.field.setLength(1.5+intensity*3,.8,.5);
  }
  for(const field of fieldArrows){field.visible=state.step===1;field.setLength(1.6+state.fieldRamp*4.8,1,.55);}
  const bumpLevel=Math.max(0,Math.min(1,(time-26.8)/1.1,(30-time)/1.1));
  for(const m of bumpers)m.material.emissiveIntensity=bumpLevel;
  for(const {copper,a} of cavities){
   const delta=state.unwrappedAngle-a;
   const d=Math.atan2(Math.sin(delta),Math.cos(delta));
   copper.emissiveIntensity=state.onRing?1.6*Math.exp(-d*d/.009):0;
  }
  bunch.material.color.setHex(time>=28?0x00b9a4:0x137bea);
  trail.material.color.copy(bunch.material.color);
  bunch.scale.setScalar(state.step===1?1.47:1);
  rfArrow.visible=state.step===1;rfArrow.setLength(2.8+state.fieldRamp*2,.9,.5);
  return state;
 }
 update(0);
 effects.traverse(object=>{if(object.material&&(object.material.isMeshBasicMaterial||object.material.isLineBasicMaterial))object.material.toneMapped=false;});
 return {update,views,parts,bunch,trail,hardware,effects,cavities,bumpers,injectionKicker,extractionKicker,rfArrow};
}
