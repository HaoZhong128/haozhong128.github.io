import {apsChapters,apsNotes,apsSources,plot,reading} from './aps-content.js';
import * as clock from './aps-time.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh}),scaled=pair('Dimensions and time scaled','尺寸与时间示意缩放');
const config={
 inside:{parStack:.51,parRF:.51,boRamp:.51,stored:.33},
 id:'aps',name:'APS',kicker:'ADVANCED PHOTON SOURCE / ARGONNE',clock,
 chapters:apsChapters,notes:apsNotes,sources:apsSources,plot,reading,
 copy:{
  title:pair('APS · From swap-out to speckles','APS · 从整束交换到散斑'),
  chart:pair('APS beam dynamics, X-ray optics and synthetic speckle correlations','APS 束流动力学、X 射线光路与合成散斑关联'),
  overview:pair('Three rings, one fresh bunch','三座环与一团新电子'),
  about:pair('Follow one bunch through the accumulator and booster. See it replace a spent bunch in the storage ring. Then follow the X-rays to 8-ID-I and measure diffusion from the flicker of speckles.','跟随一团电子穿过累积环和增强器，观察它如何替换储存环内的旧束团。再沿着 X 射线到达 8-ID-I，从散斑的明暗变化测出扩散系数。'),
  chain:'RG2 → PAR → BO → SR → 8-ID-I',
  systems:{injector:pair('INJECTOR','注入器'),storage:pair('SWAP-OUT / SR','整束交换与储存环'),optics:pair('8-ID / X-RAYS','8-ID 光路'),experiment:pair('8-ID-I / XPCS','光子关联谱')},
  captions:{injector:scaled,storage:pair('Transverse offsets enlarged','横向偏移示意放大'),optics:pair('Angles and gaps enlarged','角度与间隔示意放大'),experiment:pair('Synthetic data · ideal scattering','合成数据 · 理想散射')}
 },
 legendFor(id,l){
  if(['select','decohere','septum','swap','absorber','pickups'].includes(id))return [l('Outgoing e⁻','待引出电子'),'#db5348'];
  if(id==='alpha')return [l('Tail e⁻','束尾电子'),'#00877d'];
  if(id==='chicane')return [l('Low-energy tail','低能尾部'),'#e6841e'];
  if(id==='stored')return [l('Neighbouring bunches','邻近束团'),'#00857e'];
  if(id==='boSync')return [l('Timing target','目标时刻'),'#00857e'];
  if(id==='coherence')return [l('Off axis','离轴光'),'#ffba48'];
  return null;
 },
 loadScene:async n=>(await import('./aps-scene.js'+(n?'?retry='+n:''))).mountAPSScene
};
export const mountAPS=(host,options)=>mountFacilityTour(host,config,options);
