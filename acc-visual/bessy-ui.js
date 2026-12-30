import {bessyChapters,bessyNotes,bessySources,plot,reading} from './bessy-content.js';
import * as clock from './bessy-time.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh});
const config={
 inside:{white:.49,topUp:.51,hybrid:.51},
 dualStages:['apple','ellipse','harmonic','tangent'],
 experimentElectrons:['absorption','cascade','extractImage','electronLens','pixels'],
 experimentPhotons:['surface','absorption','extractImage'],
 id:'bessy-ii',name:'BESSY II',kicker:'HELMHOLTZ-ZENTRUM BERLIN / ADLERSHOF',clock,
 chapters:bessyChapters,notes:bessyNotes,sources:bessySources,plot,reading,
 copy:{
  title:pair('BESSY II · Seeing magnetic domains','BESSY II · 看见磁畴'),
  chart:pair('BESSY II beam, polarization and synthetic magnetic contrast','BESSY II 束流、偏振和合成磁反差'),
  overview:pair('One film, two helicities','同一片薄膜，两种圆偏振'),
  about:pair('Follow a short electron pulse into the two rings. At UE49, switch to the soft X-rays. See how reversing their polarization changes the electron image of a thin iron film and reveals its magnetic domains.','跟随短电子脉冲依次进入增强器和储存环。在 UE49 转向软 X 射线，观察圆偏振旋向反转时，同一片含铁薄膜的电子图像如何随之改变，显出不同磁畴。'),
  chain:'Linac → BO → SR → UE49 → SPEEM',
  systems:{injector:pair('INJECTOR','注入器'),rings:pair('BOOSTER / SR','增强器与储存环'),optics:pair('UE49 / PGMa','波荡器与单色器'),experiment:pair('SPEEM / XMCD','磁圆二色成像')},
  captions:{injector:pair('Dimensions and time scaled','尺寸与时间示意缩放'),rings:pair('Offsets and turns rescaled','横向偏移与圈数示意缩放'),optics:pair('Selected rays · local scales enlarged','光线抽样 · 局部示意放大'),experiment:pair('Synthetic data · 5 µm field','合成数据 · 5 微米视场')}
 },
 legendFor(id,l){
  if(['pb1','pb2'].includes(id))return [l('Late electrons','较晚电子'),'#00877d'];
  if(['standing','travelling'].includes(id))return [l('Forward force','向前的力'),'#7943be'];
  if(id==='glazer')return [l('Tracked electron','跟踪电子'),'#00877d'];
  if(['junction','achromat'].includes(id))return [l('Lower momentum','低动量电子'),'#00877d'];
  if(id==='capture')return [l('Booster orbit','增强器轨道'),'#00877d'];
  if(['kickers','inject','damp','topUp','hybrid'].includes(id))return [l('Stored electrons','已储存电子'),'#00877d'];
  if(id==='timing')return [l('Isolated bunch','孤立束团'),'#e2771a'];
  if(id==='ellipse')return [l('Transverse motion','横向运动'),'#7943be'];
  if(id==='disperse'||id==='slit')return [l('Above 707 eV','高于 707 eV'),'#7964c9'];
  if(id==='electronLens'||id==='pixels')return [l('Second object point','第二个物点'),'#00877d'];
  if(id==='positive'||id==='negative')return id==='positive'?[l('Helicity +','正螺旋度'),'#c85318']:[l('Helicity −','负螺旋度'),'#774db5'];
  return null;
 },
 loadScene:async n=>(await import('./bessy-scene.js'+(n?'?retry='+n:''))).mountBessyScene
};
export const mountBessy=(host,options)=>mountFacilityTour(host,config,options);
