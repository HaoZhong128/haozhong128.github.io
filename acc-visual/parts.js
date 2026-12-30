import * as THREE from 'three';
export function registerParts(view){
 const parts=[...(view.injector?.parts??[]),...(view.extraParts??[])];
 function add(id,name,description,objects,step){
  objects=objects.filter(Boolean);if(!objects.length)return;
  const group=objects.length===1?objects[0]:new THREE.Group();
  if(objects.length>1){view.root.add(group);objects.forEach(o=>group.attach(o));}
  group.userData.part=id;const box=new THREE.Box3().setFromObject(group),center=box.getCenter(new THREE.Vector3());
  parts.push({id,name,description,group,step,target:center.toArray()});
 }
 const meshes=()=>view.root.children.filter(o=>o.isMesh&&!o.userData.part);
 if(view.route==='linac')add('accelerating-cells','行波加速结构','铜制腔体建立沿轴传播的射频电场。电子选择加速相位穿过腔室，逐级获得能量。可拖动剖切位置查看内部。',[view.accelerationGroup],2);
 if(!view.boosterLesson&&!view.storageLesson&&(view.route==='booster'||view.route==='storage'&&!['injection','heps'].includes(view.storageDetail))){
  const ring=view.root.children.find(o=>o.userData.device===view.route);
  if(ring){add('magnet-array','环形磁铁阵列','二极磁场控制弯转，聚焦磁铁约束横向束流。重复单元使电子沿闭合轨道循环。',ring.children.filter(o=>o.isInstancedMesh),view.route==='booster'?1:0);add('vacuum-ring','真空束流管','电子在高真空管道内运动，减少与残余气体的碰撞。束流光点与尺寸均为教学放大。',ring.children.filter(o=>o.geometry?.type==='TorusGeometry'&&o.position.y>4),0);}
  const rf=meshes().filter(o=>o.userData.lessonStep===(view.route==='booster'?1:2));add('ring-rf','射频腔',view.route==='booster'?'每次经过射频腔获得能量，弯转磁场同步增加，轨道半径保持稳定。':'电子辐射光子后损失能量，射频腔按相位给束团补能，维持平均能量。',rf,view.route==='booster'?1:2);
  const undulator=view.root.children.find(o=>o.isGroup&&o.userData.lessonStep===1);if(view.route==='storage')add('undulator','波荡器','周期性交替磁场让电子轻微左右摆动，产生的辐射相干叠加。电子仍留在储存环。',[undulator],1);
 }
 if(view.route==='beamlines'&&!view.beamlineLesson){
  add('beam-vacuum','光束线真空管','隔离空气吸收与散射，连接光学元件。',meshes().filter(o=>o.geometry?.type==='CylinderGeometry'&&o.geometry.parameters.height>100),0);
  for(const [id,name,lo,hi,step,text] of [['slit','前端狭缝',-70,-40,0,'限制光束横向尺寸与接收角度。'],['monochromator','双晶单色器',-40,0,1,'利用布拉格衍射选取窄能带。调节光子能量时晶体角度联动；模型为展开光路。'],['mirror','聚焦镜',0,40,1,'改变光束传播方向，将可用光汇聚到样品位置。'],['sample-stage','实验接口',40,80,2,'光束线将调理后的 X 射线送入实验站。']])add(id,name,text,meshes().filter(o=>o.position.x>lo&&o.position.x<hi&&o.position.y>1),step);
 }
 if(view.route==='endstations'){
  add('sample','样品','X 射线穿过样品，各处吸收不同。样品旋转后获得多个方向的投影。',[view.sample],0);
  add('rotation-stage','旋转台','逐角度转动样品，让多个方向的投影对应到同一内部结构。',meshes().filter(o=>o.geometry?.type==='CylinderGeometry'&&o.position.x===-9),0);
  add('detector','二维探测器','把透过样品的 X 射线强度转为像素信号，再用于投影与重建。',meshes().filter(o=>o.position.x>25),1);
 }
 // A part owns only its own geometry, and its assembly transform is retained exactly.
 for(const p of parts){p.group.userData.part=p.id;p.origin=p.group.position.clone();}
 for(const label of view.labels){let nearest=null,distance=Infinity;for(const p of parts){if(label.lessonStep!==p.step)continue;const d=label.point.distanceTo(new THREE.Vector3(...p.target));if(d<distance){nearest=p;distance=d;}}if(nearest&&distance<32){label.partId=nearest.id;label.assemblyPoint=label.point.clone();}}
 view.parts=parts;return parts;
}
export function explodeParts(parts,enabled){
 parts.forEach((p,i)=>{p.group.position.copy(p.origin);if(enabled)p.group.position.add(new THREE.Vector3(0,6+(i%3)*5,(i%2?1:-1)*(8+Math.floor(i/2)*3)));});
}
export function fitBox(camera,box,direction,aspect=camera.aspect,padding=1.28){
 const target=box.getCenter(new THREE.Vector3()),back=direction.clone().normalize(),right=new THREE.Vector3(0,1,0).cross(back).normalize(),up=back.clone().cross(right);
 const tanV=Math.tan(camera.fov*Math.PI/360),tanH=tanV*Math.max(.2,aspect);let distance=12;
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
  const p=new THREE.Vector3(x,y,z).sub(target),depth=p.dot(back);
  distance=Math.max(distance,Math.abs(p.dot(right))*padding/tanH+depth,Math.abs(p.dot(up))*padding/tanV+depth);
 }
 return {target,position:target.clone().addScaledVector(back,distance)};
}
