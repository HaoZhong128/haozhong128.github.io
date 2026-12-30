import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './ns-time.js';
import {feedStages,feedState} from './ns-feed.js';
import {feedText,feedReading} from './ns-feed-text.js';
import {feedPlot} from './ns-feed-plots.js';
import {nsStages,nsState} from './ns-ring.js';
import {nsText,nsReading} from './ns-ring-text.js';
import {nsPlot} from './ns-ring-plots.js';
import {chxWorld,chxDirection} from './ns-ring-orbit.js';
import {chxStages,chxState} from './ns-chx.js';
import {chxText,chxReading} from './ns-chx-text.js';
import {chxPlot} from './ns-chx-plots.js';
const feed={part:'injector',state:feedState,reading:feedReading,text:feedText,plot:feedPlot,
 duration:id=>/-(rfentry|rampfield|balance|flat|ramp|approach|turn)$/.test(id)?32:/-(bunch|rf|second|third|fourth|match|dogleg|link|pair2|ac|handoff|slow|kick)$/.test(id)?26:21};
const groups=[
 {...feed,system:'linac',ids:feedStages.slice(0,26)},
 {...feed,system:'booster',ids:feedStages.slice(26)},
 {system:'ring',ids:nsStages,state:nsState,reading:nsReading,text:nsText,plot:nsPlot,
  duration:id=>/-(return|phase|tripole|wigglers|budget|hex|choose|wave)$/.test(id)?36:/-(pair|ports|damp|topup|slots|pairrf|orbit|cone|bump|equilibrium)$/.test(id)?28:21},
 {system:'chx',ids:chxStages,state:chxState,reading:chxReading,text:chxText,plot:chxPlot,world:chxWorld,dir:chxDirection,
  duration:id=>/Brownian|Scatter|Time|Decay|Diffusion/.test(id)?37:/Crystal|Stack|Interfere|Speckle|Annulus|Lag|Scale|CRL|Waist|Sample|Water|Pixel/.test(id)?28:22}
];
const bnl='https://www.bnl.gov/nsls2/',jacow='https://proceedings.jacow.org/';
export const ns={
 ...routeClock(groups,{focus:[0,0,0],direction:unit([.04,1,.74]),distance:476,span:544}),
 id:'nsls-ii',name:'NSLS-II',kicker:'BROOKHAVEN / NEW YORK / USA',detailLimit:512,
 copy:{
  title:pair('NSLS-II · Motion in a speckle pattern','NSLS-II · 散斑中的运动'),
  chart:pair('From the injector to a diffusion coefficient','从注入器到扩散系数'),
  overview:pair('How fast do the particles diffuse?','悬浮颗粒扩散得有多快？'),
  about:pair('Travel through the booster and into the storage ring. Follow coherent X-rays from 11-ID to silica spheres suspended in water. The spheres move between exposures. Compare the speckles in 168 simulated frames to estimate their diffusion coefficient.','从增强器进入储存环，沿 11-ID 追踪相干 X 射线，观察水中二氧化硅微球的布朗运动。微球移动时，探测器上的散斑也随之变化。比较 168 帧模拟图像，估算颗粒的扩散系数。'),
  chain:'170 MeV → 3 GeV → 11-ID → XPCS',
  systems:{linac:pair('LINAC / LTB','直线与 LTB'),booster:pair('BOOSTER / BTS','增强器与 BTS'),ring:pair('STORAGE RING','储存环'),chx:pair('11-ID · CHX','11-ID · CHX')},
  captions:{linac:pair('170 MeV mode · motion enlarged','170 MeV 模式 · 运动放大'),booster:pair('Single bunch · turns compressed','单束团 · 圈数压缩'),ring:pair('Linear optics · example fill','线性光学 · 填充示例'),chx:pair('Synthetic speckles · motion enlarged','合成散斑 · 运动放大')}
 },
 notes:pair('The model uses the documented 170 MeV injection cycle. The site orientation and local equipment positions are fitted to published plans. Components are widened, other photon paths abbreviated and branches at a common port grouped. The ramp compresses many revolutions into eight. The 500 mA fill and 90% capture are illustrative. The 960 keV operating loss is combined with an example voltage of 3 MV. RF load sharing, C22 cavity location and feedback are approximate. The 11-ID orbit is magnified 4,210 times. The detector view samples the center of the sensor. The 52 spheres and their speckles are simulated. A short record makes the fitted diffusion coefficient differ from the input.',
 '采用文献记录的 170 MeV 注入周期。总体方位及部分设备位置依据图纸拟合。总览放大截面，其他光线只画前段，共用光口的支线合并显示。升能阶段把多圈压缩为八圈。500 mA 的填充方式、90% 俘获率和 3 MV 电压为示例。每圈 960 keV 取自运行报告。射频负载分配、C22 腔位及反馈为近似。11-ID 波荡轨迹放大 4210 倍。探测器图像取中心区域，52 颗微球和散斑均由模拟产生。短时间采样会使反演的扩散系数偏离输入值。'),
 sources:[['BNL · Schedule',bnl+'docs/pdf/current-schedule.pdf'],['BNL · Machine',bnl+'accelerator/machine.php'],
  ['BNL · Ring parameters',bnl+'accelerator/docs/accelerator-parameters.pdf'],
  ['BNL · 170 MeV','https://technotes.bnl.gov/PDF?publicationId=211197'],
  ['Bacha et al. · Injector',jacow+'IPAC2015/papers/tupma050.pdf'],
  ['Booster · Hardware',jacow+'rupac2014/papers/thcb01.pdf'],['Booster · 400 ms ramp',jacow+'PAC2011/papers/wep283.pdf'],
  ['BNL · Storage lattice','https://github.com/NSLS-II/aphla/blob/master/aphla/machines/nsls2v2/data/va_ring.lat'],
  ['NSLS-II · 500 mA','https://indico.jacow.org/event/95/contributions/13090/'],
  ['Orbit feedback',jacow+'napac2022/papers/wepa71.pdf'],['BNL · 960 keV per turn','https://inspirehep.net/files/e47fcba5713ee4020f2f58ad1af49c31'],
  ['BNL · Beamlines',bnl+'userguide/available-beamlines.php'],['CHX · XPCS','https://journals.iucr.org/s/issues/2024/03/00/ok5105/index.html']],
 noElectrons:chxStages,
 additionalPhotons:['ns-ports','ns-tripole','ns-wigglers','ns-fan','ns-recoil','ns-dipole','ns-hex',...nsStages.slice(-5),...chxStages.slice(0,23)],
 photonColour:id=>id.startsWith('cx')?'#ff9a28':'#e89600',
 legendFor(id,l){
  const k=nsStages.indexOf(id);
  if((k>=0&&k<20)||id==='ns-topup'||feedStages.indexOf(id)>=52)return [l('Injected','注入电子'),'#e55715'];
  if(/^feed-(ramp|rampfield|flat|turn|balance)$/.test(id))return [l('Bunch','束团'),'#e99614'];
  if(/^ns-(gain|cell|synchronous|pairrf)$/.test(id))return [l('RF field','射频场'),'#7241ad'];
  if(/^cx(Bragg|Crystal|Filter|Slit|Pinhole)$/.test(id))return [l('Rejected','被挡光线'),'#e35356'];
  if(/^cx(Brownian|Water|Field|Interfere)$/.test(id))return [l('SiO₂ spheres','二氧化硅球'),'#16bfdc'];
  if(/^cx(Annulus|Lag|TwoTime|Decay|Scale|Diffusion)$/.test(id))return [l('Selected q','选中 q'),'#e9a12b'];
  return null;
 },
 loadScene:async n=>{const [{mountNsScene},{mountFacilityScene}]=await Promise.all([import('./ns-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountNsScene(host,opts,mountFacilityScene);}
};
export const mountNs=(host,options)=>mountFacilityTour(host,ns,options);
