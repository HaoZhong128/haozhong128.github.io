import {indusChapters,indusNotes,indusSources,plot,reading} from './indus-content.js';
import * as clock from './indus-time.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh});
const config={
 dualStages:[],photonOnly:['optics','experiment'],
 additionalPhotons:['smallTangent','smallVUV','ringLoss','ringLines','ringPlanar','ringTuneGap','ringApple','ringPolar','ringTangent','ringPort','ringFan'],
 id:'indus-2',name:'Indus-2',kicker:'RRCAT / INDORE / INDIA',clock,
 chapters:indusChapters,notes:indusNotes,sources:indusSources,plot,reading,
 copy:{
  title:pair('Indus-2 · Two rings, one injector','Indus-2 · 两座环，共用一套注入器'),
  chart:pair('From an electron pair to a pair of images','从一对电子束团到两幅图像'),
  overview:pair('Where does the next pair go?','下一对束团去哪里？'),
  about:pair('In Indore, the same booster fills two rings. Follow a 450 MeV pair into Indus-1, then watch a fresh pair travel 90 m to Indus-2. Once the large ring reaches 2.5 GeV, follow the X-rays to BL04 and compare two images recorded in a single scan.','在印多尔，两座储存环由同一台增强器供束。先跟随 450 MeV 的一对束团进入 Indus-1，再看新一对束团沿约 90 m 输运线抵达 Indus-2。大环升到 2.5 GeV 后，沿 X 射线来到 BL04，对照同一次扫描得到的两幅图像。'),
  chain:'Microtron → Booster → Indus-1 / Indus-2 → BL04',
  systems:{injector:pair('INJECTOR','注入器'),link:pair('TRANSFER','输运线'),small:pair('INDUS-1','小环 INDUS-1'),injection:pair('INJECTION','主环注入'),ring:pair('INDUS-2','大环 INDUS-2'),optics:pair('BL04','BL04 光学'),experiment:pair('IMAGING','双通道成像')},
  captions:{injector:pair('Packets enlarged · time rescaled','束团放大 · 时间缩放'),link:pair('Fitted layout · example optics','位置拟合 · 光学示例'),small:pair('Offsets enlarged · illustrative VUV port','偏移放大 · 真空紫外光口示意'),injection:pair('Example fill · time rescaled','填充示例 · 时间缩放'),ring:pair('Grouped tracers · fitted spacings','束团分组 · 间距拟合'),optics:pair('False colour · ray widths enlarged','波长伪色 · 光束放大'),experiment:pair('Simulated counts · example concentrations','合成计数 · 浓度示例')}
 },
 legendFor(id,l){
  if(['microCathode','microGap'].includes(id))return [l('RF field','射频场'),'#df8619'];
  if(['microSync','boosterRF','smallRF','ringPhase','ringPair','ringQuartet'].includes(id))return [l('RF field','射频场'),'#7b52c0'];
  if(['route450','route550'].includes(id))return [l('Unused exit','闲置出口'),'#6944b6'];
  if(['bump','thick','thin','blade','companion','fall','returns','damping'].includes(id))return [l('New beam','新束'),'#ea7814'];
  if(['achromat','b3','finalMatch'].includes(id))return [l('Momentum guides','动量参考线'),'#cf5834'];
  if(['wall','triplet','fodo'].includes(id))return [l('Vertical envelope','垂直包络'),'#d45432'];
  if(['pair450','common450','recycle','pair550','buckets','train'].includes(id))return [l('Second packet','第二束'),'#008778'];
  if(['ringApple','ringPolar'].includes(id))return [l('Electric field','电场'),'#7856c7'];
  if(['bl04Xrf','bl04Line','bl04Row','bl04Raster','bl04Maps','bl04Peaks'].includes(id))return [l('Fluorescence','荧光'),'#8459c2'];
  return null;
 },
 loadScene:async n=>(await import('./indus-scene.js'+(n?'?retry='+n:''))).mountIndusScene
};
export const mountIndus=(host,options)=>mountFacilityTour(host,config,options);
