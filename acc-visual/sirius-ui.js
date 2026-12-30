import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './sirius-time.js';
import {feedStages,feedState} from './sirius-feed.js';
import {feedText,feedReading} from './sirius-feed-text.js';
import {feedPlot} from './sirius-feed-plots.js';
import {siriusStages,siriusState} from './sirius-ring.js';
import {siriusText,siriusReading} from './sirius-ring-text.js';
import {siriusPlot} from './sirius-ring-plots.js';
import {endStages,endState} from './sirius-end.js';
import {endText,endReading} from './sirius-end-text.js';
import {endPlot} from './sirius-end-plots.js';
import {carnaubaWorld,carnaubaDirection} from './sirius-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/double|boost|monitor|finalramp|coupling|exchange|extract|edge/.test(id)?36:/capture|slice|acc|skew|match2|inject|kicker|period|pickup|petra|cross|accept|screen|sync|arrival/.test(id)?26:21};
const ring={part:'ring',state:siriusState,text:siriusText,reading:siriusReading,plot:siriusPlot,
 duration:id=>/-(ring|turn|phase|damping|topup|buckets|rfsite|map|ports|focus|vertical|coherent)$/.test(id)?35:/-(wires|profile|kick|trim|pulse|core|noise|five|feed|synchronous|gain|cnb|ffwd|polar|gain7|tangent)$/.test(id)?28:21};
