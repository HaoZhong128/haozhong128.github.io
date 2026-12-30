import * as THREE from './vendor/three.module.js';
import {principlePresentation} from './principle-framing.js';

// Presentation-only palettes. Clone shared materials so a visit to the overview
// cannot recolor the teaching scenes or change their material cache.
const bases=new Set([0x203745,0x243c49,0x273d48,0x284451,0x1c3544,0x203b49,0x233e4b,0x233d49,0x233f4b,0x263e4b,0x233e4e]);
export function overviewSurfaces(root){
 const copies=new Map();
 root.traverse(object=>{
  if(!object.isMesh)return;
  const restyle=source=>{
   if(!source.isMeshStandardMaterial)return source;
   if(copies.has(source))return copies.get(source);
   const material=source.clone(),hex=source.userData.lightPaletteSource??source.color.getHex();
   material.userData.overviewPresentation=true;
   const r=hex>>16,g=hex>>8&255,b=hex&255;
   if(bases.has(hex)){material.color.setHex(0xa6b3c0);material.metalness=.32;material.roughness=.57;}
   else if(r>g&&g>b*1.1){material.color.setHex(r>190?0xc38d5d:0xa56a44);material.metalness=.64;material.roughness=.34;}
   else if(g>r&&b>r){material.color.setHex(g>155?0xaabcc9:0x718b9f);material.metalness=.52;material.roughness=.39;}
   copies.set(source,material);return material;
  };
  object.material=Array.isArray(object.material)?object.material.map(restyle):restyle(object.material);
  // Transparent building envelopes must not cast opaque silhouettes.
  const materials=Array.isArray(object.material)?object.material:[object.material];
  object.castShadow=materials.every(m=>!m.transparent||m.opacity>.85);
  object.receiveShadow=object.castShadow;
 });
}

export function rfSurfaces(equipment){
 equipment.traverse(object=>{
  if(!object.isMesh)return;
  const materials=Array.isArray(object.material)?object.material:[object.material];
  for(const material of materials){
   if(!material.isMeshStandardMaterial)continue;
   const hex=material.color.getHex();
   if(hex===0xb37c60){material.color.setHex(0xb7784e);material.metalness=.64;material.roughness=.3;if(material.transparent)material.opacity=.3;}
   else if(hex===0x8da8bf){material.color.setHex(0x9caebc);material.metalness=.62;material.roughness=.34;}
  }
  object.castShadow=materials.every(m=>!m.transparent||m.opacity>.85);
  object.receiveShadow=object.castShadow;
 });
}

export function contactFloor(width,depth,y){
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),new THREE.ShadowMaterial({color:0x3c4d61,opacity:.18,depthWrite:false}));
 floor.name='presentation-contact-shadow';floor.rotation.x=-Math.PI/2;floor.position.y=y;floor.receiveShadow=true;
 return floor;
}

// A circular facility leaves large empty corners in a single world-space box.
// Fit transformed component vertices instead; this includes all apparatus
// geometry and instance bounds and excludes the decorative shadow-catching plane.
export function overviewPresentationFrame(camera,equipment,direction,padding=1.08){
 equipment.updateWorldMatrix(true,true);
 const target=new THREE.Box3().setFromObject(equipment).getCenter(new THREE.Vector3()),back=direction.clone().normalize(),right=new THREE.Vector3(0,1,0).cross(back).normalize(),up=back.clone().cross(right);
 const tanV=Math.tan(camera.fov*Math.PI/360),tanH=tanV*Math.max(.2,camera.aspect),point=new THREE.Vector3(),instance=new THREE.Matrix4(),world=new THREE.Matrix4(),vertices=[];let distance=12;
 const includePoint=()=>{
  vertices.push(point.x,point.y,point.z);
  point.sub(target);const depth=point.dot(back);
  distance=Math.max(distance,Math.abs(point.dot(right))*padding/tanH+depth,Math.abs(point.dot(up))*padding/tanV+depth);
 };
 const include=(box,matrix)=>{
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
   point.set(x,y,z).applyMatrix4(matrix);includePoint();
  }
 };
 equipment.traverse(object=>{
  if(!object.isMesh||!object.geometry)return;
  object.geometry.computeBoundingBox();
  if(object.isInstancedMesh){for(let i=0;i<object.count;i++){object.getMatrixAt(i,instance);world.multiplyMatrices(object.matrixWorld,instance);include(object.geometry.boundingBox,world);}}
  else{const vertices=object.geometry.attributes.position;for(let i=0;i<vertices.count;i++){point.fromBufferAttribute(vertices,i).applyMatrix4(object.matrixWorld);includePoint();}}
 });
 // Center the visible footprint, rather than the world box: the foreground
 // endstations otherwise sit much lower than the distant side of the ring.
 const position=target.clone().addScaledVector(back,distance),framingCamera=camera.clone();
 for(let pass=0;pass<4;pass++){
  framingCamera.position.copy(position);framingCamera.lookAt(target);framingCamera.updateMatrixWorld(true);let low=Infinity,high=-Infinity;
  for(let i=0;i<vertices.length;i+=3){point.set(vertices[i],vertices[i+1],vertices[i+2]).project(framingCamera);low=Math.min(low,point.y);high=Math.max(high,point.y);}
  const shift=up.clone().multiplyScalar((low+high)*.5*distance*tanV);target.add(shift);position.add(shift);
 }
 return {target,position};
}

export const rfPresentationPose=principlePresentation('rf',1);

export function rfPresentationLabels(kit){
 const energy=kit.labels.find(label=>label.parent===kit.layers.find(layer=>layer.id==='energy')?.group);
 return [
  {text:'射频间隙 · 2 MV',position:new THREE.Vector3(0,2.25,-.1),parent:kit.equipment},
  {text:'入射电子',position:new THREE.Vector3(-5.4,.85,.1),parent:kit.beam},
  {get text(){return energy?.text??'';},position:new THREE.Vector3(4.9,-1.25,1.8),parent:energy?.parent??kit.beam,placement:'readout'},
  ...['rf-live','rf-arrival'].map(id=>kit.labels.find(label=>label.id===id)).filter(Boolean)
 ];
}

// The RF apparatus has fixed dimensions, including its full electron travel.
// Compute only from that immutable envelope and the viewport aspect ratio.
// Physics values, current time, layer state, and A/B results never enter framing.
export function rfPresentationZoom(aspect){
 return principlePresentation('rf',aspect).zoom;
}
