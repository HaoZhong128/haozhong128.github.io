import {cavityEnvelope,beamLoadingState} from './principle-cavity-state.js';
const C={teal:0x008e96,gold:0xb87816,copper:0xb97d62,gray:0x8da8bf,pale:0xe8eef5};
const named=(o,n)=>(o.name=n,o);
export function buildCavityEnvelope(kit,loading=false){
 const T=kit.THREE,electric=kit.layer('electric-field','瞬时电场'),forceLayer=kit.layer('force','电子受力'),powers=kit.layer('power-flow','入射与反射功率'),trails=kit.layer('trails','参考路径');
 const shell=new T.Mesh(new T.CylinderGeometry(1.35,1.35,2.8,48,1,true,Math.PI,Math.PI),new T.MeshStandardMaterial({color:C.copper,side:T.DoubleSide,metalness:.45,roughness:.3}));shell.rotation.z=Math.PI/2;kit.equipment.add(shell);
 for(const x of [-1.4,1.4]){const aperture=new T.Mesh(new T.TorusGeometry(.45,.09,12,48),new T.MeshStandardMaterial({color:C.copper}));aperture.rotation.y=Math.PI/2;aperture.position.x=x;kit.equipment.add(aperture);kit.box(x,-1,0,.18,.7,2,C.copper);}
 kit.box(0,-1.5,0,3.7,.22,2.7,C.pale);kit.box(-3,1.6,-1.3,1.5,.65,.75,C.teal);kit.pipe([[-2.2,1.6,-1.3],[-.4,1.6,-1.3],[0,.8,-1]],.11,C.copper);
 const path=kit.line([[-5,0,0],[5,0,0]],C.gray,trails,.5);
 const field=named(kit.arrow([-.6,.65,0],[1,0,0],1,C.gold,electric),'cavity-instant-field');
 const force=kit.arrow([0,.25,0],[1,0,0],1,C.teal,forceLayer);
 const input=named(kit.arrow([-4.8,2.3,-1.3],[1,0,0],2,C.teal,powers),'cavity-incident');
 const reflected=named(kit.arrow([-2,1,-1.3],[-1,0,0],1,C.gold,powers),'cavity-reflected');
 const particles=named(kit.particles(loading?24:1,.11,C.teal),'cavity-probe');
 kit.label('功率耦合口',[-3,3,-1.3]);kit.label('剖开的单间隙腔',[.6,1.65,0]);
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 function arrow(object,value,scale){object.visible=Math.abs(value)>1e-10;object.setDirection(new T.Vector3(Math.sign(value)||1,0,0));object.setLength(Math.max(.001,Math.abs(value)*scale),.18,.09);}
 return {camera:{position:[3,7,16],target:[0,.5,0]},caption:loading?'束团列使腔压包络改变；理想前馈按已知束流增加驱动。金色表示瞬时电场，青色受力方向相反；功率箭头表示入射与反射。示意束包代表平滑后的 RF 束流电流，不逐个计算束包踢动。':'一个不扰动腔场的电子探针穿越剖开的单间隙腔。金色电场与青色受力方向相反；入射、反射功率和图表来自同一时刻的腔场。射频振荡与包络时间分别慢放。',update(r,t,o={}){
  const s=loading?beamLoadingState(r,t):cavityEnvelope(r,t),e=loading?-s.carrier:s.carrier;
  field.userData.signedField=e;arrow(field,e,1.2);field.position.x=-.6*Math.sign(e||1);
  input.userData.power=s.incident;reflected.userData.power=s.reflectedFraction;arrow(input,s.incident,.75);arrow(reflected,-s.reflectedFraction,2.1);
  const points=loading?Array.from({length:20},(_,i)=>[(s.time-(6+i*.6))*2.2,0,0]).filter(p=>Math.abs(p[0])<=5):[[s.probeX,0,0]];
  kit.setParticles(particles,r.params.loading===0&&loading?[]:points);
  const probe=loading?points.find(p=>Math.abs(p[0])<1.4)?.[0]:s.probeX;
  force.position.set(probe??0,.25,0);arrow(force,-e,1.2);force.visible=force.visible&&probe!==undefined&&Math.abs(probe)<1.4&&(!loading||r.params.loading>0);
  path.visible=o.trails!==false;
  info.text=`t = ${s.timeUs.toFixed(2)} μs · |a| = ${s.field.toFixed(3)} · arg(a) = ${s.phase.toFixed(1)}°\nP in = ${s.incident.toFixed(3)} · P refl = ${s.reflectedFraction.toFixed(3)} · P wall = ${s.wall.toFixed(3)}${loading?` · P beam = ${s.beamPower.toFixed(3)}`:''} · P storage = ${s.storage.toFixed(3)}`;
 }};
}
