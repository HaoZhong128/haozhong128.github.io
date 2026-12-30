import {SOLENOID,solenoidSnapshot,solenoidTransport,solenoidSamples} from './principle-solenoid.js';
import {updatePrincipleTrail} from './principle-trail-cache.js';
const cyan=0x008e96,copper=0xb57d58,gray=0x8da8bf,gold=0xb87816;
const map=(s,p)=>[-6+30*s,p[2]*900,-p[0]*900];
export function buildSolenoid(kit){
 const {THREE}=kit,positions=solenoidSamples();
 for(let i=0;i<9;i++){
  const x=-3.6+i*.45,arc=new THREE.Mesh(new THREE.TorusGeometry(1.95,.09,8,20,Math.PI/2),new THREE.MeshStandardMaterial({color:copper,metalness:.6,roughness:.4}));arc.rotation.set(0,Math.PI/2,Math.PI*1.25);arc.position.x=x;kit.equipment.add(arc);
  kit.line(Array.from({length:65},(_,j)=>[x,1.95*Math.sin(j*Math.PI/32),1.95*Math.cos(j*Math.PI/32)]),copper,kit.equipment,.18);
 }
 kit.box(-1.8,-2.55,0,4.2,.22,2.8,gray);for(const x of [-3.6,0])kit.box(x,-2.2,0,.2,.6,.5,gray);
 kit.line([[-6,0,0],[6,0,0]],gray,kit.equipment,.4);kit.label('剖开线圈 · L = 0.12 m',[-1.8,-3,0],kit.equipment);
 const field=kit.layer('magnetic-field','轴向磁场'),arrows=[-3.1,-1.8,-.5].map(x=>kit.arrow([x,1.7,0],[1,0,0],.7,gold,field)),fieldText=kit.label('',[-1.8,2.9,0],field);
 const beam=kit.particles(positions.length,.05);beam.name='solenoid-electrons';const marker=kit.particles(1,.11);marker.name='solenoid-marked-ray';
 const line=kit.line([[0,0,0],[0,0,0]],cyan,kit.beam,.95),edge=kit.line([[0,0,0],[0,0,0]],cyan,kit.beam,.8);
 const trailLayer=kit.layer('trails','射线轨迹'),trails=Array.from({length:8},()=>{const p=kit.line([[0,0,0],[0,0,0]],cyan,trailLayer,.45);p.userData.trail=true;return p;});
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 const setLine=(obj,points)=>{if(obj.geometry.attributes.position.count!==points.length){obj.geometry.dispose();obj.geometry=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));}else{const a=obj.geometry.attributes.position;points.forEach((p,i)=>a.setXYZ(i,...p));a.needsUpdate=true;obj.geometry.computeBoundingSphere();}};
 return {camera:{position:[11,7,17],target:[0,0,0]},caption:'剖开线圈以露出束流；大点标记入口 +x 射线。横向相对纵向放大 30 倍。磁场反向时旋转反向、聚焦不变；θ 不包含穿焦后的倒像。',update(r,time,options={}){
  const s=solenoidSnapshot(r,time),transport=(x,y)=>solenoidTransport(r,s.sM,[x,0,y,0]);kit.setParticles(beam,positions.map(([x,y])=>map(s.sM,transport(x,y))));const m=map(s.sM,transport(SOLENOID.majorM,0));kit.setParticles(marker,[m]);setLine(line,[map(s.sM,[0,0,0,0]),m]);
  setLine(edge,Array.from({length:65},(_,i)=>map(s.sM,transport(SOLENOID.majorM*Math.cos(i*Math.PI/32),SOLENOID.minorM*Math.sin(i*Math.PI/32)))));
  trails.forEach((p,i)=>{const a=i*Math.PI/4,x=SOLENOID.majorM*Math.cos(a),y=SOLENOID.minorM*Math.sin(a);updatePrincipleTrail(kit,p,r,()=>r.envelope.map(q=>map(q.sM,solenoidTransport(r,q.sM,[x,0,y,0]))),options);});
  arrows.forEach(a=>{a.visible=r.k!==0;a.setDirection(new THREE.Vector3(Math.sign(r.k)||1,0,0));a.setLength(.35+Math.abs(r.params.fieldMT)/60*.5,.18,.11);});fieldText.text=r.k===0?'Bₛ = 0':`Bₛ = ${r.params.fieldMT.toFixed(0)} mT · ${r.k>0?'沿束流方向':'逆束流方向'}`;
  info.text=`${s.region} · s ${s.sM.toFixed(3)} m · θ ${(s.angle*180/Math.PI).toFixed(1)}°\n长半轴 a ${(s.majorM*1000).toFixed(3)} mm · ${s.motion}`;
 }};
}
