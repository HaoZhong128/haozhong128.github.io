import {diamondChapters,diamondNotes,diamondSources,plot,reading} from './diamond-content.js';
import * as clock from './diamond-time.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh});
const config={
 inside:{ramp:.53,buckets:.52,topUp:.655},
 dualStages:['hu56','resonanceU','coherence','separate'],
 experimentPhotons:['crystal','resonance','elastic','phonon','arm','collect','analyser','dispersion','camera','events'],
 experimentElectrons:['resonance','elastic','phonon'],
 id:'diamond',name:'Diamond',kicker:'DIAMOND LIGHT SOURCE / HARWELL',clock,
 chapters:diamondChapters,notes:diamondNotes,sources:diamondSources,plot,reading,
 copy:{
  title:pair('Diamond · Light and lattice vibrations','Diamond · 用光看晶格振动'),
  chart:pair('From the injector to an energy-loss spectrum','从注入器到能量损失谱'),
  overview:pair('Follow the beam to I21','沿着束流走到 I21'),
  about:pair('Look inside the injector and the rebuilt second cell of the storage ring. Follow the soft X-rays from HU56 to a copper oxide crystal. What can a missing 57 meV tell us about a vibrating bond?','剖开注入器和改造后的储存环第 2 单元，再跟随 HU56 发出的软 X 射线到达铜氧化物晶体。散射光少了 57 毫电子伏，怎样从中看出铜氧键的振动？'),
  chain:'Linac → Booster → SR → I21 → RIXS',
  systems:{injector:pair('INJECTOR','注入器'),rings:pair('BOOSTER / SR','增强器与储存环'),optics:pair('HU56 / I21','波荡器与光束线'),experiment:pair('I21 / RIXS','共振非弹性散射')},
  captions:{injector:pair('Bunch dimensions and timing rescaled','束团尺寸与时间示意缩放'),rings:pair('Orbit offsets and turns rescaled','轨道偏移与圈数示意缩放'),optics:pair('False colour · angles enlarged','光子伪色 · 角度示意放大'),experiment:pair('Synthetic events · expanded dispersion','合成事例 · 色散放大')}
 },
 legendFor(id,l){
  if(['subharmonic','satellites','buncher'].includes(id))return [l('Later electrons','较晚电子'),'#008577'];
  if(['dispersionLTB','slitLTB'].includes(id))return [l('Higher momentum','高动量电子'),'#813cca'];
  if(['bump','inject','damp','topUp'].includes(id))return [l('Stored beam','已储存束流'),'#008576'];
  if(id==='reject')return [l('Absorbed power','吸收热负荷'),'#e2502e'];
  if(['vpg','slit'].includes(id))return [l('−24 meV','低 24 meV'),'#8145c3'];
  if(['elastic','collect','arm','analyser'].includes(id))return [l('Scattered light','散射光'),'#008d88'];
  if(['phonon','dispersion','camera','spectrum','resolution'].includes(id))return [l('Phonon loss','声子能损'),'#7950c2'];
  if(['events','calibrate'].includes(id))return [l('Counts','计数'),'#008d88'];
  return null;
 },
 loadScene:async n=>(await import('./diamond-scene.js'+(n?'?retry='+n:''))).mountDiamondScene
};
export const mountDiamond=(host,options)=>mountFacilityTour(host,config,options);
