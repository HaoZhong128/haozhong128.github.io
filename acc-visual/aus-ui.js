import {ausChapters,ausNotes,ausSources,plot,reading} from './aus-content.js';
import * as clock from './aus-time.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh});
const config={
 inside:{ramp:.46,stored:.36,topUp:.36},dualStages:['ivu','phasing','front'],
 id:'australian-synchrotron',name:'Australian Synchrotron',kicker:'ANSTO / MELBOURNE',clock,
 chapters:ausChapters,notes:ausNotes,sources:ausSources,plot,reading,
 copy:{
  title:pair('Australian Synchrotron · Mapping an ore grain','澳大利亚同步辐射光源 · 矿粒中的铁与铜'),
  chart:pair('Electron motion, XFM optics and synthetic fluorescence data','电子运动、XFM 光路与合成荧光数据'),
  overview:pair('From a hot cathode to an elemental map','从热阴极到元素分布图'),
  about:pair('Follow an electron pulse through the two offset rings. At straight S05, follow its X-rays to a grain of ore and watch a map emerge as the Maia detector records iron and copper fluorescence.','跟随一串电子穿过偏心布置的增强器和储存环。在 S05 直段转向 X 射线，沿光路到达一颗矿粒。看 Maia 如何逐点记录铁、铜的特征荧光，拼出元素分布图。'),
  chain:'Linac → BO → SR → XFM → Maia',
  systems:{injector:pair('INJECTOR','注入器'),rings:pair('BOOSTER / SR','增强器与储存环'),optics:pair('S05 / XFM','S05 光路'),experiment:pair('MAIA / XRF','Maia 荧光成像')},
  captions:{injector:pair('Dimensions and time scaled','尺寸与时间示意缩放'),rings:pair('Offsets and turn counts scaled','横向偏移与圈数已缩放'),optics:pair('Angles and gaps enlarged','角度与间隙示意放大'),experiment:pair('Synthetic scan · local scales enlarged','合成扫描数据 · 局部示意放大')}
 },
 legendFor(id,l){
  if(['subharmonic','bunchers'].includes(id))return [l('Tail electrons','束尾电子'),'#00877d'];
  if(id==='analyser')return [l('Intercepted','被截获的电子'),'#e58418'];
  if(['linac','triplet'].includes(id))return [l('RF crest','射频波峰'),'#864dc4'];
  if(['srBump','inject','damp','topUp','stored'].includes(id))return [l('Stored electrons','已储存电子'),'#00877d'];
  if(id==='phasing')return [l('Off axis','离轴光'),'#ffb744'];
  if(id==='ssa')return [l('Stopped rays','被挡光线'),'#b53f5d'];
  if(id==='vacancy')return [l('Photoelectron','光电子'),'#126cc2'];
  return null;
 },
 loadScene:async n=>(await import('./aus-scene.js'+(n?'?retry='+n:''))).mountAustralianScene
};
export const mountAustralian=(host,options)=>mountFacilityTour(host,config,options);
