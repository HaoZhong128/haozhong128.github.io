import * as THREE from 'three';
import {transferCurves,ringAt} from './beam-routes.js';
import {transportAngles as A,storage} from './layout.js';
import {HEPS_SWAP as H,swapPair} from './heps-swap.js';

// A magnified section of the return channel. Share its locus with the
// returning packet. The plan-view connection still uses the same RB spline.
export function buildTransferHardware(scene){
 const group=new THREE.Group(),detail=new THREE.Group(),bodies=[];
 scene.equipment.add(group);group.add(detail);group.name='heps-transfer-hardware';
 const rb=u=>swapPair(H.extraction+(H.arrival-H.extraction)*u).recovered;
 const anchor=(fn,u,name,parent=group)=>{
  const g=new THREE.Group(),ta=fn(Math.min(1,u+.0001)).sub(fn(Math.max(0,u-.0001))).normalize();
  g.position.copy(fn(u));g.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),ta);g.name=name;parent.add(g);return g;
 };
 const pipe=scene.tube(Array.from({length:101},(_,i)=>rb(i/100)),.14,0x8f92b0,detail);
 pipe.name='RB-lower-channel';pipe.material.transparent=true;pipe.material.opacity=.68;
 const expanded=scene.tube(Array.from({length:65},(_,i)=>swapPair(12.76+2.10*i/64).fresh),.135,0x308dd4,detail);
 expanded.material.transparent=true;expanded.material.opacity=.56;
 const sr=u=>ringAt(storage,A.storageOut+.09*(1-u));
 const br=u=>transferCurves[1].getPoint(u);
 const quadrupoles=[];
 // Represent focusing and beam-position pickups at intervals on the transfer
 // lines. Counts follow the BTR/RTB design. Locations are diagrammatic.
 for(const [fn,label] of [[rb,'RB'],[br,'BR']]){
  const parent=label==='RB'?detail:group;
  for(let i=0;i<22;i++){
   const u=label==='RB'?.092+i*.030:.245+i*.018;
   const g=anchor(fn,u,label+'-Q'+(i+1),parent);quadrupoles.push(g);
   const color=i%2?0x215d92:0x328d9c;
   for(let j=0;j<4;j++){
    const a=(j+.5)*Math.PI/2;
    const part=scene.box(0,.305*Math.cos(a),.305*Math.sin(a),.29,.185,.28,color,g);part.rotation.x=a;
   }
   if(i%2===0){
    const bpm=scene.mesh(new THREE.TorusGeometry(.225,.051,6,14),scene.material(0xf3c17b),g);
    bpm.rotation.y=Math.PI/2;bpm.position.x=.254;bpm.name=label+'-BPM'+(i/2+1);
   }
  }
 }
 const kicker=(fn,u,name,at,length)=>{
  const g=anchor(fn,u,name,detail);
  for(const d of [-1,1]){
   const m=scene.box(0,d*.36,0,length,.14,.73,0xc08b54,g);
   m.material=m.material.clone();m.material.emissive.setHex(0xffad19);bodies.push({m,at});
  }
 };
 for(let j=0;j<5;j++)kicker(sr,.46+j*.103,'SR-stripline-'+(j+1),1.3+.16*j,.53);
 for(const [fn,u,id] of [[rb,.045,'SR-extraction'],[rb,.964,'RB-reinjection']]){
  const g=anchor(fn,u,id+'-lambertson',detail);
  scene.box(0,-.59,0,1.9,.21,1.3,0x486b88,g);
  scene.box(0,0,-.64,1.9,1.3,.22,0x486b88,g);
  scene.box(0,.44,0,1.85,.10,.94,0xca8952,g);
 }
 const bumped=u=>swapPair(12.76+u*2.10).fresh;
 kicker(bumped,.19,'RB-bump-1',13.16,1.2);kicker(bumped,.88,'RB-bump-2',14.61,1.2);
 const update=(f,state)=>{
  const active=f.shotId==='booster-return'||f.shotId==='booster-merge';
  detail.visible=active;group.visible=active||f.shotId==='booster-out'||f.shotId==='storage-in';
  if(active)for(const {m,at} of bodies)m.material.emissiveIntensity=1.7*Math.exp(-(((state.seconds-at)/.23)**2));
 };
 return {group,detail,update,quadrupoles};
}
