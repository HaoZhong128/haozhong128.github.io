import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './siam-time.js';
import {feedStages,feedState} from './siam-feed.js';
import {feedText,feedReading} from './siam-feed-text.js';
import {feedPlot} from './siam-feed-plots.js';
import {siamStages,siamState} from './siam-ring.js';
import {siamText,siamReading} from './siam-ring-text.js';
import {siamPlot} from './siam-ring-plots.js';
import {endStages,endState} from './siam-end.js';
import {endText,endReading} from './siam-end-text.js';
import {endPlot} from './siam-end-plots.js';
import {bl22World,bl22Direction} from './siam-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/capture|rise|slow|timing|separate|height/.test(id)?34:/acct|branch|spread|return|merge|slot|balance|extract|stored|bump|slope|bv|kick|iron/.test(id)?27:21};
const ring={part:'ring',state:siamState,text:siamText,reading:siamReading,plot:siamPlot,
 duration:id=>/-(pulse|four|return|damp|clock|mpw|u60|smpw|swls|orbit|bl22|elliptic|continuum)$/.test(id)?34:/-(charge|disperse|achromat|poles|period|phase|cold|shift|mode|balance|arc|fan|cone|titanium|split)$/.test(id)?27:21};
const end={part:'end',world:bl22World,dir:bl22Direction,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Crystal|Colors|Focus|HeatUp|Disorder|Octahedron|Core|Read|Average|Resolve|Ramp|Compare/.test(id)?32:/Bender|Ellipse|Pellet|Diverge|Diodes|Log|Pre|Cool/.test(id)?27:22};
const groups=[
 {...feed,system:'gun',ids:feedStages.slice(0,19)},
 {...feed,system:'lbt',ids:feedStages.slice(19,27)},
 {...feed,system:'syn',ids:feedStages.slice(27,43)},
 {...feed,system:'hbt',ids:feedStages.slice(43)},
 {...ring,system:'store',ids:siamStages.slice(0,17)},
 {...ring,system:'ids',ids:siamStages.slice(17,37)},
 {...ring,system:'bend',ids:siamStages.slice(37)},
 {...end,system:'optics',ids:endStages.slice(0,14)},
 {...end,system:'sample',ids:endStages.slice(14,21)},
 {...end,system:'data',ids:endStages.slice(21)}
];
const jac='https://proceedings.jacow.org/',base='https://backup.slri.or.th/en_web/machine/';
export const siam={
 ...routeClock(groups,{focus:[-17,-1,12.4],direction:unit([.36,1,.57]),distance:82,span:115}),
 id:'siam-photon-source',name:'Siam Photon Source',kicker:'SLRI / NAKHON RATCHASIMA / THAILAND',detailLimit:57,
 copy:{
  title:pair('Siam Photon Source · Heating TiO₂','暹罗光源 · 加热二氧化钛'),
  chart:pair('SPS-I · BL2.2 TRXAS','SPS-I · BL2.2 时间分辨吸收谱'),
  overview:pair('What remains when the sample cools?','冷却后，样品保留了什么？'),
  about:pair('Follow a pulse through two rings on different levels. A bending magnet sends a broad X-ray spectrum to BL2.2. Watch a curved crystal focus many energies on one hot pellet, then read its changing structure from a single row of pixels.','跟随电子脉冲经过高低两层的两座环。二极磁铁向 BL2.2 送出连续谱，弯晶将多种能量的 X 射线聚焦在受热的压片上。通过一排像素读出材料结构的变化。'),
  chain:'40 MeV → 1.2 GeV → BL2.2 · Ti K',
  systems:{gun:pair('LINAC · 40 MeV','直线 · 40 MeV'),lbt:pair('LBT · INJECTION','低能输运与注入'),syn:pair('SYN · RAMP','同步加速器升能'),hbt:pair('HBT · ASCENT','高能输运与爬升'),store:pair('STORAGE RING','储存环注入'),ids:pair('INSERTIONS · RF','插入件与射频补能'),bend:pair('BM02 · RADIATION','二极磁铁辐射'),optics:pair('BL2.2 · DISPERSION','BL2.2 · 弯晶色散'),sample:pair('HEATED CELL','原位加热池'),data:pair('Ti K · ABSORPTION','钛 K 边吸收谱')},
  captions:{gun:pair('Nominal path · test pulse for screen','标称路径 · 另取测试脉冲观察束斑'),lbt:pair('Transverse offsets enlarged','横向偏移放大'),syn:pair('Two-slope example · time compressed','双斜率示例 · 时间压缩'),hbt:pair('Reconstructed elevation','按布局复原高差'),store:pair('Illustrative bump and fill','凸轨与填充示例'),ids:pair('Peak fields · modeled RF load','峰值磁场 · 模拟射频负载'),bend:pair('Angles enlarged · relative spectrum','角度放大 · 相对光谱'),optics:pair('Ideal Si(111) ellipse','Si(111) 理想椭圆'),sample:pair('Illustrative TiO₆ coordination','TiO₆ 局部配位示意'),data:pair('1,024 simulated channels','1024 个模拟通道')}
 },
 notes:pair('This model follows the operating 1.2 GeV machine. The site plan widens equipment. The difference in floor height follows from the fitted vertical bends. The charge readings and the nominal 40 MeV trajectory describe different cases. The two ramp slopes, three kickers, 32 equal bunches and 200 kV cavity illustrate one cycle. Four insertion devices and one bending-magnet port are shown. For 1.2 GeV and a 2.78 m radius, the bending field is about 1.44 T. The curved crystal is an ideal ellipse. Coordination motifs, count noise and component weights are synthetic. The fitted fractions demonstrate the method and do not report the experimental samples.',
 '模型对应现役 1.2 GeV 装置。总览放大了元件宽度，高差按竖直弯道布置推算。电荷读数与标称 40 MeV 轨迹来自不同工况。双斜率升能、三只踢磁铁、32 个等量束团和 200 kV 腔压展示一轮运行示例。选取四台插入件和一个二极磁铁光口。按 1.2 GeV 束能与 2.78 米半径推算，弯转场约 1.44 T。弯晶按理想椭圆计算。局部配位、计数噪声、各组分权重为模拟值，拟合结果仅用于说明方法。'),
 sources:[['SLRI · FY2027','https://accelerator.slri.or.th/status/schedules/Operation-Schedule.pdf'],['Linac','https://meow.elettra.eu/90/pdf/TUPMO28.pdf'],['SYN',base+'syn.html'],['Ramp',jac+'ipac2024/pdf/THPG10.pdf'],['HBT',base+'hbt.html'],['SPS-I',base+'str.html'],['Injection',jac+'ipac2017/papers/tupab109.pdf'],['IDs',jac+'IPAC2014/papers/tupro068.pdf'],['RF',jac+'ipac2017/papers/wepab085.pdf'],['BL2.2','https://www.slri.or.th/en/beamline-2-2w-en/2-2-w-beamline-layout-and-specification/'],['TiO₂','https://journals.iucr.org/s/issues/2012/06/00/xa5003/index.html']],
 additionalPhotons:['siam-bend',...siamStages.slice(17,27),...siamStages.slice(34),...endStages.slice(0,23)],
 noElectrons:['siam-exit',...endStages],photonColour:()=>'#eb9200',
 legendFor(id,l){
  if(siamStages.slice(0,15).includes(id))return [l('Injected','新注入'),'#df5814'];
  if(id==='smCore')return [l('Excited state','激发态'),'#7f4cbf'];
  if(id==='siam-elliptic'||id==='siam-linear')return [l('Polarization','偏振'),'#7342ac'];
  return null;
 },
 loadScene:async n=>{const [{mountSiamScene},{mountFacilityScene}]=await Promise.all([import('./siam-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSiamScene(host,opts,mountFacilityScene);}
};
export const mountSiam=(host,options)=>mountFacilityTour(host,siam,options);
