import * as THREE from 'three';
import {latticeAxis,latticeRay} from './mechanism-state.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function buildCutaway(view){
 const group=new THREE.Group();group.userData.lessonStep=2;group.userData.noLessonGlow=true;view.root.add(group);view.cutawayGroup=group;
 // Eight main sections with five quadrupole triplets between sections.
 for(let i=0;i<8;i++){
  const center=-24+(i+.5)*11.5;
  for(const [r,color] of [[3.38,0xad7748],[3.05,0xd5b784]]){
   const shell=view.mesh(new THREE.CylinderGeometry(r,r,9.05,28,1,true,Math.PI/2,Math.PI),view.material(color,.6,.35,{side:THREE.DoubleSide}),group);
   shell.rotation.z=Math.PI/2;shell.position.set(center,8.3,0);
   if(r===3.38)shell.name='main-linac-section-'+(i+1);
  }
  for(const d of [-4,-2,0,2,4]){
   const points=Array.from({length:19},(_,j)=>{const a=j/18*Math.PI;return V(center+d,8.3+2.53*Math.cos(a),-2.53*Math.sin(a))});
   view.tube(points,.41,0xe4b87b,group);
  }
  view.box(center,2.5,0,2,5,5.5,0x597681,group);
 }
 for(const i of [0,2,4,6,8]){
  const q=new THREE.Group();q.name='linac-triplet-'+i;group.add(q);q.position.set(-24+i*11.5,8.3,0);
  for(let j=-1;j<=1;j++)for(let k=0;k<4;k++){
   const a=k*Math.PI/2+Math.PI/4,block=view.box(j*.7,1.72*Math.cos(a),1.72*Math.sin(a),.57,1.15,1.2,(k+j)%2?0x387ea1:0x77b4b7,q);
   block.rotation.x=a;
  }
 }
 group.visible=false;
}
export function buildFieldArrows(view){
 view.boosterFieldArrows=[];
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const arrow=new THREE.ArrowHelper(V(0,-1,0),V(Math.cos(a)*48,20,Math.sin(a)*48),3,0x95b5ee,1.5,.8);view.root.add(arrow);view.boosterFieldArrows.push(arrow);}
}
export function buildLattice(view){
 const group=new THREE.Group();view.root.add(group);group.userData.lessonStep=0;
 view.box(0,0,20,146,1,70,0x233e4b,group).userData.noLessonGlow=true;
 for(const [x,kind] of [[-40,'dipole'],[-15,'quadrupole'],[15,'quadrupole'],[40,'dipole']]){
  const z=latticeAxis(x),g=new THREE.Group();g.position.set(x,9,z);g.userData.magnetKind=kind==='dipole'?'D':x<0?'QF':'QD';group.add(g);
  if(kind==='dipole'){
   view.box(0,5,0,16,5,14,0x6d96a6,g);view.box(0,-5,0,16,5,14,0x456f83,g);view.box(0,0,-7,16,10,3,0x456f83,g);
  }else{
   for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;const pole=view.box(0,Math.sin(a)*5,Math.cos(a)*5,9,4,4,(i+(x>0?1:0))%2?0x91bcb2:0xc5ab7f,g);pole.rotation.x=-a+Math.PI/4;}
  }
  view.label(kind==='dipole'?'D · 二极磁铁':x<0?'QF · 水平聚焦':'QD · 垂直聚焦',V(x,23,z),null,undefined,0);
 }
 const axis=t=>{const x=-65+t*130;return V(x,9,latticeAxis(x))};
 view.tube(Array.from({length:90},(_,i)=>axis(i/89)),.5,0xb7cecf,group);view.path(axis,0x8be4db,16,.7,.08);
 for(const plane of ['horizontal','vertical'])for(const sign of [-1,1]){
  view.path(t=>{const x=-65+t*130,q=latticeRay(x,plane)*sign;return V(x,9+(plane==='vertical'?q:0),latticeAxis(x)+(plane==='horizontal'?q:0))},plane==='horizontal'?0x7ce3d6:0x9eb7f2,10,.45,.08);
 }
 view.defaultTarget=V(0,8,20);view.defaultPosition=V(88,110,180);
}
