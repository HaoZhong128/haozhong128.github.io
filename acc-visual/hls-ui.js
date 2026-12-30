import {hlsChapters,hlsNotes,hlsSources,plot,reading} from './hls-content.js';
import * as clock from './hls-time.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh});
const config={
 dualStages:[],noElectrons:['klystron'],
 additionalPhotons:['otr','ringFan','ringLoss','lightMap','vuvCone','vuvPhase','vuvPeak','vuvSplit','vuvFront'],
 experimentPhotons:['tofReactor','tofCross','tofIon','tofAllene','tofPropyne','tofPIE'],
 experimentElectrons:['tofIon','tofMCP','tofAllene','tofPropyne','tofPIE'],
 id:'hls-ii',name:'HLS-II',kicker:'NSRL · USTC / HEFEI / CHINA',clock,
 chapters:hlsChapters,notes:hlsNotes,sources:hlsSources,plot,reading,
 copy:{
  title:pair('HLS-II · Two molecules, one mass peak','HLS-II · 两种分子，同一个质谱峰'),
  chart:pair('From full-energy injection to mass spectrometry','从满能量注入到飞行时间质谱'),
  overview:pair('How do you tell them apart?','质量相同，如何区分？'),
  about:pair('Follow an electron pulse from the heated cathode into a chosen bucket in the storage ring. Then follow the light to BL03U. Allene and propyne arrive at the detector together. Tune the photon energy to see which molecule starts to ionize first.','跟随一束电子，从加热的阴极出发，注入储存环里选定的射频桶。再沿 BL03U 走到探测器。丙二烯和丙炔的离子同时到达，改变光子能量，看看哪一种分子先开始电离。'),
  chain:'800 MeV Linac → BTS → HLS-II → BL03U → TOF',
  systems:{linac:pair('LINAC','直线加速器'),transfer:pair('BEAM TRANSPORT','输运线'),injection:pair('TOP-UP','恒流注入'),ring:pair('STORAGE RING','储存环'),light:pair('LIGHT SOURCES','光源与引出'),optics:pair('BL03U','真空紫外光束线'),experiment:pair('REFLECTRON TOF','反射式飞行时间质谱')},
  captions:{linac:pair('Beam and time rescaled','束团与时间缩放'),transfer:pair('Fitted geometry · synthetic signals','位置拟合 · 合成信号'),injection:pair('Offsets enlarged · time rescaled','偏移放大 · 时间缩放'),ring:pair('Illustrative optics · offsets enlarged','光学示意 · 偏移放大'),light:pair('Motion enlarged · false colour','摆幅放大 · 波长伪色'),optics:pair('Slit and dispersion ×18','狭缝与色散放大 18 倍'),experiment:pair('Flight times rescaled · simulated spectra','飞行时间缩放 · 合成谱')}
 },
 legendFor(id,l){
  if(['hotCathode','dcGap'].includes(id))return [l('Heater','加热灯丝'),'#ee8926'];
  if(['prebunch','catchUp','buncher'].includes(id))return [l('Late e⁻','迟到电子'),'#de6612'];
  if(['klystron','wavefront','phasePair','phaseScan'].includes(id))return [l('Microwaves','微波'),'#7941b8'];
  if(['dualBPM','threeBPM','ringButtons','ringFeedback'].includes(id))return [l('Pickup','电极信号'),'#009b99'];
  if(id==='otr')return [l('OTR image','过渡辐射像'),'#129eaa'];
  if(['disperse','achromat'].includes(id))return [l('Low momentum','低动量'),'#e37619'];
  if(['bump','bumpPeak','septum','separate','kickerFall','betatron','damping','topup'].includes(id))return [l('Injected e⁻','注入电子'),'#e37111'];
  if(['buckets','pattern','equilibrium'].includes(id))return [l('Short train','短串'),'#008778'];
  if(id==='select')return [l('Bucket 40','第 40 桶'),'#e87915'];
  if(['ringSextupole','ringDispersion'].includes(id))return [l('High momentum','高动量'),'#d65830'];
  if(['qpuField','qpuHelix'].includes(id))return [l('Magnetic field','磁场'),'#e87b14'];
  if(['vuvCone','vuvPhase','vuvPeak','vuvSplit','vuvFront','vuvFan','vuvM1','vuvGrating','vuvM2','vuvScan','vuvSample'].includes(id))return ['VUV','#733aca'];
  if(['vuvCells','vuvArgon','vuvOrder'].includes(id))return [l('Higher orders','高次光'),'#e67513'];
  if(id==='vuvSlit')return [l('High energy','高能侧'),'#007f6d'];
  if(['tofReactor','tofNozzle','tofCross'].includes(id))return [l('Molecules','分子'),'#008578'];
  if(['tofMirror','tofTurn','tofFocus','tofDrift'].includes(id))return [l('Faster ion','快离子'),'#e37a17'];
  if(id.startsWith('tof'))return ['C₃H₄⁺','#763bc7'];
  return null;
 },
 loadScene:async n=>(await import('./hls-scene.js'+(n?'?retry='+n:''))).mountHLSScene
};
export const mountHLS=(host,options)=>mountFacilityTour(host,config,options);
