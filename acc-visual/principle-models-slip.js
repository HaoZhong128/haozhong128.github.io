import {SLIP,slipState} from './principle-slip.js';
const TAU=Math.PI*2,teal=0x008e96,gray=0x8da8bf,gold=0xb87816;
const point=(a,r=SLIP.radius,y=0)=>[r*Math.sin(a),y,-r*Math.cos(a)];
export function buildSlip(kit){
 const {THREE}=kit,referenceLayer=kit.layer('reference','同步参考'),pathLayer=kit.layer('trails','电子轨迹'),slipLayer=kit.layer('phase-slip','相对周回相位');
 kit.pipe(Array.from({length:129},(_,i)=>point(i/128*TAU,SLIP.radius,-.15)),.08,gray);
 for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,[x,,z]=point(a),g=new THREE.Group();g.position.set(x,-.55,z);g.rotation.y=-a;kit.equipment.add(g);kit.box(0,0,0,1,.38,.65,i%2?0x9eafc2:0xb97d62,g);}
 kit.box(0,-.5,-SLIP.radius,.2,.8,1.15,gold);kit.label('固定观测点',[0,.8,-SLIP.radius],kit.equipment);
 const orbit=kit.line(Array.from({length:129},()=>[0,0,0]),teal,pathLayer,.65);
 const reference=kit.particles(1,.12,gray,referenceLayer),particle=kit.particles(1,.15,teal),arc=kit.line(Array.from({length:65},()=>[0,0,0]),gold,slipLayer,.9);
 reference.name='slip-reference';particle.name='slip-particle';orbit.name='slip-orbit';arc.name='slip-relative-phase';
 kit.label('轨道偏移 ×100 · 相位差 ×8',[0,-1.5,3.8],slipLayer);
 const readout=kit.label('',[0,0,0],kit.root,{placement:'readout'});let previous;
 function updateLine(line,ps){line.geometry.setFromPoints(ps.map(p=>new THREE.Vector3(...p)));line.geometry.computeBoundingSphere();}
 return{camera:{position:[0,12,15],target:[0,0,0]},caption:'灰色为参考粒子，青色为偏动量粒子；固定观测点比较回到同一位置的时刻。轨道偏移放大 100 倍、相对周回相位放大 8 倍；两粒子使用同一物理时钟。',update(r,time,o={}){
  const s=slipState(r,time);
  if(previous!==r){updateLine(orbit,Array.from({length:129},(_,i)=>point(i/128*TAU,s.displayRadius)));previous=r;}
  orbit.visible=o.trails!==false;kit.setParticles(reference,[point(s.referenceAngle,SLIP.radius,.08)]);kit.setParticles(particle,[point(s.displayAngle,s.displayRadius,.08)]);
  updateLine(arc,Array.from({length:65},(_,i)=>point(s.referenceAngle+(s.displayAngle-s.referenceAngle)*i/64,2.7,.18)));arc.visible=Math.abs(s.phaseSlip)>1e-8;
  readout.text=`t = ${(s.timeNs/1000).toFixed(3)} μs · η = ${r.eta.toFixed(4)}\nΔT = ${r.periodShiftNs.toFixed(3)} ns · Δt(n₀) = ${s.arrivalOffsetNs.toFixed(3)} ns`;
 }};
}
