import {flashChapters,flashNotes,flashSources,plot,reading} from './flash-content.js';
import * as clock from './flash-time.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh});
const config={
 dualStages:['gmd','opis','flightTime','userMonitor'],
 noElectrons:['burst','gap','offsetMirrors','fl10','ffArgon','ffSpike','ffSeries','return2','toFL20'],
 additionalPhotons:['burst','cathode','inCouple','heater','eosd','crisp','singleSeed','coupleUV','modOne','modTwo','planar','apple','polarisation','lola','separateXUV','terahertz','pit','offsetMirrors','fl10','ffSpike','noise','micro','saseGain','stochastic','shortWave','helix','withdraw','peel2','luminesce','toFL20'],
 experimentPhotons:['vacuum','splitMirror','ellipsoid','jet','neon','secondPhoton'],
 experimentElectrons:['neon','secondPhoton','extractField','cyclotron','avalanche','hexanode','unwind','kinetics','balance'],
 id:'flash',name:'FLASH',kicker:'DESY / HAMBURG / GERMANY',clock,
 chapters:flashChapters,notes:flashNotes,sources:flashSources,plot,reading,
 copy:{
  title:pair('FLASH · One linac, three paths','FLASH · 一台直线加速器，三条束流路径'),
  chart:pair('From electron trains to individual ionization events','从电子束列到单次电离事件'),
  overview:pair('Where does each bunch go?','每个束团去哪里？'),
  about:pair('Follow the first bunches into seeded FLASH1. A gap in the train gives the kickers time to switch. Later bunches can drive a plasma wave or start a laser from noise in FLASH2. At FL26, follow two electrons and a neon ion back to the same atom.','前一串束团直行进入外种子 FLASH1。串间空隙给快踢磁铁留出切换时间。后续束团可以驱动等离子体波，也可以在 FLASH2 从噪声起振。最后到 FL26，看如何从两个电子和一个氖离子的信号追溯到同一个原子。'),
  chain:'Linac → FLASH1 / FLASHForward / FLASH2 → FL26',
  systems:{injector:pair('LINAC','超导直线段'),branch:pair('SWITCHYARD','分束段'),seed:pair('FLASH1','FLASH1'),forward:pair('FLASHForward','等离子体实验'),sase:pair('FLASH2','FLASH2'),optics:pair('FL20 → FL26','FL20 → FL26'),experiment:pair('REMI','反应显微镜')},
  captions:{injector:pair('Bunch and time rescaled','束团与时间缩放'),branch:pair('Vertical offsets enlarged','高度差放大'),seed:pair('Separate seed settings · false colour','种子方案分次演示 · 伪色'),forward:pair('Independent run · synthetic signals','独立工况 · 合成信号'),sase:pair('Motion enlarged · simulated fields','振幅放大 · 模拟场'),optics:pair('Fitted optics · false colour','光路示意 · 波长伪色'),experiment:pair('Flight times rescaled · synthetic events','飞行时间缩放 · 合成事件')}
 },
 legendFor(id,l){
  if(['burst','cathode'].includes(id))return [l('UV laser','紫外激光'),'#8c4cc9'];
  if(['inCouple','heater'].includes(id))return ['532 nm','#00a06d'];
  if(['chirp','harmonic','bc1','bc2','bcFinal'].includes(id))return [l('Bunch tail','束尾'),'#d36a12'];
  if(id==='eosd')return [l('Probe laser','探测激光'),'#bd4596'];
  if(id==='crisp')return [l('Radiation','辐射'),'#00959c'];
  if(['coupleUV','modOne','overfold'].includes(id))return ['343 nm','#9641c3'];
  if(['singleSeed','tenth','modTwo','echoBands'].includes(id))return ['300 nm','#d63a8a'];
  if(['planar','apple','polarisation','lola','separateXUV','offsetMirrors','fl10'].includes(id))return ['XUV','#e59216'];
  if(['terahertz','pit'].includes(id))return ['THz','#009eae'];
  if(['ffArgon','ffSpike'].includes(id))return [l('Plasma','等离子体'),'#bb45ba'];
  if(['ffCapture','ffGain','ffBend','ffImage'].includes(id))return [l('Captured e⁻','俘获电子'),'#078673'];
  if(['noise','micro','saseGain','stochastic','shortWave','withdraw','peel2','toFL20','offsetPair','divert26','vacuum','splitMirror','ellipsoid'].includes(id))return [id==='shortWave'?'4.5 nm':'XUV','#894bd8'];
  if(id==='helix')return ['1.5 nm','#00a08b'];
  if(id==='streakMap')return [l('Screen hits','屏上信号'),'#14b6ac'];
  if(['flAperture','gasCell'].includes(id))return [l('Blocked rays','被截光线'),'#ee693a'];
  if(['gmd','opis','flightTime','userMonitor'].includes(id))return [l('Ions','离子'),'#00a087'];
  if(id==='jet')return ['Ne','#21a267'];
  if(['neon','secondPhoton','recoil','quadanode','balance','triples','background'].includes(id))return [id==='neon'?'Ne⁺':'Ne²⁺','#e34c37'];
  if(['extractField','cyclotron','hexanode','unwind','kinetics'].includes(id))return [l('Second e⁻','第二个电子'),'#09989b'];
  if(id==='avalanche')return [l('Avalanche','电子倍增'),'#f3a222'];
  return null;
 },
 loadScene:async n=>(await import('./flash-scene.js'+(n?'?retry='+n:''))).mountFLASHScene
};
export const mountFLASH=(host,options)=>mountFacilityTour(host,config,options);
