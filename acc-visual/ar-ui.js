import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {prepareKek,kekRefs} from './pf-kek.js';
import {unit} from './pf-time.js';
import {AR} from './pf-feed.js';
import {nw14World,nw14Direction} from './ar-ring-orbit.js';
import {arStages,arState} from './ar-ring.js';
import {arText,arReading} from './ar-ring-text.js';
import {arPlot} from './ar-ring-plots.js';
import {endStages,endState} from './ar-end.js';
import {endText,endReading} from './ar-end-text.js';
import {endPlot} from './ar-end-plots.js';
export const frames=prepareKek(AR,nw14World,nw14Direction);
const ring={...frames.ring,part:'ring',state:arState,text:arText,reading:arReading,plot:arPlot,
 duration:id=>/-(east|lap|solo|clock|charge|ports|loss|se2|select|test|ring|u20|wiggle|ne03)$/.test(id)?34:
 /-(kick|damp|topup|aps|couple|rf|phase|hom|balance|halo|convert|split|cohere|harmonic|ray|lattice|north|west|pair|u36)$/.test(id)?27:21};
const optics={...frames.optics,part:'end',state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Transfer|Return|Ratio|Doped|Lifetime|Difference|Emission|Timing|Probe|Interface|Trace/.test(id)?34:
 /Bragg|Scan|Clock|Pair|Heat|Laser|Gate|Core|Shift|FiveD|Fill|Scint|Cut/.test(id)?28:22};
