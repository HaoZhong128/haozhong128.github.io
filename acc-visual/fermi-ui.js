import {fermiChapters,fermiNotes,fermiSources,plot,reading} from './fermi-content.js';
import * as clock from './fermi-time.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh});
const config={
 dualStages:[],photonOnly:['padres'],
 additionalPhotons:['cathode','heater','seed1','shear','seed2','radiator1','gain1','dump1','tail','r1','fresh','m2','bunch3','r2','gain2','twoColour','peel','dump2'],
 experimentPhotons:['cross','fringes','heat','probe','diffract','fold','integrate'],
 id:'fermi',name:'FERMI',kicker:'ELETTRA SINCROTRONE TRIESTE / ITALY',clock,
 chapters:fermiChapters,notes:fermiNotes,sources:fermiSources,plot,reading,
 copy:{
  title:pair('FERMI · Two colours, one surface wave','FERMI · 双色光与表面声波'),
  chart:pair('From electron bunching to a surface wave spectrum','从电子微聚束到表面声波频谱'),
  overview:pair('One linac, two laser lines','一台直线加速器，两条激光线'),
  about:pair('Trace an electron bunch through FEL-1, then follow another run through FEL-2 to TIMER. Two pulses write a pattern on a crystal. A third reads the vibrations. Why does the detector eventually see twice the sound frequency?','跟随一个束团通过 FEL-1，再看另一次运行中 FEL-2 如何给 TIMER 供光。两束光在晶面上写入条纹，第三束光读取振动。为什么稍后探测到的频率会变成声波频率的两倍？'),
  chain:'Linac → FEL-1 / FEL-2 → PADReS → TIMER',
  systems:{injector:pair('LINAC','直线加速器'),switch:pair('BEAM ROUTING','分束与收集'),lines:pair('SEEDED FEL','外种子光源'),padres:pair('PADReS','光子诊断'),optics:pair('TIMER','分束与延迟'),experiment:pair('SrTiO₃','表面声波')},
  captions:{injector:pair('Beam and time rescaled','束团与时间示意缩放'),switch:pair('One branch per run','每次运行选择一条线'),lines:pair('Oscillations enlarged · false colour','振幅放大 · 波长伪色'),padres:pair('False colour · simulated signals','波长伪色 · 模拟信号'),optics:pair('Fitted paths · false colour','光路示意 · 波长伪色'),experiment:pair('Surface relief enlarged · synthetic data','表面起伏放大 · 合成数据')}
 },
 legendFor(id,l){
  if(id==='cathode')return [l('UV laser','紫外激光'),'#a05ad6'];
  if(id==='heater')return [l('Infrared','近红外光'),'#df414c'];
  if(['chirp','xband','bc1','bc2'].includes(id))return [l('Bunch tail','束尾'),'#d16b12'];
  if(['l3','sled','k15'].includes(id))return [l('Microwave','微波功率'),'#29adcd'];
  if(['seed1','shear','seed2','tail'].includes(id))return [l('UV seed','紫外种子'),'#ce4099'];
  if(['echo','harmonic'].includes(id))return [l('Density peaks','密度峰'),'#007786'];
  if(['radiator1','gain1','dump1'].includes(id))return ['15.31 nm','#00a6bd'];
  if(['r1','fresh','m2','bunch3','pumps','cross','fringes','heat'].includes(id))return ['39.9 nm','#ff9e22'];
  if(['aperture','bpm'].includes(id))return [l('Blocked rays','被截光线'),'#e95f42'];
  if(id==='gas')return ['N₂⁺','#04ab92'];
  if(['presto','sampler'].includes(id))return ['m = 1','#6042dc'];
  if(['r2','gain2','twoColour','peel','dump2','attenuation','merge','splitter','delay','coatings','focus','probe'].includes(id))return ['13.3 nm','#8555d1'];
  if(['diffract','fold','integrate','scan'].includes(id))return [l('First order','一级衍射'),'#008778'];
  return null;
 },
 loadScene:async n=>(await import('./fermi-scene.js'+(n?'?retry='+n:''))).mountFERMIScene
};
export const mountFERMI=(host,options)=>mountFacilityTour(host,config,options);
