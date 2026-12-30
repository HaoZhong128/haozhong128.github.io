import {spaceChargeSnapshot,spaceChargeSamples} from './principle-space-charge.js';
import {updatePrincipleTrail} from './principle-trail-cache.js';
const color=0x008e96,gray=0x8da8bf,radialScale=600;
export function buildSpaceCharge(kit){
 const {THREE}=kit,normalized=spaceChargeSamples(),X=s=>-6+s*40;
 for(const x of [-6,6]){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(4.4,.07,8,20,Math.PI/2),new THREE.MeshStandardMaterial({color:gray,metalness:.4,roughness:.55}));ring.rotation.set(0,Math.PI/2,Math.PI*1.25);ring.position.x=x;kit.equipment.add(ring);
  kit.box(x,-4.8,0,.4,.7,2,gray);
 }
 kit.pipe([[-6.6,-5.2,-1.6],[6.6,-5.2,-1.6]],.1,gray);kit.pipe([[-6.6,-5.2,1.6],[6.6,-5.2,1.6]],.1,gray);
 kit.label('漂移段 · 0.30 m',[0,4.9,0],kit.equipment);
 kit.label('入口 · R₀ = 1 mm',[-6,1.15,0],kit.equipment);
 const beam=kit.particles(normalized.length,.085);beam.name='space-charge-electrons';
 const trailLayer=kit.layer('trails','边界轨迹'),forceLayer=kit.layer('force','空间电荷合力'),referenceLayer=kit.layer('reference','零电流参考');
 const paths=Array.from({length:8},()=>{const l=kit.line([[0,0,0],[0,0,0]],color,trailLayer,.42);l.userData.trail=true;return l;});
 const reference=kit.line(Array.from({length:65},(_,i)=>[0,.6*Math.sin(i*Math.PI/32),.6*Math.cos(i*Math.PI/32)]),gray,referenceLayer,.7);
 const boundary=kit.line(Array.from({length:65},(_,i)=>[0,Math.sin(i*Math.PI/32),Math.cos(i*Math.PI/32)]),color,kit.beam,.9);
 const arrows=Array.from({length:4},(_,i)=>{const a=i*Math.PI/2;return kit.arrow([0,0,0],[0,Math.sin(a),Math.cos(a)],1,color,forceLayer);});
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 return {camera:{position:[9,7,18],target:[0,-.2,0]},caption:'开放漂移段与移动观察截面；下方弧架仅作位置参照，不产生聚焦。等长青/紫箭头只示意净力向外，大小见读数。灰圆保留零电流半径；横向相对纵向放大 15 倍。',update(r,time,options={}){
  const s=spaceChargeSnapshot(r,time),x=X(s.sM),radius=s.radiusM*radialScale;
  kit.setParticles(beam,normalized.map(([a,b])=>[x,a*radius,b*radius]));boundary.position.x=x;boundary.scale.set(1,radius,radius);reference.position.x=x;
  paths.forEach((line,i)=>{const angle=i*Math.PI/4;updatePrincipleTrail(kit,line,r,()=>r.envelope.map(p=>[X(p.sM),p.radiusM*radialScale*Math.sin(angle),p.radiusM*radialScale*Math.cos(angle)]),options);});
  arrows.forEach((arrow,i)=>{const a=i*Math.PI/2;arrow.visible=s.netN>0;arrow.position.set(x,radius*Math.sin(a),radius*Math.cos(a));arrow.setLength(.85,.22,.13);});
  info.text=`漂移 ${s.sM.toFixed(3)} m · R ${(s.radiusM*1000).toFixed(3)} mm · σ ${(s.radiusM*500).toFixed(3)} mm\n边界净力 ${(s.netN*1e15).toFixed(2)} fN · ${r.params.currentMA===0?'零电流参考':`磁力抵消 ${(r.beta*r.beta*100).toFixed(1)}%`}`;
 }};
}