const groups=[...frames.feedGroups,
 {...ring,system:'injection',ids:arStages.slice(0,24)},
 {...ring,system:'pulse',ids:arStages.slice(24,30)},
 {...ring,system:'aps',ids:arStages.slice(30,40)},
 {...ring,system:'se2',ids:arStages.slice(40,49)},
 {...ring,system:'nw14',ids:arStages.slice(49)},
 {...optics,system:'optics',ids:endStages.slice(0,11)},
 {...optics,system:'sample',ids:endStages.slice(11,22)},
 {...optics,system:'detector',ids:endStages.slice(22)}
];
const base='https://www2.kek.jp/imss/pf/',papers='https://www.pasj.jp/web_publish/',ipac='https://proceedings.jacow.org/ipac2017/papers/';
export const ar={
 ...routeClock(groups,{focus:[0,0,24],direction:unit([.32,1,.8]),distance:926,span:1282}),
 id:'pf-ar',name:'PF-AR',kicker:'KEK / TSUKUBA / JAPAN',detailLimit:286,
 copy:{
  title:pair('PF-AR · A clock for X-ray pulses','PF-AR · 单束团的 X 射线时钟'),
  chart:pair('Photon Factory · Advanced Ring','光子工厂 · 高能环'),
  overview:pair('What can one bunch reveal?','一个束团能揭示什么？'),
  about:pair('Enter the ring at 6.5 GeV. Each turn of one electron bunch sets the timing for an X-ray pulse. Follow a few halo electrons to the test beam, then follow light from U36 to NW14A to compare the lifetimes of photoexcited holes in two materials.','电子以 6.5 GeV 直接注入高能环。单束团每转一周就给出一次 X 射线脉冲。先看束晕电子如何产生测试束，再沿 U36 出光方向到 NW14A，用时间分辨吸收谱比较两种材料里的光生空穴寿命。'),
  chain:'6.5 GeV → SE2A / NW14A',
  systems:{...frames.systems,injection:pair('AR · CAPTURE','高能环注入与捕获'),pulse:pair('SINGLE BUNCH','单束团运行'),aps:pair('APS · 508.57 MHz','APS · 508.57 MHz'),se2:pair('SE2A · TEST BEAM','SE2A · 测试束'),nw14:pair('NW14 · U20 / U36','NW14 · 双波荡器'),optics:pair('NW14A · OPTICS','NW14A · 光学系统'),sample:pair('PUMP / PROBE','泵浦与探测'),detector:pair('TIME-RESOLVED XAS','时间分辨吸收谱')},
  captions:{...frames.captions,injection:pair('Fitted lattice · injection example','拟合晶格 · 注入示例'),pulse:pair('Single-bunch timing · slowed','单束团节拍 · 慢放'),aps:pair('Nominal RF · modeled fields','标称射频 · 模拟场分布'),se2:pair('Selected tracks · schematic','选取的粒子轨迹示意'),nw14:pair('U36 · deflection ×6,050','U36 · 横向位移放大 6050 倍'),optics:pair('Representative beamline settings','光束线设置示例'),sample:pair('Magnified interface · model kinetics','界面放大 · 模拟动力学'),detector:pair('Synthetic counts and lifetime fits','合成计数与寿命拟合')}
 },
 notes:pair('This 6.5 GeV single-bunch example uses about 50 mA, as described by the test beam group. KEK also lists a 60 mA initial current. Full-energy injection at 5 GeV is a separate operating mode. Ring positions are fitted to the lattice drawing. Widths, offsets, injection timing and secondary tracks are illustrative. The test line samples the halo. The stored core stays in PF-AR. NW14A uses a magnified interface and a model pump every eight turns. The two lifetimes are fitted to simulated, flux-normalized signals at 17 delays. The reference values come from the published experiment. The model cannot determine catalytic activity.',
 '此处选用测试束线资料中的 6.5 GeV、约 50 mA 单束团工况。KEK 参数页另列 60 mA 初始流强。5 GeV 是另一种全能量注入模式。环上站位按晶格图拟合，宽度、偏移、注入时序及次级粒子轨迹为示意。测试线只取束晕，束芯留在环内。NW14A 放大了材料界面，示例每八圈泵浦一次。两个寿命值由 17 组延时的合成信号经过通量校正后拟合，参考值来自发表的实验。该模型无法确定催化活性。'),
 sources:[...kekRefs,['AR lattice',papers+'pasj2017/proceedings/PDF/TUP0/TUP013.pdf'],['Septa',ipac+'wepva059.pdf'],['Kickers',ipac+'wepva060.pdf'],
 ['AR · RF',papers+'pasj2020/proceedings/PDF/WEPP/WEPP30.pdf'],['Machine tables',base+'science/publ/pfhl/2022/22hlopro.pdf'],
 ['Test beam','https://research.kek.jp/group/itdc/en/testBeamLine/index.html'],['SE2A',papers+'pasj2021/proceedings/PDF/MOP0/MOP049.pdf'],
 ['NW14A',base+'eng/apparatus/bl/nw14a.html'],['U20 / U36','https://journals.iucr.org/s/issues/2007/04/00/fd5013/index.html'],
 ['Time-resolved XAFS','https://doi.org/10.1107/S0909049508034596'],['KEK · 2026','https://www.kek.jp/en/press/202605211400'],['Hole transfer','https://doi.org/10.1021/acscatal.6c02061']],
 noElectrons:['ar-gamma','ar-exit',...endStages.slice(0,14),...endStages.slice(22)],
 additionalPhotons:['ar-tangent','ar-elliptic','ar-clock','ar-solo','ar-ports','ar-wire','ar-gamma','ar-convert','ar-select',...arStages.slice(52),...endStages.slice(11,14),...endStages.slice(18,24)],
 photonColour:()=>'#ed991a',
 legendFor(id,l){
  if(/^ar-(clear|focus|kick|sw13|qd|sw14|close|damp)/.test(id))return [l('Injected','新注入'),'#e9781d'];
  if(id==='ar-topup')return [l('Refill','补注电子'),'#df5814'];
  if(/^ar-(convert|split|select)/.test(id))return ['e⁺','#743caa'];
  if(/^ar(Laser|Timing)/.test(id))return [l('UV pump','紫外泵浦'),'#8138b9'];
  if(/^ar(Pair|Transfer|Return|Doped|Core|Fill)/.test(id))return [l('Hole','空穴'),'#ffac14'];
  if(/^ar(Trace|Lifetime|Ratio)/.test(id))return [l('Co-doped','共掺杂'),'#008778'];
  return null;
 },
 loadScene:async n=>{const [{mountArScene},{mountFacilityScene}]=await Promise.all([import('./ar-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountArScene(host,opts,mountFacilityScene);}
};
export const mountAr=(host,options)=>mountFacilityTour(host,ar,options);