const end={part:'end',world:carnaubaWorld,dir:carnaubaDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Relay|Focus|Grain|Ionize|Fluoresce|Elements|Light|Optics|Scan|Cube|Unmix|Joint|Yield|Line|Close/.test(id)?35:/Mirror|Pair|Bandwidth|Horizontal|Point|Charge|Relax|Collect|Correct|Xray|Optical/.test(id)?27:22};
const groups=[
 {...feed,system:'li',ids:feedStages.slice(0,19)},
 {...feed,system:'tb',ids:feedStages.slice(19,31)},
 {...feed,system:'bo',ids:feedStages.slice(31,51)},
 {...feed,system:'ts',ids:feedStages.slice(51)},
 {...ring,system:'nlk',ids:siriusStages.slice(0,10)},
 {...ring,system:'cell',ids:siriusStages.slice(10,30)},
 {...ring,system:'rf',ids:siriusStages.slice(30,40)},
 {...ring,system:'vpu',ids:siriusStages.slice(40)},
 {...end,system:'optics',ids:endStages.slice(0,16)},
 {...end,system:'signals',ids:endStages.slice(16,28)},
 {...end,system:'analysis',ids:endStages.slice(28)}
];
const base='https://lnls.cnpem.br/',jac='https://proceedings.jacow.org/';
export const sirius={
 ...routeClock(groups,{focus:[3,0,102],direction:unit([-.116,1,.826]),distance:339,span:392}),
 id:'sirius',name:'Sirius',kicker:'LNLS / CAMPINAS / BRAZIL',detailLimit:378,
 copy:{
  title:pair('Sirius · Two signals from one grain','天狼星光源 · 一颗晶粒的两种信号'),
  chart:pair('CARNAÚBA · TARUMÃ','CARNAÚBA · TARUMÃ 站'),
  overview:pair('Does more europium mean brighter light?','铕越多，发光就越亮吗？'),
  about:pair('Travel from the inner booster to the outer ring through a nonlinear kicker. At CARNAÚBA, scan a grain one point at a time. Compare characteristic X-rays with visible light from the same spot to find where their intensities diverge.','跟随电子从内侧增强器进入外侧储存环，观察非线性踢磁铁如何完成注入。再到 CARNAÚBA 逐点扫描晶粒，对照同一位置的特征 X 射线和可见光，找出两者强度变化不同的区域。'),
  chain:'150 MeV → 3 GeV → TARUMÃ · 10 keV',
  systems:{li:pair('LI · 150 MeV','直线 · 150 MeV'),tb:pair('TB · TRANSFER','增强器注入线'),bo:pair('BOOSTER · 2 Hz','增强器 · 2 Hz'),ts:pair('TS · EXTRACTION','引出与输运'),nlk:pair('NONLINEAR KICKER','非线性踢磁铁'),cell:pair('20 × 5BA','20 个五弯单元'),rf:pair('RF · LIGHT PORTS','超导射频与光口'),vpu:pair('06SB · VPU29','06SB · 垂直偏振波荡器'),optics:pair('CARNAÚBA','CARNAÚBA 光路'),signals:pair('XRF + XEOL','荧光与可见发光'),analysis:pair('TARUMÃ · MAPS','TARUMÃ · 二维分布')},
  captions:{li:pair('90 kV example · timing enlarged','90 kV 示例 · 时序放大'),tb:pair('Beam sizes exaggerated','束斑尺寸放大'),bo:pair('Ramp sampled · exchange example','升能取样 · 发射度交换示例'),ts:pair('Mechanical axis and model ray','机械轴与示例束心'),nlk:pair('2016 design orbit · offsets enlarged','2016 设计轨迹 · 横向放大'),cell:pair('Linear optics · damping compressed','一阶光学 · 阻尼时间压缩'),rf:pair('3 MV example · selected ports','3 MV 示例 · 代表性光口'),vpu:pair('Vertical motion ×7850','竖直摆幅放大 7850 倍'),optics:pair('10 keV · schematic optics','10 keV · 光路示意'),signals:pair('Schematic transitions · model spectra','跃迁示意 · 合成光谱'),analysis:pair('25 × 25 · simulated counts','25 × 25 · 合成计数')}
 },
 notes:pair('The model follows the LNLS lattice with 496.79 m and 518.39 m rings. Hardware widths, beam offsets and time scales are enlarged. The booster exchange study, 19.35 mm injection example and 200 mA fill illustrate separate conditions. Linear optics uses the bare ring. The two superconducting cavities are expanded around one RF station. Secondary ports illustrate the layout. The seventh harmonic at 10 keV is an inferred VPU setting. The two synthetic maps share a scan grid. Only points above both XRF thresholds enter the comparison. Relative intensities cannot establish absolute concentration, quantum efficiency or a microscopic cause.',
 '模型依据 LNLS 磁格，双环周长分别约 496.79 和 518.39 米。元件宽度、束流偏移和时间尺度按可见度调整。增强器发射度交换研究、19.35 毫米入射偏移和 200 mA 填充代表不同工况。线性光学按裸环计算。两只超导腔围绕一个等效射频站展开，其余光口用于说明布局。10 keV 的七次谐波为反推的运行示例。两张合成分布图使用相同扫描网格，仅比较两种 X 射线荧光信号均超过阈值的点。相对强度无法确定绝对浓度、量子效率或微观成因。'),
 sources:[['LNLS · Cycles',base+'users/'],['LI / BO',base+'accelerators/injection-system-parameters/'],['LNLS-FAC','https://github.com/lnls-fac/pymodels'],['Exchange',jac+'ipac2022/papers/thpopt056.pdf'],['NLK',jac+'ipac2016/papers/thpmr011.pdf'],['Ring',base+'accelerators/storage-ring-parameters/'],['RF','https://doi.org/10.18429/JACoW-IPAC2026-MOP6385'],['VPU','https://indico.jacow.org/event/95/contributions/14359/'],['TARUMÃ',base+'facilities/carnauba-en/'],['XEOL','https://www.sciencedirect.com/science/article/pii/S2590147823000529'],['Eu / Tb','https://repositorio.unesp.br/server/api/core/bitstreams/d56da996-456b-462d-82a7-ea7f0aa26ab3/content#page=35']],
 additionalPhotons:['sirius-hard','sirius-map','sirius-ports',...siriusStages.slice(45),...endStages.slice(0,21)],
 noElectrons:['sirius-exit',...endStages],photonColour:()=>'#e69300',
 legendFor(id,l){
  if(siriusStages.slice(0,29).includes(id))return [l('Injected','新注入'),'#df5814'];
  if(/sr(Charge|Elements|Fluoresce)/.test(id))return [l('Fluorescence','特征荧光'),'#854fc9'];
  if(id==='srEu')return [l('Eu · 595 nm','铕 · 595 nm'),'#ff722b'];
  if(id==='srTb')return [l('Tb · 545 nm','铽 · 545 nm'),'#11b858'];
  return null;
 },
 loadScene:async n=>{const [{mountSiriusScene},{mountFacilityScene}]=await Promise.all([import('./sirius-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSiriusScene(host,opts,mountFacilityScene);}
};
export const mountSirius=(host,options)=>mountFacilityTour(host,sirius,options);
