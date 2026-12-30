import * as THREE from 'three';
import {injectionFrame} from './beam-routes.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
function marker(view,color,r=2){
 const g=new THREE.Group();view.beams.add(g);
 const material=new THREE.MeshBasicMaterial({color,depthTest:false});
 const dot=view.mesh(new THREE.SphereGeometry(r,16,12),material,g);dot.renderOrder=9;
 const halo=view.mesh(new THREE.TorusGeometry(r*2.2,.18,8,40),material,g);halo.rotation.x=Math.PI/2;halo.renderOrder=9;
 return g;
}
export function buildInjection(view){
 const old=marker(view,0xf27a16,1.05),fresh=marker(view,0x126ffa,1),bucket=marker(view,0x8033db,1);bucket.children[0].visible=false;
 const cloud=new THREE.InstancedMesh(new THREE.SphereGeometry(.9,8,6),new THREE.MeshBasicMaterial({color:0x139dad,depthTest:false}),10);cloud.renderOrder=10;cloud.frustumCulled=false;view.beams.add(cloud);const dummy=new THREE.Object3D();
 const labelPoint=V();view.label('B01 · 目标桶位',labelPoint);
 return {update(time){const f=injectionFrame(time);old.position.copy(f.position);old.children[0].material.color.setHex(f.freshPosition?0xf27a16:0x00998f);bucket.visible=!f.stored;fresh.visible=!!f.freshPosition;if(f.freshPosition)fresh.position.copy(f.freshPosition);bucket.position.copy(f.bucketPosition);labelPoint.copy(f.bucketPosition).add(V(0,10,0));cloud.count=f.particleCount;
  for(let i=0;i<f.particleCount;i++){const a=i/f.particleCount*Math.PI*2;dummy.position.copy(f.position).add(V(Math.cos(a)*3,1,Math.sin(a)*3));dummy.updateMatrix();cloud.setMatrixAt(i,dummy.matrix);}cloud.instanceMatrix.needsUpdate=true;
  return f;}};
}
