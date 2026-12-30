import {buildEventModel} from './bepc-model.js';
import {EVENT_STAGES} from './bepc-physics.js';
export function buildColliderPrinciple(id,kit){
 if(id==='detector-event'){
  const event=buildEventModel(kit,{parent:kit.equipment,labels:false});
  // The event belongs to the beam layer; equipment toggles must not hide it.
  kit.beam.add(event.beam);
  const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
  return {camera:{position:[4.3,3.5,5.6],target:[0,0,0]},caption:'蓝色与橙色为入射电子、正电子；绿色与紫色为产生的缪子；金点为测量，末段曲线由这些测量拟合。',update(r,time){const s=event.update(r.params.pT,r.params.field,time);info.text=EVENT_STAGES[s.stage]+'\ne⁻ + e⁺ → μ⁻ + μ⁺';}};
 }
 if(id!=='collision-overlap')return null;
 for(const species of [-1,1]){
  const color=species<0?0x367ee8:0xe56a58;
  kit.line([[-6,0,-species*.6],[0,0,0],[6,0,species*.6]],color,kit.equipment,.45);
  for(const x of [-4.8,4.8]){kit.box(x,-.7,species*x*.1,1.25,.5,1.7,0xa4b8cb);kit.box(x,.7,species*x*.1,1.25,.5,1.7,0xa4b8cb);}
 }
 kit.label('最终聚焦磁铁',[-4.8,1.4,0],kit.equipment);kit.label('相互作用点',[0,-1.6,0],kit.equipment);
 const negative=kit.particles(120,.045,0x367ee8),positive=kit.particles(120,.045,0xe56a58),info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 return {camera:{position:[2,7,14],target:[0,0,0]},caption:'束团穿过彼此后继续运行；交叉角和粒子尺寸放大，重叠计算使用正面对撞近似。',update(r,time){
  const p=r.params,phase=time/24;
  for(const [species,mesh]of [[-1,negative],[1,positive]]){
   const x=(species<0?1:-1)*(-5+10*phase);
   kit.setParticles(mesh,Array.from({length:120},(_,i)=>{
    const radius=Math.sqrt(-2*Math.log((i+.5)/120))*.22*p.sigma,angle=i*2.399963;
    return[x+Math.sin(i*1.9)*.65,radius*Math.cos(angle)+species*p.offset*.11,species*x*.1+radius*Math.sin(angle)];
   }));
  }
  info.text=`L / L₀ = ${r.overlap.toFixed(3)} · σ / σ₀ = ${p.sigma.toFixed(2)}`;
 }};
}
