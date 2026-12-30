import * as THREE from 'three';
import {HEPS_SWAP as H,hepsSwapFrame,swapPair} from './heps-swap.js';

const blue=0x1164db,orange=0xe76012,teal=0x008c83,purple=0x773cd7,white=0xfafcff;
const up=new THREE.Vector3(0,1,0),targetColor=new THREE.Color(teal);
const material=(color,opacity=1)=>{
 const m=new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthTest:false,depthWrite:false,toneMapped:false});
 m.userData.lightPaletteApplied=true;return m;
};
const place=(group,name,mesh,order)=>{
 mesh.name='heps-swap-'+name;mesh.renderOrder=order;mesh.frustumCulled=false;group.add(mesh);return mesh;
};
const count=21;
const point=(g,name,shape,color,order)=>place(g,name,new THREE.Mesh(shape,material(color)),order);

export function buildHepsSwapView(scene){
 const group=new THREE.Group();group.name='heps-swap';group.visible=false;scene.beams.add(group);
 const pair=new THREE.Group();pair.name='heps-swap-pair';group.add(pair);
 // Opaque vacuum pipes and magnets are intentionally visible behind the traces.
 const sphere=new THREE.SphereGeometry(1,20,12),tube=new THREE.CylinderGeometry(1,1,1,8);
 const axis=new THREE.Vector3(),tmp=new THREE.Object3D(),eye=new THREE.Vector3();
 function packet(id,color,order){
  const origin=new THREE.Color(color);
  const halo=point(pair,id+'-halo',sphere,white,order+2);
  const head=point(pair,id,sphere,color,order+3);
  const trail=place(pair,id+'-trail',new THREE.InstancedMesh(tube,material(color,.87),count),order);
  trail.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return {head,trail,paint(samples,r,blend,opacity){
   head.visible=halo.visible=trail.visible=opacity>0;
   if(!head.visible)return;
   head.position.copy(samples[0][id]);halo.position.copy(head.position);
   head.scale.setScalar(r);halo.scale.setScalar(r*1.31);
   head.material.color.copy(origin).lerp(targetColor,blend);
   head.material.opacity=opacity;halo.material.opacity=opacity*.9;
   trail.material.color.copy(head.material.color);trail.material.opacity=opacity*.88;
   for(let j=0;j<count;j++){
    const a=samples[j][id],b=samples[j+1][id];
    axis.subVectors(b,a);const length=axis.length(),radius=r*(.063+.535*(1-j/count));
    tmp.position.copy(a).lerp(b,.5);
    if(length>1e-9)tmp.quaternion.setFromUnitVectors(up,axis.divideScalar(length));
    tmp.scale.set(radius,length+.022*radius,radius);tmp.updateMatrix();trail.setMatrixAt(j,tmp.matrix);
   }
   trail.instanceMatrix.needsUpdate=true;
  }};
 }
 const fresh=packet('fresh',blue,30),recovered=packet('recovered',orange,34);
 const hollow=new THREE.Group();hollow.name='heps-swap-empty-bucket';group.add(hollow);
 point(hollow,'bucket-halo',new THREE.TorusGeometry(1,.204,8,52),white,40);
 point(hollow,'bucket',new THREE.TorusGeometry(1,.115,8,52),purple,41);
 // Three short chevrons indicate the direction of the recycling leg. Use
 // the actual RB path including the enlarged approach to the lower channel.
 const guides=[];
 for(const u of [.18,.46,.74]){
  const t=H.extraction+(H.arrival-H.extraction)*u;
  const p=swapPair(t).recovered,next=swapPair(t+.02).recovered;
  const chevron=point(pair,'rb-direction',new THREE.ConeGeometry(.217,.71,8),orange,27);
  chevron.position.copy(p);chevron.quaternion.setFromUnitVectors(up,next.sub(p).normalize());
  guides.push({chevron,t});
 }
 const samples=new Array(count+1);
 function update(f){
  const state=hepsSwapFrame(f);
  group.visible=!!state;
  if(!state)return;
  if(f.camera?.position)eye.fromArray(f.camera.position);
  else if(scene.camera?.position)eye.copy(scene.camera.position);
  else eye.set(40,90,80);
  const size=p=>Math.max(.113,Math.min(.44,eye.distanceTo(p)*.0056));
  pair.visible=!!state.pair;
  if(state.pair){
   const s=state.pair,t=state.seconds;
   samples[0]=s;
   const span=t<H.arrival?.82:.51;
   for(let j=1;j<=count;j++)samples[j]=swapPair(t-j*span/count);
   fresh.paint(samples,size(s.fresh)*(1+s.merge*.11),s.merge,1);
   recovered.paint(samples,size(s.recovered),0,1-s.merge);
   for(const {chevron,t:arrival} of guides){
    chevron.visible=t<H.arrival;
    chevron.material.opacity=.23+.62*Math.exp(-((t-arrival)**2)*1.3);
   }
  }
  hollow.visible=!!state.bucket;
  if(hollow.visible){
   hollow.position.copy(state.bucket);
   hollow.lookAt(eye);
   const scale=Math.max(.37,Math.min(.96,eye.distanceTo(state.bucket)*.0147));
   hollow.scale.setScalar(scale);
  }
  return state;
 }
 return {update,group,pair,fresh,recovered,hollow};
}
