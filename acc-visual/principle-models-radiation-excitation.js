import {radiationExcitationState} from './principle-radiation-excitation.js';
const C={teal:0x008e96,blue:0x527fa8,gold:0xb87816,gray:0x8da8bf,copper:0xb97d62,pale:0xe8eef5},SCALE=250000;
const named=(o,n)=>(o.name=n,o);
export function buildRadiationExcitation(kit){
 const T=kit.THREE,referenceLayer=kit.layer('reference','新旧参考轨道'),trails=kit.layer('trails','单粒子不变量圆'),radiation=kit.layer('radiation','单个辐射光子');
 kit.box(0,-.75,0,6.3,.4,5.8,C.copper);kit.box(0,1.25,-2.65,6.3,.35,.5,C.copper);kit.box(0,.25,-3,6.3,2.4,.2,C.gray);
 for(const x of [-2,2]){kit.box(x,-1.7,-1.5,.35,1.5,.55,C.gray);kit.box(x,-2.5,-1.5,1.5,.16,1.5,C.pale);}
 kit.line([[-5,0,0],[3.5,0,0]],C.gray,referenceLayer,.5);
 const tangent=named(kit.line([[-3,0,0],[3,0,0]],C.blue,referenceLayer),'excitation-reference-tangent');tangent.material.userData.comparisonBeam=true;
 const electron=named(kit.particles(1,.14,C.teal),'excitation-electron'),ref=named(kit.particles(1,.1,C.blue,referenceLayer),'excitation-reference-point');ref.material.userData.comparisonBeam=true;
 const photon=named(kit.particles(1,.09,C.gold,radiation),'excitation-photon');
 const offset=kit.arrow([0,0,0],[0,0,1],1,C.blue,referenceLayer);offset.traverse(o=>{if(o.material)o.material.userData.comparisonBeam=true;});
 kit.box(6.5,1,-1.75,3.8,3.8,.12,C.pale);for(let i=0;i<=4;i++){const d=-1.7+i*.85;kit.line([[4.8,1+d,-1.67],[8.2,1+d,-1.67]],C.gray,kit.equipment,.35);kit.line([[6.5+d,-.7,-1.67],[6.5+d,2.7,-1.67]],C.gray,kit.equipment,.35);}
 const phase=named(kit.particles(1,.09,C.teal),'excitation-phase-point'),circle=named(kit.line(Array.from({length:97},()=>[0,0,0]),C.teal,trails),'excitation-invariant-circle');
 kit.label('发光切面',[0,2,-2.6]);kit.label('q–p 平面',[6.5,3.3,-1.7]);
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 function line(object,points){object.geometry.setFromPoints(points.map(p=>new T.Vector3(...p)));object.geometry.computeBoundingSphere();}
 return{camera:{position:[8,10,19],target:[1.8,0,-.5]},caption:'单个电子在发光切面保持原位置和方向。蓝色的新参考轨道发生偏移，箭头表示相对它的横向坐标；A/B 时按对照颜色显示。右侧固定标尺显示归一化振荡坐标与 2J 不变量圆。发光后冻结电子用于比较，不表示电子停止运动。',update(r,time,o={}){
  const s=radiationExcitationState(r,time),position=-5+5*Math.min(s.time/6,1);kit.setParticles(electron,[[position,0,0]]);
  kit.setParticles(ref,[[0,0,s.reference[0]*SCALE]]);line(tangent,[-3,3].map(x=>[x,0,(s.reference[0]+s.reference[1]*x*.1)*SCALE]));
  offset.visible=Math.abs(s.reference[0])>1e-16;offset.position.set(0,0,s.reference[0]*SCALE);offset.setLength(Math.max(.001,Math.abs(s.reference[0])*SCALE),.16,.1);
  const distance=(s.time-6)*.35;kit.setParticles(photon,s.emitted&&distance<=3.5?[[distance,0,0]]:[]);
  const point=([q,p])=>[6.5+q/.35*1.7,1+p/.35*1.7,-1.62];kit.setParticles(phase,[point(s.normalized)]);
  const radius=Math.sqrt(s.actionNm);line(circle,Array.from({length:97},(_,i)=>{const a=i/96*2*Math.PI;return point([radius*Math.cos(a),radius*Math.sin(a)]);}));circle.visible=o.trails!==false&&s.actionNm>0;
  info.text=`δ = ${(s.delta*1e6).toFixed(3)} ppm · xco = ${(s.reference[0]*1e6).toFixed(3)} μm\nxβ = ${(s.betatron[0]*1e6).toFixed(3)} μm · xβ′ = ${(s.betatron[1]*1e6).toFixed(3)} μrad · 2J = ${s.actionNm.toFixed(5)} nm·rad`;
 }};
}
