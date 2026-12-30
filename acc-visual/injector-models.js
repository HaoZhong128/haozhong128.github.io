import * as THREE from 'three';
import {INJECTOR_AXIS_Y as Y,GUN_PARTICLE_COUNT,BUNCH_PARTICLE_COUNT,gunFrame,bunchingFrame,injectorReadout} from './injector-state.js';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const colors={shell:0x587e8c,copper:0xc5a474,inner:0xd6b986,cyan:0x82f2e1,head:0xd1fff6,tail:0x24b9c3,field:0xb0a3ef};

export function buildInjector(view){
 const hardware=new THREE.Group();hardware.name='injector-hardware';view.root.add(hardware);
 const effects=new THREE.Group();effects.name='injector-effects';effects.userData.noLessonGlow=true;view.beams.add(effects);
 const parts=[];
 const part=(id,name,description,step,target)=>{
  const group=new THREE.Group();group.name=id;group.userData.part=id;group.userData.lessonStep=step;hardware.add(group);
  parts.push({id,name,description,group,step,target});return group;
 };
 const ring=(parent,x,inner,outer,color,thickness=.5)=>{
  const shape=new THREE.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);
  const hole=new THREE.Path();hole.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(hole);
  const mesh=view.mesh(new THREE.ExtrudeGeometry(shape,{depth:thickness,steps:1,bevelEnabled:false,curveSegments:40}),view.material(color,.58,.38),parent);
  mesh.rotation.y=Math.PI/2;mesh.position.set(x-thickness/2,Y,0);return mesh;
 };
 const shell=(parent,x,length,radius,color=colors.shell)=>{
  // Remove the front half (+z). The beam axis and aperture are genuinely open.
  const mesh=view.mesh(new THREE.CylinderGeometry(radius,radius,length,40,1,true,Math.PI/2,Math.PI),view.material(color,.55,.4,{side:THREE.DoubleSide}),parent);
  mesh.rotation.z=Math.PI/2;mesh.position.set(x,Y,0);return mesh;
 };
 const trim=(parent,x,radius,color=colors.inner)=>{
  const mesh=view.mesh(new THREE.TorusGeometry(radius,.095,7,48),view.material(color,.6,.35),parent);
  mesh.rotation.y=Math.PI/2;mesh.position.set(x,Y,0);return mesh;
 };
 const support=(parent,x,width=3)=>view.box(x,2.5,-.4,width,4.7,6.4,0x365563,parent);
 const arrow=(parent,origin,direction,color,length=2)=>{
  const a=new THREE.ArrowHelper(V(...direction),V(...origin),length,color,.65,.34);
  a.line.material.transparent=true;a.cone.material.transparent=true;parent.add(a);return a;
 };
 const pipeSegment=(a,b)=>shell(hardware,(a+b)/2,b-a,1.2,0x789ba5);
 view.box(-64,.1,0,80,1.1,11,0x233d49,hardware).userData.noLessonGlow=true;
 shell(hardware,-92,23.6,4.5);trim(hardware,-103.8,4.5);trim(hardware,-80.2,4.5);

 const cathodeGroup=part('gun-cathode','热阴极','加热使阴极能够发射电子；青点先停留在表面，再由栅极控制释放。',0,[-100.6,Y,0]);
 support(cathodeGroup,-102,3.2);
 view.cylinder(-102,Y,0,2.65,2.2,0x9dafa9,cathodeGroup,'x');
 const heaterPoints=Array.from({length:100},(_,i)=>{const a=i/99*Math.PI*2*3.7;return V(-101.1+.12*Math.cos(a),Y+Math.sin(a)*(1.1+i/150),Math.cos(a)*(1.1+i/150));});
 const heater=view.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(heaterPoints),100,.12,7,false),new THREE.MeshStandardMaterial({color:0xf1a057,emissive:0xff5d15,emissiveIntensity:1.1,roughness:.5}),cathodeGroup);
 heater.userData.noLessonGlow=true;
 const cathode=view.mesh(new THREE.CylinderGeometry(1.8,1.8,.32,40),new THREE.MeshStandardMaterial({color:0xf1a867,emissive:0xff651c,emissiveIntensity:.4,roughness:.65}),cathodeGroup);
 cathode.rotation.z=Math.PI/2;cathode.position.set(-100.8,Y,0);cathode.userData.noLessonGlow=true;

 const gridGroup=part('gun-grid','控制栅极','栅极控制电子脉冲的释放时刻；金色网格保留开口，电子从网格间穿过。',0,[-97.3,Y,0]);
 ring(gridGroup,-97.3,2.35,2.9,0x8da9a8,.28);
 const gridMaterial=new THREE.MeshStandardMaterial({color:0xc9c3a0,metalness:.45,roughness:.5,transparent:true,opacity:.48,emissive:0x93bdb0,emissiveIntensity:.1});
 for(let i=-3;i<=3;i++){
  const offset=i*.58,half=Math.sqrt(2.35**2-offset**2);
  for(const vertical of [false,true]){
   const mesh=view.mesh(new THREE.CylinderGeometry(.022,.022,half*2,6),gridMaterial,gridGroup);
   mesh.position.set(-97.3,Y+(vertical?0:offset),vertical?offset:0);if(!vertical)mesh.rotation.x=Math.PI/2;mesh.userData.noLessonGlow=true;
  }
 }
 const anodeGroup=part('gun-anode','阳极与引出孔','电子在阴极与阳极间的电势差作用下获得动能，经中心孔进入聚束段。',0,[-88,Y,0]);
 support(anodeGroup,-88,3.5);ring(anodeGroup,-88,1.45,3.8,colors.copper,.9);
 shell(anodeGroup,-84,7.5,1.5,0x9fbcc0);trim(anodeGroup,-80.3,1.5);
 const gunEffects=new THREE.Group();effects.add(gunEffects);
 arrow(gunEffects,[-90,Y+2.85,1.5],[-1,0,0],colors.field,5.8);
 arrow(gunEffects,[-97,Y-2.1,1.6],[1,0,0],colors.cyan,5.8);
 view.label('热阴极 · 栅极',V(-100,18,0),null,undefined,0);
 view.label('阳极孔 → 引出',V(-86,18,0),null,undefined,0);

 const cavity=(id,name,description,x,radius,length)=>{
  const group=part(id,name,description,1,[x,Y,0]);support(group,x);
  shell(group,x,length,radius,colors.copper);trim(group,x-length/2,radius);trim(group,x+length/2,radius);
  // Annular noses bound the RF gap without filling the beam aperture.
  ring(group,x-.8,1.08,radius-.35,colors.inner,.35);ring(group,x+.8,1.08,radius-.35,colors.inner,.35);
  view.label(name,V(x,18,0),null,undefined,1);return group;
 };
 cavity('bunch-shb1','SHB1','第一亚谐波聚束器：束头通过时受到减速作用，束尾通过时受到加速作用；速度差在后续漂移中转为束长压缩。',-67,4.4,6);
 cavity('bunch-shb2','SHB2','第二亚谐波聚束器继续调整纵向速度与到达相位，使电子在后续漂移中进一步聚集。',-54,4.2,5.8);
 cavity('bunch-prebuncher','预聚束器 PB','在前两段调速与漂移之后，预聚束器帮助将短束团匹配到后续行波段的射频相位。',-41,3.5,4.8);
 const tw=part('bunch-tw','行波聚束段 TW','行波聚束段接收已经缩短的束团并逐步加速，使其进入后续直线加速结构；这里展示原理与顺序。',1,[-29.5,Y,0]);
 shell(tw,-32.7,4.6,3.5,colors.copper);support(tw,-32.7,3);
 const firstAS=part('linac-as1','首根加速管','行波聚束后，首根 S 波段加速管将电子送入主直线段。',1,[-27,Y,0]);
 shell(firstAS,-27,6,3.2,colors.copper);support(firstAS,-27,3);trim(firstAS,-30,3.2);
 for(let x=-34.5;x<=-24.4;x+=2){
  const profile=Array.from({length:25},(_,i)=>{const a=i/24*Math.PI;return V(x,Y+Math.cos(a)*2.7,-Math.sin(a)*2.7);});
  view.tube(profile,.35,colors.inner,x<-30?tw:firstAS);
 }
 trim(tw,-35,3.5);trim(firstAS,-24,3.2);view.label('行波聚束 TW',V(-32,18,0),null,undefined,1);
 for(const [a,b] of [[-80,-70],[-64,-56.9],[-51.1,-43.4],[-38.6,-35]])pipeSegment(a,b);

 const bunchEffects=new THREE.Group();effects.add(bunchEffects);
 const rfArrows=[-67,-54].map(x=>({
  electric:arrow(bunchEffects,[x,Y+2.5,1.65],[1,0,0],colors.field),
  force:arrow(bunchEffects,[x,Y-2.1,1.65],[-1,0,0],colors.cyan)
 }));
 const tailVelocity=arrow(bunchEffects,[-80,Y-3.3,1.8],[1,0,0],colors.tail);
 const headVelocity=arrow(bunchEffects,[-72,Y+1.2,1.8],[1,0,0],colors.head);
 const ruler=(color,dashed=false)=>{
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(18),3));
  const material=dashed?new THREE.LineDashedMaterial({color,dashSize:.45,gapSize:.28,transparent:true,opacity:.42}):new THREE.LineBasicMaterial({color,transparent:true,opacity:.95});
  const line=new THREE.LineSegments(geometry,material);line.frustumCulled=false;bunchEffects.add(line);return line;
 };
 const initialRuler=ruler(0x9bb7bb,true),currentRuler=ruler(colors.cyan);
 const setRuler=(line,left,right,y)=>{
  line.geometry.attributes.position.array.set([left,y,2,right,y,2,left,y-.35,2,left,y+.35,2,right,y-.35,2,right,y+.35,2]);
  line.geometry.attributes.position.needsUpdate=true;if(line.material.isLineDashedMaterial)line.computeLineDistances();
 };
 const makeParticles=(kind,count)=>{
  // Each instanced mesh owns a geometry reachable from root's disposal walk.
  const mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false}),count);mesh.renderOrder=9;
  mesh.name=`injector-${kind}-electrons`;mesh.userData.injectorParticles=kind;mesh.userData.noLessonGlow=true;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;effects.add(mesh);return mesh;
 };
 const gunParticles=makeParticles('gun',GUN_PARTICLE_COUNT),bunchParticles=makeParticles('bunch',BUNCH_PARTICLE_COUNT);
 const dummy=new THREE.Object3D(),color=new THREE.Color();
 const draw=(mesh,particles,gun=false)=>{
  for(let i=0;i<particles.length;i++){
   const p=particles[i];dummy.position.set(p.x,p.y,p.z);dummy.scale.setScalar(p.visible?(gun?(p.stage==='bound'?.17:.32):.4):0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   color.setHex(gun?(p.stage==='bound'?0x50b7b2:colors.cyan):p.group==='head'?colors.head:p.group==='tail'?colors.tail:colors.cyan);mesh.setColorAt(i,color);
  }
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 };
 // Direct mesh metadata also works for selection systems that do not walk parents.
 for(const entry of parts)entry.group.traverse(object=>{if(object.isMesh){object.userData.part=entry.id;object.userData.lessonStep=entry.step;}});
 const update=(time,frame)=>{
  const step=frame?.step??0;
  const seconds=frame?Math.max(0,Math.min(12,Number.isFinite(frame.progress)?frame.progress*12:(frame.elapsed??0)-step*12)):time;
  const gun=gunFrame(step===0?seconds:12),bunch=bunchingFrame(step===1?seconds:0);
  cathode.material.emissiveIntensity=.2+gun.heat*1.15;heater.material.emissiveIntensity=.45+gun.heat*1.4;
  gridMaterial.emissiveIntensity=gun.gridOpen?.55:.06;
  gunEffects.visible=step===0;bunchEffects.visible=step===1;gunParticles.visible=step===0;bunchParticles.visible=step===1;
  draw(gunParticles,gun.particles,true);draw(bunchParticles,bunch.particles);
  for(let i=0;i<rfArrows.length;i++){
   const field=bunch.fields[i],pair=rfArrows[i];
   for(const [arrow,value] of [[pair.electric,field.electricField],[pair.force,field.electronForce]]){
    arrow.visible=field.active&&Math.abs(value)>.025;arrow.setDirection(V(value<0?-1:1,0,0));arrow.setLength(.4+Math.abs(value)*2.3,.65,.34);
   }
  }
  const tail=bunch.particles[0],head=bunch.particles.at(-1),center=(tail.x+head.x)/2;
  tailVelocity.position.x=tail.x;headVelocity.position.x=head.x;
  tailVelocity.setLength(1.2+(tail.velocity-3.8)*1.5,.65,.34);headVelocity.setLength(1.2+(head.velocity-3.8)*1.5,.65,.34);
  setRuler(initialRuler,center-4,center+4,Y+4.6);setRuler(currentRuler,tail.x,head.x,Y+3.45);
  return injectorReadout(frame??{step:0,progress:(gun.time/12)});
 };
 update(0,{step:0,progress:0});
 return {update,parts,views:{0:[[-92,Y,0],[14,18,37]],1:[[-52,Y,0],[20,32,67]]}};
}
