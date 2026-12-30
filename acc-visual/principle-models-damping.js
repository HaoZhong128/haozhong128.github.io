import {dampingState,dampingPhotonState} from './principle-radiation-state.js';
import {dampingEnsemble,dampingTracers} from './principle-damping-ensemble.js';
import {clipRectangleSegments} from './principle-line-clipping.js';
const TAU=2*Math.PI,C={teal:0x008e96,gold:0xb87816,steel:0x8da8bf,blue:0x527fa8,copper:0xb97d62};
const phasePoint=p=>[6+p.x/.9*2,1+p.xp/150*2,.2],inside=p=>Math.abs(p.x)<=.9&&Math.abs(p.xp)<=150;
export function buildDampingStochastic(kit){
 const T=kit.THREE,ring=Array.from({length:121},(_,i)=>[3.4*Math.cos(i/120*TAU),0,2.1*Math.sin(i/120*TAU)]),pipe=kit.pipe(ring,.15,C.steel);pipe.material.transparent=true;pipe.material.opacity=.25;pipe.material.depthWrite=false;
 for(let i=0;i<6;i++){const a=i*TAU/6;for(const sign of [-1,1])kit.box(3.4*Math.cos(a),sign*.7,2.1*Math.sin(a),1,.5,.8,i%2?C.blue:C.copper);}
 for(const x of [-2,2]){kit.box(x,-2,-1.5,.26,2,.35,0xdce6ef);kit.box(x,-3.05,-1.5,1,.12,.85,C.steel);}
 const g=new T.CylinderGeometry(.65,.65,1.15,40,1,true,.75,TAU-1.5);g.rotateZ(Math.PI/2);
 const cavity=new T.Mesh(g,new T.MeshStandardMaterial({color:C.copper,side:T.DoubleSide}));cavity.name='damping-rf-cavity';cavity.position.set(-3.4,0,0);cavity.rotation.y=Math.PI/2;kit.equipment.add(cavity);
 const beam=kit.particles(96,.055,C.teal);beam.name='damping-electrons';const phase=kit.particles(96,.04,C.teal);phase.name='damping-phase-particles';
 const photons=kit.particles(28,.07,C.gold,kit.layer('radiation','辐射光子'));photons.name='damping-photons';
 function segments(parent,color){const object=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color,transparent:true,opacity:.7}));parent.add(object);return object;}
 const layer=kit.layer('trails','代表粒子的历史'),traces=[0,1,2].map(()=>segments(layer,C.teal));
 const reference=segments(kit.layer('reference','连续扩散参考的 2σ 轮廓'),C.blue);
 kit.box(6,1,0,4,4,.18,0xe8eef5);for(let i=0;i<=4;i++){kit.line([[4+i,-1,.11],[4+i,3,.11]],C.steel,kit.equipment,.4);kit.line([[4,-1+i,.11],[8,-1+i,.11]],C.steel,kit.equipment,.4);}
 kit.label('相空间 · 固定标尺',[6,3.8,0]);const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 function set(line,points){if(line.geometry.attributes.position?.count!==points.length){line.geometry.dispose();line.geometry=new T.BufferGeometry();}line.geometry.setFromPoints(points.map(p=>new T.Vector3(...p)));line.geometry.computeBoundingSphere();}
 const clipped=points=>clipRectangleSegments(points.map(p=>[p.x,p.xp]),.9,150).map(([x,xp])=>phasePoint({x,xp}));
 return{camera:{position:[9,9,17],target:[1.5,0,0]},caption:'同一组电子在环与相空间窗口中对应。每 0.25 s 的可重复随机增量示意量子扩散；阻尼让运动收缩，平衡时仍会波动。蓝线是连续扩散参考的 2σ 轮廓，细线记录三个代表粒子的历史。金色光子仅示意辐射方向，不与随机增量逐个对应。',update(r,time,o={}){
  const state=dampingEnsemble(r,time),a=state.time*.7,normal=[Math.cos(a)/3.4,Math.sin(a)/2.1],norm=Math.hypot(...normal),visible=state.particles.filter(inside);
  kit.setParticles(beam,state.particles.map((p,i)=>{const az=a+(i-47.5)*.0005;return[3.4*Math.cos(az)+p.x*.8*normal[0]/norm,0,2.1*Math.sin(az)+p.x*.8*normal[1]/norm];}));
  kit.setParticles(phase,visible.map(phasePoint));
  const e=dampingState(r.params,state.time).emittance,outline=Array.from({length:101},(_,i)=>{const u=i/100*TAU,q=2*Math.sqrt(e)*Math.cos(u),p=2*Math.sqrt(e)*Math.sin(u);return{x:Math.sqrt(.008)*q,xp:Math.sqrt(125)*(p-.6*q)};}),referencePoints=clipped(outline);reference.visible=referencePoints.length>0;set(reference,referencePoints);
  dampingTracers(r,state.time).forEach((points,i)=>{const visible=clipped(points);traces[i].visible=o.trails!==false&&visible.length>0;set(traces[i],visible);});
  kit.setParticles(photons,dampingPhotonState(r.params,state.time).map(v=>v.origin.map((x,i)=>x+v.direction[i]*v.distance)));
  info.text=`t = ${state.time.toFixed(2)} s · ε理论 = ${e.toFixed(3)} nm·rad · ε样本 = ${state.emittance.toFixed(3)} nm·rad · 视窗外 ${96-visible.length}/96`;
 }};
}
